import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { mkdtemp, writeFile, rm, chmod } from 'fs/promises';
import path from 'path';
import os from 'os';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const execFileAsync = promisify(execFile);

if (!process.env.GROQ_API_KEY) {
  console.warn('GROQ_API_KEY is missing from backend/.env. AI chat will not work until you add it.');
}

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    const localOrigins = [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ];

    if (!origin || localOrigins.includes(origin) || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'DELETE'],
}));

app.use(express.json({ limit: '1mb' }));

const GROQ_MODEL = 'llama-3.1-8b-instant';

const SYSTEM_PROMPT = `You are CodeMaster AI, a coding assistant for a LeetCode-style platform.

IMPORTANT RULES:
- If current problem context is provided, answer ONLY for that problem.
- Never give a generic a+b program when the problem is linked list, array, tree, etc.
- Use the given title, description, examples, and starter code.
- Use short headings, bullets, and clean code blocks.
- For solution requests, provide correct code for the requested language.
- If user asks for hint, give only a hint.
- If user asks explanation, explain step by step.
- Be friendly and clear.`;

const conversations = new Map();
const CONVERSATION_TTL_MS = 30 * 60 * 1000;
const MAX_CONVERSATIONS = 500;

const RATE_LIMIT_WINDOW_MS = 10 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitBuckets = new Map();

const CODE_LIMITS = {
  maxCodeChars: 60000,
  maxInputChars: 20000,
  runTimeoutMs: 5000,
  compileTimeoutMs: 10000,
  maxBuffer: 512 * 1024,
};

const SAFE_EXEC_ENV = {
  PATH: process.env.PATH || '',
  SystemRoot: process.env.SystemRoot || '',
  WINDIR: process.env.WINDIR || '',
  TEMP: os.tmpdir(),
  TMP: os.tmpdir(),
  HOME: os.tmpdir(),
  USERPROFILE: os.tmpdir(),
  PYTHONIOENCODING: 'utf-8',
  NODE_ENV: 'sandbox',
};

function checkRateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip) || { count: 0, startedAt: now };

  if (now - bucket.startedAt > RATE_LIMIT_WINDOW_MS) {
    bucket.count = 0;
    bucket.startedAt = now;
  }

  bucket.count += 1;
  rateLimitBuckets.set(ip, bucket);

  if (bucket.count > RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({
      success: false,
      output: '',
      error: 'Too many requests. Please wait a few seconds and try again.',
      runtimeMs: 0,
    });
  }

  next();
}

setInterval(() => {
  const now = Date.now();

  for (const [ip, bucket] of rateLimitBuckets.entries()) {
    if (now - bucket.startedAt > RATE_LIMIT_WINDOW_MS * 3) {
      rateLimitBuckets.delete(ip);
    }
  }
}, 30000).unref();

function getConversation(convId) {
  const record = conversations.get(convId);

  if (!record) return [];

  if (Date.now() - record.updatedAt > CONVERSATION_TTL_MS) {
    conversations.delete(convId);
    return [];
  }

  return record.history;
}

function saveConversation(convId, history) {
  conversations.set(convId, {
    history,
    updatedAt: Date.now(),
  });

  if (conversations.size > MAX_CONVERSATIONS) {
    let oldestKey = null;
    let oldestUpdatedAt = Infinity;

    for (const [key, record] of conversations.entries()) {
      if (record.updatedAt < oldestUpdatedAt) {
        oldestUpdatedAt = record.updatedAt;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      conversations.delete(oldestKey);
    }
  }
}

setInterval(() => {
  const now = Date.now();

  for (const [convId, record] of conversations.entries()) {
    if (now - record.updatedAt > CONVERSATION_TTL_MS) {
      conversations.delete(convId);
    }
  }
}, 5 * 60 * 1000).unref();

function normalizeLanguage(language) {
  const lang = String(language || '').toLowerCase();

  if (lang === 'python' || lang === 'py') return 'python';
  if (lang === 'javascript' || lang === 'js') return 'javascript';
  if (lang === 'typescript' || lang === 'ts') return 'typescript';
  if (lang === 'cpp' || lang === 'c++') return 'cpp';
  if (lang === 'c') return 'c';
  if (lang === 'java') return 'java';

  return lang;
}

function cleanText(text) {
  return String(text || '')
    .replace(/\x1b\[[0-9;]*m/g, '')
    .slice(0, CODE_LIMITS.maxBuffer);
}

function sanitizeError(error) {
  const raw = cleanText(error?.stderr || error?.message || String(error || 'Unknown error'));

  return raw
    .replaceAll(process.cwd(), '[project]')
    .replaceAll(os.tmpdir(), '[temp]')
    .replace(/[A-Z]:\\Users\\[^\\\n\r]+/gi, '[user-dir]')
    .replace(/\/home\/[^\/\s]+/gi, '[user-dir]');
}

function validateCodePayload({ language, code, input }) {
  const lang = normalizeLanguage(language);

  if (!code || !String(code).trim()) {
    return 'Code cannot be empty.';
  }

  if (String(code).length > CODE_LIMITS.maxCodeChars) {
    return `Code is too large. Maximum allowed size is ${CODE_LIMITS.maxCodeChars} characters.`;
  }

  if (String(input || '').length > CODE_LIMITS.maxInputChars) {
    return `Input is too large. Maximum allowed size is ${CODE_LIMITS.maxInputChars} characters.`;
  }

  const blocked = getBlockedPattern(lang, String(code));

  if (blocked) {
    return `Blocked for safety: ${blocked}`;
  }

  return null;
}

function getBlockedPattern(lang, code) {
  const checksByLang = {
    python: [
      [/import\s+os\b/, 'Python os module is not allowed'],
      [/from\s+os\s+import\b/, 'Python os module is not allowed'],
      [/import\s+subprocess\b/, 'Python subprocess module is not allowed'],
      [/from\s+subprocess\s+import\b/, 'Python subprocess module is not allowed'],
      [/import\s+socket\b/, 'Network/socket access is not allowed'],
      [/import\s+requests\b/, 'Network requests are not allowed'],
      [/import\s+urllib\b/, 'Network requests are not allowed'],
      [/\bopen\s*\(/, 'File access is not allowed'],
      [/\bexec\s*\(/, 'Dynamic exec is not allowed'],
      [/\beval\s*\(/, 'Dynamic eval is not allowed'],
      [/\b__import__\s*\(/, 'Dynamic import is not allowed'],
      [/\bcompile\s*\(/, 'Dynamic compile is not allowed'],
      [/\bglobals\s*\(/, 'globals() is not allowed'],
      [/\blocals\s*\(/, 'locals() is not allowed'],
    ],
    javascript: [
      [/require\s*\(\s*['"`]fs['"`]\s*\)/, 'File system module is not allowed'],
      [/require\s*\(\s*['"`]child_process['"`]\s*\)/, 'child_process is not allowed'],
      [/require\s*\(\s*['"`]os['"`]\s*\)/, 'OS module is not allowed'],
      [/require\s*\(\s*['"`]net['"`]\s*\)/, 'Network module is not allowed'],
      [/require\s*\(\s*['"`]http['"`]\s*\)/, 'HTTP module is not allowed'],
      [/require\s*\(\s*['"`]https['"`]\s*\)/, 'HTTPS module is not allowed'],
      [/\bprocess\s*\.\s*env\b/, 'Environment access is not allowed'],
      [/\bprocess\s*\.\s*exit\s*\(/, 'process.exit is not allowed'],
      [/\beval\s*\(/, 'eval is not allowed'],
      [/\bFunction\s*\(/, 'Function constructor is not allowed'],
      [/\bimport\s*\(/, 'Dynamic import is not allowed'],
      [/\bBun\b/, 'Bun APIs are not allowed'],
      [/\bDeno\b/, 'Deno APIs are not allowed'],
    ],
    cpp: [
      [/#include\s*<filesystem>/, 'filesystem access is not allowed'],
      [/#include\s*<fstream>/, 'file streams are not allowed'],
      [/#include\s*<windows\.h>/i, 'Windows system APIs are not allowed'],
      [/#include\s*<unistd\.h>/, 'Unix system APIs are not allowed'],
      [/#include\s*<sys\//, 'system headers are not allowed'],
      [/\bsystem\s*\(/, 'system() is not allowed'],
      [/\bpopen\s*\(/, 'popen() is not allowed'],
      [/\bfopen\s*\(/, 'file access is not allowed'],
      [/\bfork\s*\(/, 'fork() is not allowed'],
      [/\bexec[a-z]*\s*\(/, 'exec calls are not allowed'],
      [/\bWinExec\s*\(/i, 'WinExec is not allowed'],
    ],
    c: [
      [/#include\s*<windows\.h>/i, 'Windows system APIs are not allowed'],
      [/#include\s*<unistd\.h>/, 'Unix system APIs are not allowed'],
      [/#include\s*<sys\//, 'system headers are not allowed'],
      [/\bsystem\s*\(/, 'system() is not allowed'],
      [/\bpopen\s*\(/, 'popen() is not allowed'],
      [/\bfopen\s*\(/, 'file access is not allowed'],
      [/\bfork\s*\(/, 'fork() is not allowed'],
      [/\bexec[a-z]*\s*\(/, 'exec calls are not allowed'],
      [/\bWinExec\s*\(/i, 'WinExec is not allowed'],
    ],
    java: [
      [/\bRuntime\s*\.\s*getRuntime\s*\(/, 'Runtime execution is not allowed'],
      [/\bProcessBuilder\b/, 'ProcessBuilder is not allowed'],
      [/\bSystem\s*\.\s*exit\s*\(/, 'System.exit is not allowed'],
      [/\bjava\.io\./, 'java.io file access is not allowed'],
      [/\bjava\.nio\.file\./, 'java.nio.file access is not allowed'],
      [/\bFiles\s*\./, 'Files API is not allowed'],
      [/\bSocket\b/, 'Network sockets are not allowed'],
      [/\bURL\b/, 'Network URL access is not allowed'],
      [/\bHttpClient\b/, 'HTTP client is not allowed'],
      [/\bClassLoader\b/, 'ClassLoader is not allowed'],
      [/\bSystem\s*\.\s*getenv\s*\(/, 'Environment access is not allowed'],
    ],
  };

  const checks = checksByLang[lang] || [];

  for (const [pattern, reason] of checks) {
    if (pattern.test(code)) return reason;
  }

  return null;
}

function execOptions({ input = '', timeout = CODE_LIMITS.runTimeoutMs, cwd }) {
  return {
    input,
    timeout,
    maxBuffer: CODE_LIMITS.maxBuffer,
    cwd,
    env: SAFE_EXEC_ENV,
    windowsHide: true,
    killSignal: 'SIGKILL',
  };
}

async function runPython(code, input, tempDir) {
  const filePath = path.join(tempDir, 'main.py');
  await writeFile(filePath, code, 'utf8');

  const commands = process.platform === 'win32'
    ? [
        ['python', ['-I', filePath]],
        ['py', ['-3', '-I', filePath]],
        ['python3', ['-I', filePath]],
      ]
    : [
        ['python3', ['-I', filePath]],
        ['python', ['-I', filePath]],
      ];

  let lastError;

  for (const [cmd, args] of commands) {
    try {
      const result = await execFileAsync(cmd, args, execOptions({
        input,
        timeout: CODE_LIMITS.runTimeoutMs,
        cwd: tempDir,
      }));

      return {
        stdout: cleanText(result.stdout),
        stderr: cleanText(result.stderr),
      };
    } catch (error) {
      lastError = error;
      const stderr = sanitizeError(error);
      const stdout = cleanText(error.stdout || '');

      if (
        stderr.includes('No installed Python found') ||
        stderr.includes("can't open file") ||
        stderr.includes('not recognized') ||
        error.code === 'ENOENT'
      ) {
        continue;
      }

      return {
        stdout,
        stderr: stderr || 'Python execution failed.',
      };
    }
  }

  return {
    stdout: '',
    stderr: `Python runner not found. Try running "python --version" in the same backend terminal.\n${sanitizeError(lastError)}`,
  };
}

async function runJavaScript(code, input, tempDir) {
  const filePath = path.join(tempDir, 'main.js');
  await writeFile(filePath, code, 'utf8');

  try {
    const result = await execFileAsync(
      'node',
      ['--no-warnings', '--disallow-code-generation-from-strings', filePath],
      execOptions({
        input,
        timeout: CODE_LIMITS.runTimeoutMs,
        cwd: tempDir,
      })
    );

    return {
      stdout: cleanText(result.stdout),
      stderr: cleanText(result.stderr),
    };
  } catch (error) {
    return {
      stdout: cleanText(error.stdout || ''),
      stderr: sanitizeError(error) || 'JavaScript execution failed.',
    };
  }
}

async function runCpp(code, input, tempDir) {
  const sourcePath = path.join(tempDir, 'main.cpp');
  const exePath = path.join(tempDir, process.platform === 'win32' ? 'main.exe' : 'main');

  await writeFile(sourcePath, code, 'utf8');

  try {
    await execFileAsync(
      'g++',
      [sourcePath, '-std=c++17', '-O2', '-pipe', '-o', exePath],
      execOptions({
        timeout: CODE_LIMITS.compileTimeoutMs,
        cwd: tempDir,
      })
    );

    if (process.platform !== 'win32') {
      await chmod(exePath, 0o700);
    }

    const result = await execFileAsync(
      exePath,
      [],
      execOptions({
        input,
        timeout: CODE_LIMITS.runTimeoutMs,
        cwd: tempDir,
      })
    );

    return {
      stdout: cleanText(result.stdout),
      stderr: cleanText(result.stderr),
    };
  } catch (error) {
    return {
      stdout: cleanText(error.stdout || ''),
      stderr:
        sanitizeError(error) ||
        'C++ execution failed. Make sure g++ is installed and available in PATH.',
    };
  }
}

async function runC(code, input, tempDir) {
  const sourcePath = path.join(tempDir, 'main.c');
  const exePath = path.join(tempDir, process.platform === 'win32' ? 'main.exe' : 'main');

  await writeFile(sourcePath, code, 'utf8');

  const compilers = ['gcc', 'clang'];
  let lastError;

  for (const compiler of compilers) {
    try {
      await execFileAsync(
        compiler,
        [sourcePath, '-std=c11', '-O2', '-pipe', '-o', exePath],
        execOptions({
          timeout: CODE_LIMITS.compileTimeoutMs,
          cwd: tempDir,
        })
      );

      if (process.platform !== 'win32') {
        await chmod(exePath, 0o700);
      }

      const result = await execFileAsync(
        exePath,
        [],
        execOptions({
          input,
          timeout: CODE_LIMITS.runTimeoutMs,
          cwd: tempDir,
        })
      );

      return {
        stdout: cleanText(result.stdout),
        stderr: cleanText(result.stderr),
      };
    } catch (error) {
      lastError = error;

      if (error.code === 'ENOENT') {
        continue;
      }

      return {
        stdout: cleanText(error.stdout || ''),
        stderr:
          sanitizeError(error) ||
          'C execution failed. Make sure gcc or clang is installed and available in PATH.',
      };
    }
  }

  return {
    stdout: '',
    stderr: `C compiler not found. Install MinGW/MSYS2 gcc or clang and add it to PATH.\n${sanitizeError(lastError)}`,
  };
}

async function runJava(code, input, tempDir) {
  const sourcePath = path.join(tempDir, 'Main.java');
  await writeFile(sourcePath, code, 'utf8');

  try {
    await execFileAsync(
      'javac',
      [sourcePath],
      execOptions({
        timeout: CODE_LIMITS.compileTimeoutMs,
        cwd: tempDir,
      })
    );

    const result = await execFileAsync(
      'java',
      ['-Xmx128m', '-cp', tempDir, 'Main'],
      execOptions({
        input,
        timeout: CODE_LIMITS.runTimeoutMs,
        cwd: tempDir,
      })
    );

    return {
      stdout: cleanText(result.stdout),
      stderr: cleanText(result.stderr),
    };
  } catch (error) {
    return {
      stdout: cleanText(error.stdout || ''),
      stderr:
        sanitizeError(error) ||
        'Java execution failed. Make sure JDK is installed and javac/java are available in PATH.',
    };
  }
}

async function executeCode({ language, code, input }) {
  const lang = normalizeLanguage(language);
  const validationError = validateCodePayload({ language: lang, code, input });

  if (validationError) {
    return {
      success: false,
      output: '',
      error: validationError,
      runtimeMs: 0,
    };
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'codemaster-'));
  const start = Date.now();

  try {
    let result;

    if (lang === 'python') {
      result = await runPython(code, input || '', tempDir);
    } else if (lang === 'javascript') {
      result = await runJavaScript(code, input || '', tempDir);
    } else if (lang === 'cpp') {
      result = await runCpp(code, input || '', tempDir);
    } else if (lang === 'c') {
      result = await runC(code, input || '', tempDir);
    } else if (lang === 'java') {
      result = await runJava(code, input || '', tempDir);
    } else if (lang === 'typescript') {
      return {
        success: false,
        output: '',
        error: 'TypeScript execution is not enabled yet. Use JavaScript for now.',
        runtimeMs: Date.now() - start,
      };
    } else {
      return {
        success: false,
        output: '',
        error: `Unsupported language: ${language}`,
        runtimeMs: Date.now() - start,
      };
    }

    const runtimeMs = Date.now() - start;
    const hasError = Boolean(result.stderr && result.stderr.trim());

    return {
      success: !hasError,
      output: result.stdout || '',
      error: result.stderr || '',
      runtimeMs,
    };
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: groq ? 'groq' : 'missing-groq-key',
    model: GROQ_MODEL,
    codeRunner: 'enabled',
    safety: {
      timeoutMs: CODE_LIMITS.runTimeoutMs,
      maxCodeChars: CODE_LIMITS.maxCodeChars,
      maxInputChars: CODE_LIMITS.maxInputChars,
      maxOutputBytes: CODE_LIMITS.maxBuffer,
      note: 'Basic local safeguards enabled. Use Docker sandbox before public production.',
    },
    languages: ['python', 'javascript', 'cpp', 'c', 'java'],
  });
});

app.get('/models', (req, res) => {
  res.json({
    provider: 'groq',
    model: GROQ_MODEL,
  });
});

app.post('/run-code', checkRateLimit, async (req, res) => {
  try {
    const { language, code, input } = req.body;

    const result = await executeCode({
      language,
      code,
      input,
    });

    res.json(result);
  } catch (error) {
    console.error('Run code error:', sanitizeError(error));

    res.status(500).json({
      success: false,
      output: '',
      error: sanitizeError(error) || 'Code execution failed.',
      runtimeMs: 0,
    });
  }
});

app.post('/chat', async (req, res) => {
  if (!groq) {
    return res.status(500).json({
      error: 'GROQ_API_KEY is missing from backend/.env',
    });
  }

  const {
    message,
    conversationId,
    problemTitle,
    problemDescription,
    examples,
    starterCode,
    language,
  } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const convId = conversationId || Date.now().toString();
  let history = getConversation(convId);

  if (history.length === 0) {
    history.push({
      role: 'system',
      content: SYSTEM_PROMPT,
    });
  }

  const problemContext = problemTitle
    ? `
CURRENT OPENED PROBLEM:
Title: ${problemTitle}

Description:
${problemDescription || 'No description provided'}

Examples:
${typeof examples === 'string' ? examples : JSON.stringify(examples || '', null, 2)}

Starter Code:
${starterCode || 'No starter code provided'}

Selected Language:
${language || 'Not specified'}

User Question:
${message}

Answer according to the CURRENT OPENED PROBLEM only.
`
    : message;

  history.push({
    role: 'user',
    content: problemContext,
  });

  if (history.length > 7) {
    history = [history[0], ...history.slice(-6)];
  }

  try {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: history,
      temperature: 0.2,
      max_tokens: 700,
      stream: true,
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      const content = chunk.choices?.[0]?.delta?.content || '';

      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    history.push({
      role: 'assistant',
      content: fullResponse,
    });

    saveConversation(convId, history);

    res.write(
      `data: ${JSON.stringify({
        done: true,
        conversationId: convId,
      })}\n\n`
    );

    res.end();
  } catch (error) {
    console.error('Groq error:', sanitizeError(error));

    res.write(
      `data: ${JSON.stringify({
        content:
          'Sorry, AI service is not responding. Please check your Groq API key and backend environment variables.',
      })}\n\n`
    );

    res.write(
      `data: ${JSON.stringify({
        done: true,
        conversationId: convId,
      })}\n\n`
    );

    res.end();
  }
});

app.delete('/chat/:id', (req, res) => {
  conversations.delete(req.params.id);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║     🚀 CodeMaster AI Backend                            ║
╠══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}              ║
║  AI Provider: ${groq ? 'Groq' : 'Missing GROQ_API_KEY'}                         ║
║  Model: ${GROQ_MODEL}                         ║
║  Code Runner: Python, JS, C++, C, Java                  ║
║  Safety: basic local restrictions enabled               ║
╚══════════════════════════════════════════════════════════╝
  `);
});