import { memo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  X,
  Minimize2,
  Maximize2,
  Loader2,
  Copy,
  Check,
  Sparkles,
  Trash2,
  Bug,
  Lightbulb,
  Code2,
  MessageCircle,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useStore } from '../store/useStore';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

type BackendHealth = {
  status?: string;
  provider?: string;
  model?: string;
  codeRunner?: string;
};

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const quickActions = [
  {
    label: 'Explain',
    icon: Sparkles,
    prompt: 'Explain this problem in simple steps. Use short sections and bullets.',
  },
  {
    label: 'Hint',
    icon: Lightbulb,
    prompt: 'Give me one helpful hint only. Do not reveal the full solution.',
  },
  {
    label: 'Debug',
    icon: Bug,
    prompt: 'Debug my current code. Point out the exact issue and show the corrected part.',
  },
  {
    label: 'Complexity',
    icon: Code2,
    prompt: 'Explain the time and space complexity of the best approach.',
  },
];

function getStarterCodeForLanguage(starterCode: any, language: string) {
  if (!starterCode) return '';
  if (typeof starterCode === 'string') return starterCode;

  return (
    starterCode[language] ||
    starterCode.python ||
    starterCode.javascript ||
    starterCode.cpp ||
    starterCode.java ||
    ''
  );
}

function shortProblemDescription(description?: string) {
  if (!description) return '';
  if (description.length <= 1800) return description;

  const cutAt = description.lastIndexOf(' ', 1800);
  const safeEnd = cutAt > 1200 ? cutAt : 1800;
  return `${description.slice(0, safeEnd).trim()}...`;
}

function InlineFormattedText({
  text,
  isUser = false,
}: {
  text: string;
  isUser?: boolean;
}) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={index}
              className={`rounded px-1.5 py-0.5 text-[12px] border ${
                isUser
                  ? 'bg-white/10 text-[#f4f1ea] border-white/15'
                  : 'bg-[#fff7e8] text-[#101014] border-black/10'
              }`}
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong
              key={index}
              className={`font-black ${isUser ? 'text-white' : 'text-[#101014]'}`}
            >
              {part.slice(2, -2)}
            </strong>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

const CodeBlock = memo(function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-2xl border border-black/10 bg-white/90 shadow-sm">
      <div className="flex items-center justify-between border-b border-black/10 bg-[#f7f3ea] px-3 py-2">
        <span className="text-[11px] uppercase tracking-wide text-[#8b5cf6] font-black">
          {language || 'code'}
        </span>

        <button
          type="button"
          onClick={copyCode}
          className="flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2 py-1 text-[11px] font-black text-[#706a61] hover:text-[#101014] transition-colors"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <pre className="max-h-72 overflow-auto bg-[#fffaf1] p-3 text-xs leading-relaxed text-[#101014]">
        <code className="font-mono whitespace-pre-wrap break-words">{code}</code>
      </pre>
    </div>
  );
});

const MessageContent = memo(function MessageContent({
  content,
  isUser = false,
}: {
  content: string;
  isUser?: boolean;
}) {
  if (!content) {
    return <span className="opacity-50">Thinking...</span>;
  }

  const blocks = content.split(/```/g);

  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        const isCodeBlock = index % 2 === 1;

        if (isCodeBlock) {
          const firstLineBreak = block.indexOf('\n');
          const language =
            firstLineBreak > -1 ? block.slice(0, firstLineBreak).trim() : '';
          const code =
            firstLineBreak > -1 ? block.slice(firstLineBreak + 1) : block;

          return (
            <CodeBlock
              key={index}
              language={language || 'code'}
              code={code.trim()}
            />
          );
        }

        const lines = block.split('\n').filter((line) => line.trim() !== '');

        return (
          <div key={index} className="space-y-1.5">
            {lines.map((line, lineIndex) => {
              const trimmed = line.trim();

              if (/^#{1,4}\s/.test(trimmed)) {
                return (
                  <div
                    key={lineIndex}
                    className={`mt-2 font-black ${
                      isUser ? 'text-white' : 'text-[#101014]'
                    }`}
                  >
                    {trimmed.replace(/^#{1,4}\s/, '')}
                  </div>
                );
              }

              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div
                    key={lineIndex}
                    className="flex gap-2 text-sm leading-relaxed"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d6a84f]" />
                    <span>
                      <InlineFormattedText
                        text={trimmed.replace(/^[-*]\s+/, '')}
                        isUser={isUser}
                      />
                    </span>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const number = trimmed.match(/^(\d+)\./)?.[1] || '';

                return (
                  <div
                    key={lineIndex}
                    className="flex gap-2 text-sm leading-relaxed"
                  >
                    <span
                      className={`shrink-0 font-black ${
                        isUser ? 'text-[#d6a84f]' : 'text-[#8b5cf6]'
                      }`}
                    >
                      {number}.
                    </span>
                    <span>
                      <InlineFormattedText
                        text={trimmed.replace(/^\d+\.\s+/, '')}
                        isUser={isUser}
                      />
                    </span>
                  </div>
                );
              }

              return (
                <p key={lineIndex} className="text-sm leading-relaxed">
                  <InlineFormattedText text={trimmed} isUser={isUser} />
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
});

export default function AIChat() {
  const { setIsChatOpen, selectedProblem, language, code } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hey! I'm **Mahi AI**.\n\nI can help with:\n- hints\n- debugging\n- complexity\n- step-by-step explanations\n- optimized solutions",
      timestamp: new Date().toISOString(),
    },
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [health, setHealth] = useState<BackendHealth | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentStreamRef = useRef<string>('');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    checkBackendHealth();
  }, []);

  useEffect(() => {
    if (!isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isMinimized]);

  const checkBackendHealth = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      const data = await response.json();

      setHealth(data);
      setIsConnected(true);
    } catch {
      setIsConnected(false);
      setHealth(null);
    }
  };

  const buildEnhancedPrompt = (content: string) => {
    const currentCode = code?.trim();
    const starterCode = getStarterCodeForLanguage(
      selectedProblem?.starterCode,
      language
    );

    return `
USER QUESTION:
${content.trim()}

RESPONSE STYLE:
- Be responsive like ChatGPT.
- Do not write one huge paragraph.
- Use short headings, bullets, and code blocks.
- Keep the answer focused and practical.
- If giving code, give clean working ${language} code.
- If debugging, show exact issue and fixed code.
- If hint is requested, give only a hint.

CURRENT PROBLEM CONTEXT:
Title: ${selectedProblem?.title || 'No problem opened'}
Difficulty: ${selectedProblem?.difficulty || 'Unknown'}
Topics: ${selectedProblem?.topics?.join(', ') || 'Unknown'}

Description:
${shortProblemDescription(selectedProblem?.description)}

Examples:
${JSON.stringify(selectedProblem?.examples || [], null, 2)}

Starter Code:
${starterCode || 'No starter code available'}

Current User Code:
${currentCode || 'No current code provided'}
`;
  };

  const sendMessage = async (content: string) => {
    if (!content.trim() || isTyping) return;

    const cleanContent = content.trim();

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: cleanContent,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    currentStreamRef.current = '';

    let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;

    try {
      const response = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: buildEnhancedPrompt(cleanContent),
          conversationId,
          problemTitle: selectedProblem?.title,
          problemDescription: selectedProblem?.description,
          examples: selectedProblem?.examples,
          starterCode: getStarterCodeForLanguage(
            selectedProblem?.starterCode,
            language
          ),
          language,
        }),
      });

      if (!response.ok) {
        throw new Error('Backend error');
      }

      reader = response.body?.getReader() || null;
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response stream found.');
      }

      const assistantId = (Date.now() + 1).toString();

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
        },
      ]);

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;

          try {
            const data = JSON.parse(line.slice(6));

            if (data.content) {
              currentStreamRef.current += data.content;

              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, content: currentStreamRef.current }
                    : msg
                )
              );
            }

            if (data.conversationId) {
              setConversationId(data.conversationId);
            }

            if (data.done) {
              setIsTyping(false);
            }
          } catch {
            // Ignore malformed stream chunks.
          }
        }
      }

      setIsConnected(true);
    } catch (error) {
      console.error('Chat error:', error);
      setIsConnected(false);

      if (reader) {
        try {
          await reader.cancel();
        } catch {
          // Stream may already be closed.
        }
      }

      const fallbackMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content:
          `I can't connect to the backend right now.\n\nCheck these:\n- backend is running with \`node server.js\`\n- backend URL is \`${BACKEND_URL}\`\n- your API key is inside \`backend/.env\``,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          'New Mahi AI chat started.\n\nAsk me about the current problem, your code, or an approach.',
        timestamp: new Date().toISOString(),
      },
    ]);

    setConversationId(null);
  };

  const providerLabel = health?.provider
    ? `${health.provider}${health.model ? ` • ${health.model}` : ''}`
    : 'Backend';

  return (
    <motion.div
      initial={{ opacity: 0, x: 420 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 420 }}
      transition={{ type: 'spring', damping: 24, stiffness: 220 }}
      className="fixed bottom-2 right-2 z-50 flex flex-col sm:bottom-4 sm:right-4"
      style={{
        width: 'min(440px, calc(100vw - 16px))',
        height: isMinimized ? 'auto' : 'min(680px, calc(100vh - 24px))',
      }}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-black/10 bg-[#f4f1ea]/95 text-[#101014] shadow-2xl shadow-black/20 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-black/10 bg-white/35 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#101014] text-[#f4f1ea] shadow-lg shadow-black/20 border border-white/10">
              <span className="mahi-serif text-2xl leading-none">M</span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 font-black text-[#101014]">
                <span>Mahi AI</span>
                {isConnected ? (
                  <Wifi className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-red-600" />
                )}
              </div>

              <div className="truncate text-xs text-[#706a61] font-bold">
                {isConnected ? providerLabel : 'Offline'}
                {selectedProblem ? ` • ${selectedProblem.title}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={clearChat}
              className="rounded-xl p-1.5 text-[#706a61] transition-all hover:bg-black/5 hover:text-[#101014]"
              title="New chat"
            >
              <Trash2 className="h-4 w-4" />
            </button>

            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="rounded-xl p-1.5 text-[#706a61] transition-all hover:bg-black/5 hover:text-[#101014]"
              title={isMinimized ? 'Maximize' : 'Minimize'}
            >
              {isMinimized ? (
                <Maximize2 className="h-4 w-4" />
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
            </button>

            <button
              onClick={() => setIsChatOpen(false)}
              className="rounded-xl p-1.5 text-[#706a61] transition-all hover:bg-red-500/10 hover:text-red-600"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {!isMinimized && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-0 flex-1 flex-col"
            >
              {selectedProblem && (
                <div className="border-b border-black/10 bg-white/25 px-4 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-black text-[#101014]">
                        Current: {selectedProblem.title}
                      </div>
                      <div className="text-[11px] text-[#706a61] font-bold">
                        {selectedProblem.difficulty} • {language}
                      </div>
                    </div>

                    <span className="rounded-full border border-black/10 bg-white/45 px-2 py-1 text-[10px] font-black text-[#101014]">
                      Context on
                    </span>
                  </div>
                </div>
              )}

              <div className="flex-1 space-y-4 overflow-y-auto bg-[#efe8dd]/70 p-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                        msg.role === 'user'
                          ? 'rounded-br-sm bg-[#101014] text-[#f4f1ea]'
                          : 'rounded-bl-sm border border-black/10 bg-[#f4f1ea]/90 text-[#3b3530]'
                      }`}
                    >
                      <MessageContent
                        content={msg.content}
                        isUser={msg.role === 'user'}
                      />
                    </div>
                  </div>
                ))}

                {isTyping && messages[messages.length - 1]?.content === '' && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-sm border border-black/10 bg-[#f4f1ea]/90 px-4 py-3">
                      <div className="flex gap-1.5">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="h-1.5 w-1.5 rounded-full bg-[#8b5cf6]"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.15,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="border-t border-black/10 bg-[#f4f1ea] px-3 py-2">
                <div className="flex gap-1.5 overflow-x-auto pb-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => sendMessage(action.prompt)}
                      disabled={isTyping}
                      className="flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 bg-white/45 px-3 py-1.5 text-xs font-bold text-[#3b3530] transition-all hover:bg-white/75 hover:text-[#101014] disabled:opacity-50"
                    >
                      <action.icon className="h-3.5 w-3.5" />
                      {action.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white/55 px-3 py-2 transition-all focus-within:border-[#d6a84f]">
                  <MessageCircle className="h-4 w-4 text-[#706a61]" />

                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      selectedProblem
                        ? `Ask about ${selectedProblem.title}...`
                        : 'Ask Mahi AI anything...'
                    }
                    disabled={isTyping}
                    className="flex-1 bg-transparent text-sm text-[#101014] placeholder-[#706a61] outline-none disabled:opacity-50"
                  />

                  <button
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim() || isTyping}
                    className="rounded-xl bg-[#101014] p-2 text-[#f4f1ea] transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
                  >
                    {isTyping ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="mt-1.5 text-center text-[10px] text-[#706a61] font-bold">
                  Mahi AI uses current problem context, bullets, and clean code blocks.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}