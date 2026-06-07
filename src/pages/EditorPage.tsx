import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  Flame,
  Lightbulb,
  ListChecks,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Terminal,
  XCircle,
  Zap,
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import { useStore } from '../store/useStore';
import { Language } from '../types';
import AIChat from '../components/AIChat';
import { supabase } from '../lib/supabase';

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c' as Language, label: 'C' },
];

const TABS = ['description', 'examples', 'hints', 'solution', 'submissions'] as const;

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001').replace(/\/$/, '');

type SubmissionRow = {
  id: string;
  problem_id: string;
  language: string;
  code: string;
  status: string;
  runtime_ms: number | null;
  memory_kb: number | null;
  created_at: string;
};

type JudgeCaseResult = {
  caseNumber: number;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  runtimeMs: number;
  error?: string;
};

type BackendRunResult = {
  success: boolean;
  output: string;
  error: string;
  runtimeMs: number;
};

type BuiltCode =
  | {
      code: string;
      error?: never;
    }
  | {
      code?: never;
      error: string;
    };

function splitTopLevelComma(text: string) {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let quote: string | null = null;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = text[i - 1];

    if ((ch === '"' || ch === "'") && prev !== '\\') {
      quote = quote === ch ? null : quote || ch;
    }

    if (!quote) {
      if (ch === '[' || ch === '(' || ch === '{') depth++;
      if (ch === ']' || ch === ')' || ch === '}') depth--;

      if (ch === ',' && depth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
    }

    current += ch;
  }

  if (current.trim()) parts.push(current.trim());

  return parts;
}

function parseNamedInput(input: string) {
  const result: Record<string, string> = {};

  splitTopLevelComma(input).forEach((part) => {
    const equalIndex = part.indexOf('=');

    if (equalIndex === -1) return;

    const key = part.slice(0, equalIndex).trim();
    const value = part.slice(equalIndex + 1).trim();

    if (key) result[key] = value;
  });

  return result;
}

function normalizeOutput(value: string) {
  return String(value || '')
    .trim()
    .replace(/\r/g, '')
    .replace(/\s+/g, '')
    .replace(/;$/g, '')
    .toLowerCase();
}

function stripAnsi(text: string) {
  return String(text || '').replace(/\x1b\[[0-9;]*m/g, '');
}

function getStarterCode(starterCode: any, language: Language) {
  return (
    starterCode?.[language] ||
    starterCode?.python ||
    starterCode?.javascript ||
    starterCode?.cpp ||
    ''
  );
}

function extractPythonFunctionName(source: string) {
  const match = source.match(/def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  return match?.[1] || null;
}

function extractPythonParams(source: string, functionName: string) {
  const match = source.match(new RegExp(`def\\s+${functionName}\\s*\\(([^)]*)\\)`));

  if (!match) return [];

  return match[1]
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean)
    .map((param) => param.split(':')[0].split('=')[0].trim())
    .filter((param) => param && param !== 'self');
}

function extractJsFunctionName(source: string) {
  const functionMatch = source.match(/function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/);

  if (functionMatch?.[1]) return functionMatch[1];

  const constMatch = source.match(
    /(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][A-Za-z0-9_$]*)\s*=>/
  );

  if (constMatch?.[1]) return constMatch[1];

  return null;
}

function extractJsParams(source: string, functionName: string) {
  const functionMatch = source.match(new RegExp(`function\\s+${functionName}\\s*\\(([^)]*)\\)`));
  const arrowMatch = source.match(
    new RegExp(`(?:const|let|var)\\s+${functionName}\\s*=\\s*\\(?([^)=]*)\\)?\\s*=>`)
  );

  const paramsText = functionMatch?.[1] || arrowMatch?.[1] || '';

  return paramsText
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean)
    .map((param) => param.split(':')[0].split('=')[0].trim())
    .filter(Boolean);
}

function jsValueFromExampleValue(value: string) {
  return value
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null');
}

function extractCppFunctionName(source: string) {
  const patterns = [
    /(?:vector\s*<[^>]+>|int|long long|bool|string|double|float|void)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
    /class\s+Solution[\s\S]*?(?:vector\s*<[^>]+>|int|long long|bool|string|double|float|void)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
  ];

  for (const pattern of patterns) {
    const match = source.match(pattern);

    if (match?.[1] && !['main', 'if', 'for', 'while', 'switch'].includes(match[1])) {
      return match[1];
    }
  }

  return null;
}

function extractCppParams(source: string, functionName: string) {
  const match = source.match(new RegExp(`${functionName}\\s*\\(([^)]*)\\)`));

  if (!match) return [];

  return match[1]
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean)
    .map((param) => {
      const clean = param
        .replace(/&/g, ' ')
        .replace(/\*/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const parts = clean.split(' ');
      return parts[parts.length - 1].replace(/\[\]/g, '').trim();
    })
    .filter(Boolean);
}

function cppValueFromExampleValue(value: string) {
  const trimmed = value.trim();

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    return `{${inner}}`;
  }

  if (trimmed === 'True') return 'true';
  if (trimmed === 'False') return 'false';

  return trimmed;
}

function buildCppPrintExpression(resultName: string, sourceCode: string, functionName: string) {
  const functionMatch = sourceCode.match(
    new RegExp(`(?:vector\\s*<[^>]+>|int|long long|bool|string|double|float|void)\\s+${functionName}\\s*\\(`)
  );

  const signature = functionMatch?.[0] || '';

  if (signature.includes('vector')) {
    return `cout << "[";
    for (size_t i = 0; i < ${resultName}.size(); i++) {
        if (i) cout << ", ";
        cout << ${resultName}[i];
    }
    cout << "]" << endl;`;
  }

  if (signature.includes('bool')) {
    return `cout << (${resultName} ? "true" : "false") << endl;`;
  }

  return `cout << ${resultName} << endl;`;
}

function extractJavaMethodName(source: string) {
  const match = source.match(
    /(?:public\s+)?(?:static\s+)?(?:int\[\]|int|long|boolean|String|double|float|List\s*<[^>]+>|ArrayList\s*<[^>]+>)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/
  );

  return match?.[1] && match[1] !== 'main' ? match[1] : null;
}

function extractJavaParams(source: string, methodName: string) {
  const match = source.match(new RegExp(`${methodName}\\s*\\(([^)]*)\\)`));

  if (!match) return [];

  return match[1]
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean)
    .map((param) => {
      const parts = param.replace(/\s+/g, ' ').trim().split(' ');
      return parts[parts.length - 1].replace(/\[\]/g, '').trim();
    })
    .filter(Boolean);
}

function javaValueFromExampleValue(value: string, paramName: string, sourceCode: string) {
  const trimmed = value.trim();
  const paramRegex = new RegExp(`(?:int\\[\\]|long\\[\\]|String\\[\\]|boolean\\[\\])\\s+${paramName}\\b`);
  const paramMatch = sourceCode.match(paramRegex);

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();

    if (paramMatch?.[0]?.startsWith('long')) return `new long[]{${inner}}`;
    if (paramMatch?.[0]?.startsWith('String')) return `new String[]{${inner}}`;
    if (paramMatch?.[0]?.startsWith('boolean')) return `new boolean[]{${inner}}`;

    return `new int[]{${inner}}`;
  }

  if (trimmed === 'True') return 'true';
  if (trimmed === 'False') return 'false';

  return trimmed;
}

function buildJavaPrintExpression(resultName: string, sourceCode: string, methodName: string) {
  const methodMatch = sourceCode.match(
    new RegExp(`(?:int\\[\\]|int|long|boolean|String|double|float|List\\s*<[^>]+>|ArrayList\\s*<[^>]+>)\\s+${methodName}\\s*\\(`)
  );

  const signature = methodMatch?.[0] || '';

  if (
    signature.includes('int[]') ||
    signature.includes('long[]') ||
    signature.includes('String[]') ||
    signature.includes('boolean[]')
  ) {
    return `System.out.println(java.util.Arrays.toString(${resultName}));`;
  }

  if (signature.includes('boolean')) {
    return `System.out.println(${resultName} ? "true" : "false");`;
  }

  return `System.out.println(${resultName});`;
}

function extractCFunctionName(source: string) {
  const patterns = [
    /(?:int|long|long\s+long|bool|double|float|void)\s*\*?\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
    /char\s*\*\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
    /(?:int|long|long\s+long|bool|double|float|void)\s*\*\s*([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
  ];

  for (const pattern of patterns) {
    const match = source.match(pattern);

    if (match?.[1] && match[1] !== 'main') {
      return match[1];
    }
  }

  return null;
}

function extractCParams(source: string, functionName: string) {
  const match = source.match(new RegExp(`${functionName}\\s*\\(([^)]*)\\)`));

  if (!match) return [];

  return match[1]
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean)
    .map((param) => {
      const clean = param
        .replace(/\*/g, ' ')
        .replace(/\[\]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const parts = clean.split(' ');
      return parts[parts.length - 1].trim();
    })
    .filter(Boolean);
}

function cArrayDeclarationFromValue(name: string, value: string) {
  const inner = value.trim().slice(1, -1).trim();
  const size = inner ? inner.split(',').length : 0;

  return `int ${name}[] = {${inner}};
int ${name}Size = ${size};`;
}

function buildExecutableCodeForCase(language: Language, sourceCode: string, exampleInput: string): BuiltCode {
  const namedInput = parseNamedInput(exampleInput);

  if (language === 'python') {
    const functionName = extractPythonFunctionName(sourceCode);

    if (!functionName) {
      return {
        error: 'Could not find a Python function. Example: def twoSum(nums, target):',
      };
    }

    const params = extractPythonParams(sourceCode, functionName);
    const missingParams = params.filter((param) => namedInput[param] === undefined);

    if (missingParams.length > 0) {
      return {
        error: `Could not map input to function parameters: ${missingParams.join(', ')}`,
      };
    }

    const args = params.map((param) => `${param}=${namedInput[param]}`);

    return {
      code: `${sourceCode}

# Mahi judge wrapper
if __name__ == "__main__":
    result = ${functionName}(${args.join(', ')})
    print(result)
`,
    };
  }

  if (language === 'javascript' || language === 'typescript') {
    if (language === 'typescript') {
      return {
        error: 'TypeScript judging is not enabled yet. Please use JavaScript for now.',
      };
    }

    const functionName = extractJsFunctionName(sourceCode);

    if (!functionName) {
      return {
        error: 'Could not find a JavaScript function. Example: function twoSum(nums, target) { ... }',
      };
    }

    const params = extractJsParams(sourceCode, functionName);
    const missingParams = params.filter((param) => namedInput[param] === undefined);

    if (missingParams.length > 0) {
      return {
        error: `Could not map input to function parameters: ${missingParams.join(', ')}`,
      };
    }

    const declarations = Object.entries(namedInput)
      .map(([key, value]) => `const ${key} = ${jsValueFromExampleValue(value)};`)
      .join('\n');

    return {
      code: `${sourceCode}

// Mahi judge wrapper
${declarations}
const __result = ${functionName}(${params.join(', ')});
console.log(typeof __result === 'string' ? __result : JSON.stringify(__result));
`,
    };
  }

  if (language === 'cpp') {
    const functionName = extractCppFunctionName(sourceCode);

    if (!functionName) {
      return {
        error: 'Could not find a C++ function. Example: vector<int> twoSum(vector<int>& nums, int target) { ... }',
      };
    }

    const params = extractCppParams(sourceCode, functionName);
    const missingParams = params.filter((param) => namedInput[param] === undefined);

    if (missingParams.length > 0) {
      return {
        error: `Could not map input to C++ parameters: ${missingParams.join(', ')}`,
      };
    }

    const declarations = params
      .map((param) => `auto ${param} = ${cppValueFromExampleValue(namedInput[param])};`)
      .join('\n    ');

    const printExpression = buildCppPrintExpression('__result', sourceCode, functionName);
    const hasClassSolution = /class\s+Solution/.test(sourceCode);

    return {
      code: `#include <bits/stdc++.h>
using namespace std;

${sourceCode}

int main() {
    ${declarations}
    ${hasClassSolution ? 'Solution sol;' : ''}
    auto __result = ${hasClassSolution ? 'sol.' : ''}${functionName}(${params.join(', ')});
    ${printExpression}
    return 0;
}
`,
    };
  }

  if (language === 'java') {
    const methodName = extractJavaMethodName(sourceCode);

    if (!methodName) {
      return {
        error: 'Could not find a Java method. Example: public int[] twoSum(int[] nums, int target) { ... }',
      };
    }

    const params = extractJavaParams(sourceCode, methodName);
    const missingParams = params.filter((param) => namedInput[param] === undefined);

    if (missingParams.length > 0) {
      return {
        error: `Could not map input to Java parameters: ${missingParams.join(', ')}`,
      };
    }

    const declarations = params
      .map((param) => {
        const value = javaValueFromExampleValue(namedInput[param], param, sourceCode);

        if (value.startsWith('new int[]')) return `int[] ${param} = ${value};`;
        if (value.startsWith('new long[]')) return `long[] ${param} = ${value};`;
        if (value.startsWith('new String[]')) return `String[] ${param} = ${value};`;
        if (value.startsWith('new boolean[]')) return `boolean[] ${param} = ${value};`;
        if (value === 'true' || value === 'false') return `boolean ${param} = ${value};`;
        if (/^-?\d+$/.test(value)) return `int ${param} = ${value};`;

        return `var ${param} = ${value};`;
      })
      .join('\n        ');

    const printExpression = buildJavaPrintExpression('__result', sourceCode, methodName);
    const cleanSource = sourceCode.replace(/public\s+class\s+\w+/, 'class Solution');

    return {
      code: `import java.util.*;

${cleanSource.includes('class Solution') ? cleanSource : `class Solution {
${cleanSource}
}`}

public class Main {
    public static void main(String[] args) {
        ${declarations}
        Solution sol = new Solution();
        var __result = sol.${methodName}(${params.join(', ')});
        ${printExpression}
    }
}
`,
    };
  }

  if (language === ('c' as Language)) {
    const functionName = extractCFunctionName(sourceCode);

    if (!functionName) {
      return {
        error: 'Could not find a C function. Example: int* twoSum(int* nums, int numsSize, int target, int* returnSize) { ... }',
      };
    }

    const params = extractCParams(sourceCode, functionName);
    const declarations: string[] = [];
    const callArgs: string[] = [];

    params.forEach((param) => {
      if (param === 'returnSize') {
        declarations.push('int returnSize = 0;');
        callArgs.push('&returnSize');
        return;
      }

      if (param.endsWith('Size')) {
        const baseName = param.replace(/Size$/, '');

        if (namedInput[baseName] !== undefined && namedInput[baseName].trim().startsWith('[')) {
          callArgs.push(`${baseName}Size`);
          return;
        }
      }

      if (namedInput[param] !== undefined) {
        const value = namedInput[param];

        if (value.trim().startsWith('[')) {
          declarations.push(cArrayDeclarationFromValue(param, value));
        } else {
          declarations.push(`int ${param} = ${value};`);
        }

        callArgs.push(param);
      }
    });

    const missingParams = params.filter((param) => {
      if (param === 'returnSize') return false;
      if (param.endsWith('Size') && namedInput[param.replace(/Size$/, '')] !== undefined) return false;

      return namedInput[param] === undefined;
    });

    if (missingParams.length > 0) {
      return {
        error: `Could not map input to C parameters: ${missingParams.join(', ')}`,
      };
    }

    return {
      code: `#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

${sourceCode}

int main() {
    ${declarations.join('\n    ')}
    int* __result = ${functionName}(${callArgs.join(', ')});
    printf("[");
    for (int i = 0; i < returnSize; i++) {
        if (i) printf(", ");
        printf("%d", __result[i]);
    }
    printf("]\\n");
    return 0;
}
`,
    };
  }

  return {
    error: `${String(language).toUpperCase()} automatic judging is not enabled yet.`,
  };
}

function difficultyClass(difficulty: string) {
  if (difficulty === 'Easy') return 'badge-easy';
  if (difficulty === 'Medium') return 'badge-medium';

  return 'badge-hard';
}

function formatStatusLabel(status: string) {
  if (status === 'accepted') return 'Accepted';
  if (status === 'wrong_answer') return 'Wrong Answer';

  return status.replace(/_/g, ' ');
}

function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EditorPage() {
  const {
    selectedProblem,
    language,
    setLanguage,
    code,
    setCode,
    output,
    setOutput,
    isRunning,
    setIsRunning,
    activeTab,
    setActiveTab,
    setCurrentPage,
    addSubmission,
    isChatOpen,
    setIsChatOpen,
  } = useStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [submissionResult, setSubmissionResult] = useState<null | {
    status: 'accepted' | 'wrong_answer';
    runtime: string;
    memory: string;
    details: string;
    caseResults: JudgeCaseResult[];
  }>(null);
  const [mySubmissions, setMySubmissions] = useState<SubmissionRow[]>([]);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedSubmissionId, setExpandedSubmissionId] = useState<string | null>(null);
  const [submissionFilter, setSubmissionFilter] = useState<'all' | 'accepted' | 'wrong_answer'>('all');
  const [copiedSubmissionId, setCopiedSubmissionId] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const currentStarterCode = useMemo(() => {
    return selectedProblem ? getStarterCode(selectedProblem.starterCode, language) : '';
  }, [selectedProblem, language]);

  useEffect(() => {
    if (!selectedProblem) return;

    setCode(currentStarterCode || '');
    setOutput('');
    setSubmissionResult(null);
    loadSubmissions();
    loadBookmarkStatus();
  }, [selectedProblem, language]);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const percentage = ((event.clientX - rect.left) / rect.width) * 100;

      setLeftWidth(Math.min(Math.max(percentage, 30), 68));
    };

    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    return data.user;
  };

  const loadSubmissions = async () => {
    if (!selectedProblem) return;

    const user = await getCurrentUser();

    if (!user) return;

    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', user.id)
      .eq('problem_id', selectedProblem.id.toString())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Load submissions error:', error.message);
      return;
    }

    setMySubmissions(data || []);
  };

  const loadBookmarkStatus = async () => {
    if (!selectedProblem) return;

    const user = await getCurrentUser();

    if (!user) {
      setIsBookmarked(false);
      return;
    }

    const { data, error } = await supabase
      .from('bookmarked_problems')
      .select('id')
      .eq('user_id', user.id)
      .eq('problem_id', selectedProblem.id.toString())
      .maybeSingle();

    if (error) {
      console.error('Bookmark status load error:', error.message);
      setIsBookmarked(false);
      return;
    }

    setIsBookmarked(Boolean(data));
  };

  const toggleBookmark = async () => {
    if (!selectedProblem || bookmarkLoading) return;

    const user = await getCurrentUser();

    if (!user) {
      setOutput('❌ Please login before bookmarking this problem.');
      return;
    }

    setBookmarkLoading(true);

    try {
      const problemId = selectedProblem.id.toString();

      if (isBookmarked) {
        const { error } = await supabase
          .from('bookmarked_problems')
          .delete()
          .eq('user_id', user.id)
          .eq('problem_id', problemId);

        if (error) throw error;

        setIsBookmarked(false);
        setOutput('Bookmark removed.');
      } else {
        const { error } = await supabase.from('bookmarked_problems').upsert(
          {
            user_id: user.id,
            problem_id: problemId,
          },
          {
            onConflict: 'user_id,problem_id',
          }
        );

        if (error) throw error;

        setIsBookmarked(true);
        setOutput('Problem bookmarked.');
      }
    } catch (error: any) {
      console.error('Bookmark toggle error:', error.message);
      setOutput(`Bookmark failed: ${error.message}`);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleShareProblem = async () => {
    if (!selectedProblem) return;

    const shareText = `${selectedProblem.id}. ${selectedProblem.title} - CodeMaster AI`;
    const shareUrl = `${window.location.origin}/#problem-${selectedProblem.id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: shareText,
          text: selectedProblem.description.slice(0, 120),
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 1600);
      }
    } catch {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1600);
    }
  };

  const saveSubmissionToDatabase = async (
    status: 'accepted' | 'wrong_answer',
    runtimeMs: number,
    memoryKb: number
  ) => {
    if (!selectedProblem) return false;

    const user = await getCurrentUser();

    if (!user) {
      setOutput('❌ Please login before submitting.');
      return false;
    }

    const problemId = selectedProblem.id.toString();

    const { data: existingSolved } = await supabase
      .from('solved_problems')
      .select('id')
      .eq('user_id', user.id)
      .eq('problem_id', problemId)
      .maybeSingle();

    const wasAlreadySolved = Boolean(existingSolved);

    const { error: submissionError } = await supabase.from('submissions').insert({
      user_id: user.id,
      problem_id: problemId,
      language,
      code,
      status,
      runtime_ms: runtimeMs,
      memory_kb: memoryKb,
    });

    if (submissionError) {
      console.error('Submission insert error:', submissionError.message);
      setOutput(`❌ Failed to save submission: ${submissionError.message}`);
      return false;
    }

    addSubmission({
      id: Date.now().toString(),
      problemId: selectedProblem.id,
      language,
      code,
      status,
      runtime: `${runtimeMs}ms`,
      memory: `${(memoryKb / 1024).toFixed(1)} MB`,
      timestamp: new Date().toISOString(),
    });

    if (status === 'accepted') {
      const { error: solvedError } = await supabase.from('solved_problems').upsert(
        {
          user_id: user.id,
          problem_id: problemId,
          difficulty: selectedProblem.difficulty,
        },
        {
          onConflict: 'user_id,problem_id',
        }
      );

      if (solvedError) {
        console.error('Solved problem upsert error:', solvedError.message);
      }

      if (!wasAlreadySolved) {
        const { error: activityError } = await supabase.from('user_activity').insert({
          user_id: user.id,
          activity_type: 'solved_problem',
          problem_id: problemId,
          message: `Solved ${selectedProblem.title}`,
        });

        if (activityError) {
          console.error('User activity insert error:', activityError.message);
        }
      }

      useStore.setState((state: any) => {
        const nextXp = (state.user?.xp || 0) + (wasAlreadySolved ? 0 : 10);
        const nextSolved = (state.user?.solved || 0) + (wasAlreadySolved ? 0 : 1);

        return {
          user: state.user
            ? {
                ...state.user,
                solved: nextSolved,
                attempted: Math.max(state.user.attempted || 0, nextSolved),
                xp: nextXp,
                level: Math.max(1, Math.floor(nextXp / 100) + 1),
              }
            : state.user,
          problems: state.problems.map((problem: any) =>
            problem.id === selectedProblem.id
              ? {
                  ...problem,
                  status: 'solved',
                }
              : problem
          ),
        };
      });
    } else {
      useStore.setState((state: any) => ({
        user: state.user
          ? {
              ...state.user,
              attempted: Math.max(state.user.attempted || 0, 1),
            }
          : state.user,
        problems: state.problems.map((problem: any) =>
          problem.id === selectedProblem.id && problem.status !== 'solved'
            ? {
                ...problem,
                status: 'attempted',
              }
            : problem
        ),
      }));
    }

    await loadSubmissions();
    return true;
  };

  const runBackendCode = async (sourceCode: string): Promise<BackendRunResult> => {
    const response = await fetch(`${BACKEND_URL}/run-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        language,
        code: sourceCode,
        input: '',
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        output: result.output || '',
        error: result.error || 'Backend server error.',
        runtimeMs: Number(result.runtimeMs || 0),
      };
    }

    return {
      success: Boolean(result.success),
      output: stripAnsi(result.output || ''),
      error: stripAnsi(result.error || ''),
      runtimeMs: Number(result.runtimeMs || 0),
    };
  };

  const handleRunCode = async (customInput?: string) => {
    if (!selectedProblem) return;

    setIsRunning(true);
    setSubmissionResult(null);

    const exampleInput = customInput?.trim()
      ? customInput.trim()
      : selectedProblem.examples[0]?.input || '';

    const expectedOutput = customInput?.trim() ? '' : selectedProblem.examples[0]?.output || '';

    setOutput(customInput?.trim() ? 'Running custom test case...' : 'Running Example 1 automatically...');

    try {
      const executable = buildExecutableCodeForCase(language, code, exampleInput);

      if (executable.error || !executable.code) {
        setOutput(
          `❌ Cannot auto-run this code\n\n${executable.error || 'Could not build test wrapper.'}\n\n` +
            `Tip:\nWrite a function, not only main().\n\n` +
            `Python example:\ndef twoSum(nums, target):\n    return [0, 1]\n\n` +
            `C example:\nint* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n    // return array\n}`
        );
        return;
      }

      const result = await runBackendCode(executable.code);
      const actual = result.output.trim();

      const passed =
        Boolean(expectedOutput) && result.success && normalizeOutput(actual) === normalizeOutput(expectedOutput);

      if (result.success) {
        setOutput(
          `${passed ? '✅ Example Passed' : expectedOutput ? '❌ Wrong Answer' : '✅ Custom Test Executed'}\n\n` +
            `Input:\n${exampleInput}\n\n` +
            (expectedOutput ? `Expected:\n${expectedOutput}\n\n` : '') +
            `Your Output:\n${actual || '(no output)'}\n\n` +
            `Runtime: ${result.runtimeMs}ms`
        );
      } else {
        setOutput(
          `❌ Runtime / Compile Error\n\n` +
            `Input:\n${exampleInput}\n\n` +
            `${result.error || 'Unknown error'}\n\n` +
            `Output:\n${actual || '(no output)'}\n\n` +
            `Runtime: ${result.runtimeMs}ms`
        );
      }
    } catch (error: any) {
      setOutput(
        `❌ Cannot connect to backend.\n\nMake sure backend is running at ${BACKEND_URL}\n\n${error.message}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProblem) return;

    setIsRunning(true);
    setSubmissionResult(null);
    setOutput('Submitting against official example test cases...');

    const memoryKb = 14500;
    const caseResults: JudgeCaseResult[] = [];

    try {
      for (let i = 0; i < selectedProblem.examples.length; i++) {
        const example = selectedProblem.examples[i];

        setOutput(`Running test case ${i + 1}/${selectedProblem.examples.length}...`);

        const executable = buildExecutableCodeForCase(language, code, example.input);

        if (executable.error || !executable.code) {
          const submitResult = {
            status: 'wrong_answer' as const,
            runtime: '0ms',
            memory: `${(memoryKb / 1024).toFixed(1)} MB`,
            details: executable.error || 'Could not build judge wrapper.',
            caseResults: [
              {
                caseNumber: i + 1,
                input: example.input,
                expected: example.output.trim(),
                actual: '(no output)',
                passed: false,
                runtimeMs: 0,
                error: executable.error || 'Could not build judge wrapper.',
              },
            ],
          };

          setSubmissionResult(submitResult);
          setOutput('');
          await saveSubmissionToDatabase('wrong_answer', 0, memoryKb);
          return;
        }

        const result = await runBackendCode(executable.code);
        const actual = result.output.trim();
        const expected = example.output.trim();
        const passed = result.success && normalizeOutput(actual) === normalizeOutput(expected);

        caseResults.push({
          caseNumber: i + 1,
          input: example.input,
          expected,
          actual: actual || '(no output)',
          passed,
          runtimeMs: result.runtimeMs,
          error: result.error,
        });

        if (!passed) {
          const details = result.success
            ? `Test case ${i + 1} failed.\n\nInput:\n${example.input}\n\nExpected:\n${expected}\n\nYour Output:\n${actual || '(no output)'}`
            : `Runtime / compile error on test case ${i + 1}.\n\nInput:\n${example.input}\n\nError:\n${result.error || 'Unknown error'}\n\nOutput:\n${actual || '(no output)'}`;

          const submitResult = {
            status: 'wrong_answer' as const,
            runtime: `${result.runtimeMs}ms`,
            memory: `${(memoryKb / 1024).toFixed(1)} MB`,
            details,
            caseResults,
          };

          setSubmissionResult(submitResult);
          setOutput('');
          await saveSubmissionToDatabase('wrong_answer', result.runtimeMs, memoryKb);
          return;
        }
      }

      const totalRuntime = caseResults.reduce((sum, item) => sum + item.runtimeMs, 0);

      const details =
        `Accepted. Passed ${caseResults.length}/${selectedProblem.examples.length} example test cases.\n\n` +
        caseResults
          .map((item) => `Case ${item.caseNumber}: Passed | Runtime ${item.runtimeMs}ms | Output ${item.actual}`)
          .join('\n');

      const submitResult = {
        status: 'accepted' as const,
        runtime: `${totalRuntime}ms`,
        memory: `${(memoryKb / 1024).toFixed(1)} MB`,
        details,
        caseResults,
      };

      setSubmissionResult(submitResult);
      setOutput('');
      await saveSubmissionToDatabase('accepted', totalRuntime, memoryKb);
    } catch (error: any) {
      setSubmissionResult({
        status: 'wrong_answer',
        runtime: '0ms',
        memory: '0 MB',
        details: `Cannot connect to backend.\nMake sure backend is running at ${BACKEND_URL}\n\n${error.message}`,
        caseResults: [],
      });

      setOutput('');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleCopySubmissionCode = async (submission: SubmissionRow) => {
    await navigator.clipboard.writeText(submission.code || '');
    setCopiedSubmissionId(submission.id);
    setTimeout(() => setCopiedSubmissionId(null), 1500);
  };

  const handleLoadSubmissionCode = (submission: SubmissionRow) => {
    setLanguage(submission.language as Language);
    setCode(submission.code || '');
    setExpandedSubmissionId(submission.id);
  };

  const filteredSubmissions =
    submissionFilter === 'all'
      ? mySubmissions
      : mySubmissions.filter((submission) => submission.status === submissionFilter);

  const submissionStats = {
    total: mySubmissions.length,
    accepted: mySubmissions.filter((submission) => submission.status === 'accepted').length,
    wrong: mySubmissions.filter((submission) => submission.status !== 'accepted').length,
    bestRuntime: mySubmissions
      .filter((submission) => submission.status === 'accepted' && typeof submission.runtime_ms === 'number')
      .map((submission) => submission.runtime_ms || 0)
      .sort((a, b) => a - b)[0],
  };

  if (!selectedProblem) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center bg-[#f4f1ea] text-[#101014]">
        <div className="mahi-card-light max-w-md mx-4 p-8 text-center">
          <div className="text-6xl mb-4">🤔</div>
          <h2 className="text-2xl font-black mb-2">No problem selected</h2>
          <p className="text-[#706a61] mb-6">Choose a problem to start solving.</p>
          <button onClick={() => setCurrentPage('problems')} className="mahi-button-light px-6 py-3">
            Browse Problems
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-screen pt-28 flex flex-col overflow-hidden bg-[#f4f1ea] text-[#101014] ${
        isFullscreen ? 'fixed inset-0 z-50 pt-0' : ''
      }`}
    >
      <div className="mx-3 sm:mx-5 mb-3 rounded-[28px] border border-black/10 bg-[#f4f1ea]/95 backdrop-blur-sm shadow-lg shadow-black/5 px-4 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setCurrentPage('problems')}
            className="flex items-center gap-1.5 rounded-2xl bg-white/45 border border-black/10 px-3 py-2 text-[#706a61] hover:text-[#101014] hover:bg-white/70 text-sm font-black transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Problems</span>
          </button>

          <div className="hidden sm:block w-px h-7 bg-black/10" />

          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-black truncate">
                {selectedProblem.id}. {selectedProblem.title}
              </h1>
              <span className={`px-2.5 py-1 text-xs font-black rounded-full shrink-0 ${difficultyClass(selectedProblem.difficulty)}`}>
                {selectedProblem.difficulty}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#706a61] mt-1">
              <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
              Mahi focused coding studio
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleBookmark}
            disabled={bookmarkLoading}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
            className={`p-2.5 rounded-2xl border transition-all disabled:opacity-50 ${
              isBookmarked
                ? 'text-[#8a6200] bg-[#d6a84f]/20 border-[#d6a84f]/30'
                : 'text-[#706a61] bg-white/45 border-black/10 hover:text-[#101014] hover:bg-white/70'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>

          <button
            onClick={handleShareProblem}
            title={shareCopied ? 'Copied!' : 'Share problem'}
            className={`p-2.5 rounded-2xl border transition-all ${
              shareCopied
                ? 'text-green-700 bg-green-500/15 border-green-500/25'
                : 'text-[#706a61] bg-white/45 border-black/10 hover:text-[#101014] hover:bg-white/70'
            }`}
          >
            {shareCopied ? <CheckCircle2 className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          </button>

          <motion.button
  onClick={() => setIsChatOpen(!isChatOpen)}
  className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-black transition-all min-w-[150px] ${
    isChatOpen
      ? 'bg-[#8b5cf6] text-white border border-[#8b5cf6] shadow-lg shadow-purple-500/20'
      : 'bg-[#101014] text-[#f4f1ea] border border-black/10 shadow-lg shadow-black/5 hover:bg-[#8b5cf6]'
  }`}
  whileHover={{ y: -1 }}
  whileTap={{ scale: 0.98 }}
>
  <Brain className="w-4 h-4 text-[#d6a84f]" />
  <span>AI Assistant</span>
</motion.button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="mx-3 sm:mx-5 mb-5 flex-1 min-h-0 flex overflow-hidden rounded-[30px] border border-black/10 bg-[#f4f1ea]/50 shadow-xl shadow-black/8"
      >
        <div
          className="flex flex-col overflow-hidden bg-[#f7f3ea]/95 border-r border-black/10"
          style={{ width: `${leftWidth}%`, minWidth: '300px' }}
        >
          <div className="flex border-b border-black/10 bg-[#f4f1ea]/90 overflow-x-auto shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-xs font-black capitalize shrink-0 transition-all relative ${
                  activeTab === tab ? 'text-[#101014]' : 'text-[#706a61] hover:text-[#101014]'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="editor-tab"
                    className="absolute left-3 right-3 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#101014] via-[#8b5cf6] to-[#d6a84f]"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'description' && (
                <motion.div
                  key="description"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="mahi-serif text-4xl leading-none tracking-[-0.04em] text-[#101014] mb-4">
                      {selectedProblem.title}
                    </h2>

                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className={`px-3 py-1 text-xs font-black rounded-full ${difficultyClass(selectedProblem.difficulty)}`}>
                        {selectedProblem.difficulty}
                      </span>

                      {selectedProblem.topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-3 py-1 text-xs bg-white/55 text-[#706a61] rounded-full border border-black/10 font-bold"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    <div className="text-[#3b3530] text-sm leading-8 whitespace-pre-line">
                      {selectedProblem.description}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {selectedProblem.examples.map((example, index) => (
                      <div key={index} className="rounded-3xl border border-black/10 bg-white/45 p-4 shadow-sm">
                        <h4 className="text-xs font-black text-[#101014] mb-3">Example {index + 1}</h4>

                        <div className="space-y-3">
                          <div>
                            <span className="text-xs text-[#706a61] block mb-1 font-bold">Input</span>
                            <code className="text-sm text-green-800 bg-green-500/12 border border-green-500/20 px-3 py-2 rounded-2xl block font-mono">
                              {example.input}
                            </code>
                          </div>

                          <div>
                            <span className="text-xs text-[#706a61] block mb-1 font-bold">Output</span>
                            <code className="text-sm text-[#6d3fd6] bg-[#8b5cf6]/12 border border-[#8b5cf6]/20 px-3 py-2 rounded-2xl block font-mono">
                              {example.output}
                            </code>
                          </div>

                          {example.explanation && (
                            <p className="text-xs text-[#706a61] leading-relaxed">
                              {example.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-3xl border border-black/10 bg-white/45 p-4">
                    <h3 className="text-sm font-black text-[#101014] mb-3">Constraints</h3>
                    <ul className="space-y-2">
                      {selectedProblem.constraints.map((constraint, index) => (
                        <li key={index} className="text-xs text-[#706a61] flex items-start gap-2">
                          <span className="text-[#8b5cf6] mt-0.5">•</span>
                          <code className="font-mono">{constraint}</code>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}

              {activeTab === 'examples' && (
                <motion.div key="examples" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Terminal className="w-5 h-5 text-[#8b5cf6]" />
                    <h2 className="text-lg font-black text-[#101014]">Test Cases</h2>
                  </div>

                  {selectedProblem.examples.map((example, index) => (
                    <div key={index} className="rounded-3xl border border-black/10 bg-white/45 p-4">
                      <h4 className="text-sm font-black text-[#101014] mb-3">Case {index + 1}</h4>

                      <label className="text-xs text-[#706a61] block mb-1 font-bold">Input</label>
                      <code className="text-xs text-green-800 bg-green-500/10 border border-green-500/20 p-3 rounded-2xl block font-mono mb-3">
                        {example.input}
                      </code>

                      <label className="text-xs text-[#706a61] block mb-1 font-bold">Expected Output</label>
                      <code className="text-xs text-[#6d3fd6] bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 p-3 rounded-2xl block font-mono">
                        {example.output}
                      </code>
                    </div>
                  ))}

                  <div className="rounded-3xl border border-[#8b5cf6]/20 bg-[#8b5cf6]/8 p-4">
                    <h4 className="text-sm font-black text-[#101014] mb-3">Custom Test Case</h4>
                    <textarea
                      value={testInput}
                      onChange={(event) => setTestInput(event.target.value)}
                      placeholder="Example: nums = [2,7,11,15], target = 9"
                      className="w-full bg-white/60 border border-black/10 rounded-2xl p-3 text-sm text-[#101014] font-mono placeholder-[#706a61] focus:outline-none focus:border-[#8b5cf6]/50 resize-none h-24"
                    />
                    <button
                      onClick={() => handleRunCode(testInput)}
                      className="mt-3 w-full py-3 bg-[#101014] text-[#f4f1ea] rounded-2xl text-sm font-black hover:-translate-y-0.5 transition-all"
                    >
                      Run Custom Test
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'hints' && (
                <motion.div key="hints" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="flex items-center gap-2 mb-6">
                    <Lightbulb className="w-5 h-5 text-[#d6a84f]" />
                    <h2 className="text-lg font-black text-[#101014]">Hints</h2>
                  </div>

                  {selectedProblem.hints.map((hint, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.02, 0.08) }}
                      className="rounded-3xl border border-[#d6a84f]/25 bg-[#d6a84f]/12 p-4"
                    >
                      <p className="text-sm text-[#3b3530] leading-relaxed">
                        <span className="text-[#8a6200] font-black">Hint {index + 1}: </span>
                        {hint}
                      </p>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {activeTab === 'solution' && (
                <motion.div key="solution" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-green-700" />
                    <h2 className="text-lg font-black text-[#101014]">Editorial</h2>
                  </div>

                  <div className="rounded-3xl border border-black/10 bg-white/45 p-4">
                    <pre className="text-xs text-[#3b3530] font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed">
                      {selectedProblem.solution}
                    </pre>

                    <div className="grid sm:grid-cols-2 gap-3 text-sm mt-5">
                      <div className="flex items-center gap-2 rounded-2xl bg-white/55 border border-black/10 p-3">
                        <Zap className="w-4 h-4 text-[#d6a84f]" />
                        <span className="text-[#706a61]">Time:</span>
                        <span className="text-[#101014] font-mono font-black">{selectedProblem.timeComplexity}</span>
                      </div>

                      <div className="flex items-center gap-2 rounded-2xl bg-white/55 border border-black/10 p-3">
                        <Code2 className="w-4 h-4 text-[#8b5cf6]" />
                        <span className="text-[#706a61]">Space:</span>
                        <span className="text-[#101014] font-mono font-black">{selectedProblem.spaceComplexity}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'submissions' && (
                <motion.div key="submissions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h2 className="text-lg font-black text-[#101014]">My Submissions</h2>
                      <p className="text-xs text-[#706a61] mt-1">
                        History for this problem only.
                      </p>
                    </div>

                    <button
                      onClick={loadSubmissions}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-black/10 bg-white/45 text-xs font-black text-[#706a61] hover:text-[#101014] hover:bg-white/70 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Refresh
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-3xl bg-white/45 border border-black/10 p-3">
                      <div className="text-[11px] text-[#706a61]">Total</div>
                      <div className="text-xl font-black text-[#101014]">{submissionStats.total}</div>
                    </div>

                    <div className="rounded-3xl bg-green-500/10 border border-green-500/20 p-3">
                      <div className="text-[11px] text-green-700/80">Accepted</div>
                      <div className="text-xl font-black text-green-700">{submissionStats.accepted}</div>
                    </div>

                    <div className="rounded-3xl bg-red-500/10 border border-red-500/20 p-3">
                      <div className="text-[11px] text-red-700/80">Wrong</div>
                      <div className="text-xl font-black text-red-700">{submissionStats.wrong}</div>
                    </div>

                    <div className="rounded-3xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 p-3">
                      <div className="text-[11px] text-[#6d3fd6]/80">Best Runtime</div>
                      <div className="text-xl font-black text-[#6d3fd6]">
                        {submissionStats.bestRuntime !== undefined ? `${submissionStats.bestRuntime}ms` : '--'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[
                      { value: 'all', label: 'All' },
                      { value: 'accepted', label: 'Accepted' },
                      { value: 'wrong_answer', label: 'Wrong Answer' },
                    ].map((item) => (
                      <button
                        key={item.value}
                        onClick={() => setSubmissionFilter(item.value as typeof submissionFilter)}
                        className={`px-4 py-2 rounded-full border text-xs font-black transition-all shrink-0 ${
                          submissionFilter === item.value
                            ? 'bg-[#101014] border-[#101014] text-[#f4f1ea]'
                            : 'bg-white/45 border-black/10 text-[#706a61] hover:text-[#101014]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {mySubmissions.length === 0 && (
                    <div className="rounded-3xl border border-black/10 bg-white/45 p-8 text-center">
                      <div className="w-14 h-14 rounded-3xl bg-white/60 border border-black/10 flex items-center justify-center mx-auto mb-4">
                        <FileCode2 className="w-7 h-7 text-[#706a61]" />
                      </div>
                      <h3 className="text-[#101014] font-black mb-1">No submissions yet</h3>
                      <p className="text-sm text-[#706a61]">
                        Submit your solution to see history here.
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {filteredSubmissions.map((submission) => {
                      const isAccepted = submission.status === 'accepted';
                      const isExpanded = expandedSubmissionId === submission.id;

                      return (
                        <motion.div
                          key={submission.id}
                          layout
                          className={`rounded-3xl border overflow-hidden ${
                            isAccepted
                              ? 'border-green-500/20 bg-green-500/8'
                              : 'border-red-500/20 bg-red-500/8'
                          }`}
                        >
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                                    isAccepted ? 'bg-green-500/15' : 'bg-red-500/15'
                                  }`}
                                >
                                  {isAccepted ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-700" />
                                  ) : (
                                    <XCircle className="w-5 h-5 text-red-700" />
                                  )}
                                </div>

                                <div>
                                  <div
                                    className={`text-sm font-black ${
                                      isAccepted ? 'text-green-700' : 'text-red-700'
                                    }`}
                                  >
                                    {formatStatusLabel(submission.status)}
                                  </div>
                                  <div className="text-[11px] text-[#706a61] mt-0.5">
                                    {formatDateTime(submission.created_at)}
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => setExpandedSubmissionId(isExpanded ? null : submission.id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-black/10 bg-white/45 text-xs font-black text-[#706a61] hover:text-[#101014] hover:bg-white/70 transition-all"
                              >
                                {isExpanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                {isExpanded ? 'Hide' : 'View'}
                              </button>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div className="rounded-2xl bg-white/45 border border-black/10 p-2">
                                <div className="text-[10px] text-[#706a61]">Language</div>
                                <div className="text-xs font-mono font-black text-[#101014]">{submission.language}</div>
                              </div>

                              <div className="rounded-2xl bg-white/45 border border-black/10 p-2">
                                <div className="text-[10px] text-[#706a61]">Runtime</div>
                                <div className="text-xs font-mono font-black text-[#101014]">
                                  {submission.runtime_ms || 0}ms
                                </div>
                              </div>

                              <div className="rounded-2xl bg-white/45 border border-black/10 p-2">
                                <div className="text-[10px] text-[#706a61]">Memory</div>
                                <div className="text-xs font-mono font-black text-[#101014]">
                                  {submission.memory_kb ? `${(submission.memory_kb / 1024).toFixed(1)} MB` : '0 MB'}
                                </div>
                              </div>
                            </div>
                          </div>

                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden border-t border-black/10"
                              >
                                <div className="p-4 bg-white/35">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-xs font-bold text-[#706a61]">
                                      <FileCode2 className="w-3.5 h-3.5" />
                                      Submitted Code
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => handleLoadSubmissionCode(submission)}
                                        className="px-3 py-1.5 rounded-xl bg-[#101014] text-[#f4f1ea] text-xs font-black"
                                      >
                                        Load
                                      </button>

                                      <button
                                        onClick={() => handleCopySubmissionCode(submission)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/55 border border-black/10 text-xs font-black text-[#706a61]"
                                      >
                                        {copiedSubmissionId === submission.id ? (
                                          <CheckCircle2 className="w-3.5 h-3.5 text-green-700" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                        {copiedSubmissionId === submission.id ? 'Copied' : 'Copy'}
                                      </button>
                                    </div>
                                  </div>

                                  <pre className="max-h-72 overflow-auto rounded-2xl border border-black/10 bg-[#101014] p-3 text-xs font-mono text-slate-200 whitespace-pre-wrap">
                                    {submission.code || '// No code saved for this submission.'}
                                  </pre>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div
          className="w-1.5 bg-black/10 hover:bg-[#d6a84f] cursor-col-resize transition-colors flex-shrink-0"
          onMouseDown={() => setIsDragging(true)}
        />

        <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-[#fbf7ef]" style={{ minWidth: '320px' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 bg-[#f4f1ea]/90 shrink-0">
            <div className="relative">
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value as Language)}
                className="appearance-none bg-white/60 border border-black/10 rounded-2xl px-4 py-2 pr-9 text-sm text-[#101014] font-black focus:outline-none focus:border-[#8b5cf6]/50 cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>

              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#706a61] pointer-events-none" />
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-2xl text-[#706a61] hover:text-[#101014] hover:bg-white/60 transition-all"
                title="Copy code"
              >
                {copied ? <Check className="w-4 h-4 text-green-700" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setCode(currentStarterCode || '')}
                className="p-2 rounded-2xl text-[#706a61] hover:text-[#101014] hover:bg-white/60 transition-all"
                title="Reset code"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 rounded-2xl text-[#706a61] hover:text-[#101014] hover:bg-white/60 transition-all"
                title="Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden relative bg-[#fbf7ef]">
            <Editor
              height="100%"
              language={
                language === 'cpp' || language === ('c' as Language)
                  ? 'cpp'
                  : language === 'javascript'
                    ? 'javascript'
                    : language === 'typescript'
                      ? 'typescript'
                      : language === 'java'
                        ? 'java'
                        : language === 'python'
                          ? 'python'
                          : language === ('go' as Language)
                            ? 'go'
                            : language === ('rust' as Language)
                              ? 'rust'
                              : 'plaintext'
              }
              theme="light"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 14,
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
                tabSize: 4,
                formatOnPaste: true,
                formatOnType: true,
                lineNumbers: 'on',
                roundedSelection: true,
                cursorSmoothCaretAnimation: 'off',
                smoothScrolling: true,
                renderLineHighlight: 'line',
              }}
            />
          </div>

          <div className="h-[240px] border-t border-black/10 bg-[#f4f1ea]/94 shrink-0">
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/10">
              <motion.button
                onClick={() => handleRunCode()}
                disabled={isRunning}
                className="flex items-center gap-2 px-5 py-2 bg-white/60 hover:bg-white/80 border border-black/10 text-[#101014] rounded-2xl text-sm font-black transition-all disabled:opacity-50"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-4 h-4 text-green-700" />
                Run
              </motion.button>

              <motion.button
                onClick={handleSubmit}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-2 bg-[#101014] text-[#f4f1ea] rounded-2xl text-sm font-black transition-all disabled:opacity-50 shadow-xl shadow-black/15"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
              >
                <Send className="w-4 h-4 text-[#d6a84f]" />
                {isRunning ? 'Submitting...' : 'Submit'}
              </motion.button>
            </div>

            <div className="h-[180px] overflow-y-auto p-4">
              <div className="flex items-center gap-2 mb-3">
                <Terminal className="w-4 h-4 text-[#706a61]" />
                <span className="text-xs text-[#706a61] font-black">Console</span>
              </div>

              <AnimatePresence>
                {submissionResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mb-3 rounded-3xl border overflow-hidden ${
                      submissionResult.status === 'accepted'
                        ? 'bg-green-500/10 border-green-500/25'
                        : 'bg-red-500/10 border-red-500/25'
                    }`}
                  >
                    <div className="p-4 border-b border-black/10">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          {submissionResult.status === 'accepted' ? (
                            <CheckCircle2 className="w-5 h-5 text-green-700" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-700" />
                          )}

                          <div>
                            <div
                              className={`font-black text-sm ${
                                submissionResult.status === 'accepted' ? 'text-green-700' : 'text-red-700'
                              }`}
                            >
                              {submissionResult.status === 'accepted' ? 'Accepted!' : 'Wrong Answer'}
                            </div>

                            <div className="text-[11px] text-[#706a61]">
                              {submissionResult.caseResults.length > 0
                                ? `Passed ${
                                    submissionResult.caseResults.filter((item) => item.passed).length
                                  }/${submissionResult.caseResults.length} test cases`
                                : 'Submission failed before test execution'}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 text-[11px] text-[#101014] font-bold">
                          <span className="px-3 py-1 rounded-xl bg-white/55 border border-black/10">
                            ⏱ {submissionResult.runtime}
                          </span>
                          <span className="px-3 py-1 rounded-xl bg-white/55 border border-black/10">
                            💾 {submissionResult.memory}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-black text-[#101014]">
                        <ListChecks className="w-4 h-4 text-[#8b5cf6]" />
                        Test Case Results
                      </div>

                      {submissionResult.caseResults.length === 0 ? (
                        <div className="rounded-2xl border border-[#d6a84f]/25 bg-[#d6a84f]/12 p-3 text-xs text-[#8a6200] whitespace-pre-wrap">
                          <div className="flex items-center gap-2 mb-1 font-black">
                            <AlertTriangle className="w-4 h-4" />
                            Backend / Connection Error
                          </div>
                          {submissionResult.details}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {submissionResult.caseResults.map((caseResult) => (
                            <div
                              key={caseResult.caseNumber}
                              className={`rounded-2xl border p-3 ${
                                caseResult.passed
                                  ? 'border-green-500/25 bg-green-500/10'
                                  : caseResult.error
                                    ? 'border-[#d6a84f]/25 bg-[#d6a84f]/12'
                                    : 'border-red-500/25 bg-red-500/10'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                  {caseResult.passed ? (
                                    <CheckCircle2 className="w-4 h-4 text-green-700" />
                                  ) : caseResult.error ? (
                                    <AlertTriangle className="w-4 h-4 text-[#8a6200]" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-red-700" />
                                  )}

                                  <span
                                    className={`text-xs font-black ${
                                      caseResult.passed
                                        ? 'text-green-700'
                                        : caseResult.error
                                          ? 'text-[#8a6200]'
                                          : 'text-red-700'
                                    }`}
                                  >
                                    Case {caseResult.caseNumber}{' '}
                                    {caseResult.passed
                                      ? 'Passed'
                                      : caseResult.error
                                        ? 'Runtime / Compile Error'
                                        : 'Failed'}
                                  </span>
                                </div>

                                <span className="text-[11px] text-[#706a61]">
                                  {caseResult.runtimeMs}ms
                                </span>
                              </div>

                              <div className="grid md:grid-cols-3 gap-2 text-[11px]">
                                <div className="rounded-xl bg-white/45 border border-black/10 p-2">
                                  <div className="font-black text-[#706a61] mb-1">Input</div>
                                  <pre className="whitespace-pre-wrap text-[#101014]">{caseResult.input}</pre>
                                </div>

                                <div className="rounded-xl bg-white/45 border border-black/10 p-2">
                                  <div className="font-black text-[#706a61] mb-1">Expected</div>
                                  <pre className="whitespace-pre-wrap text-[#101014]">{caseResult.expected}</pre>
                                </div>

                                <div className="rounded-xl bg-white/45 border border-black/10 p-2">
                                  <div className="font-black text-[#706a61] mb-1">Your Output</div>
                                  <pre className="whitespace-pre-wrap text-[#101014]">
                                    {caseResult.error || caseResult.actual}
                                  </pre>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!submissionResult && output && (
                <pre className="whitespace-pre-wrap text-sm font-mono text-[#101014] leading-relaxed rounded-2xl border border-black/10 bg-white/50 p-3">
                  {output}
                </pre>
              )}

              {!submissionResult && !output && (
                <p className="text-sm text-[#706a61]">
                  Run your code to see output here.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {isChatOpen && <AIChat />}
    </div>
  );
}