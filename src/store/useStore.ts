import { create } from "zustand";
import { Problem, Language, Message, User, Submission } from "../types";
import { allProblems } from "../data/problems";

interface AppState {
  currentPage: string;
  setCurrentPage: (page: string) => void;

  problems: Problem[];
  selectedProblem: Problem | null;
  setSelectedProblem: (problem: Problem | null) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;
  difficultyFilter: string[];
  setDifficultyFilter: (filters: string[]) => void;
  topicFilter: string[];
  setTopicFilter: (filters: string[]) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;

  language: Language;
  setLanguage: (lang: Language) => void;
  code: string;
  setCode: (code: string) => void;
  output: string;
  setOutput: (output: string) => void;
  isRunning: boolean;
  setIsRunning: (running: boolean) => void;

  messages: Message[];
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;

  user: User | null;
  setUser: (user: User | null) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authMode: "login" | "signup";
  setAuthMode: (mode: "login" | "signup") => void;

  submissions: Submission[];
  addSubmission: (submission: Submission) => void;
  setSubmissions: (submissions: Submission[]) => void;

  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const defaultUserFields = {
  level: 1,
  xp: 0,
  streak: 0,
  joinedAt: new Date().toISOString(),
  solved: 0,
  attempted: 0,
  rank: 0,
  badges: [],
};

export const useStore = create<AppState>((set) => ({
  currentPage: "home",
  setCurrentPage: (page) => set({ currentPage: page }),

  problems: allProblems,
  selectedProblem: null,
  setSelectedProblem: (problem) => set({ selectedProblem: problem }),

  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  difficultyFilter: [],
  setDifficultyFilter: (filters) => set({ difficultyFilter: filters }),

  topicFilter: [],
  setTopicFilter: (filters) => set({ topicFilter: filters }),

  statusFilter: "all",
  setStatusFilter: (status) => set({ statusFilter: status }),

  language: "python",
  setLanguage: (lang) => set({ language: lang }),

  code: "",
  setCode: (code) => set({ code }),

  output: "",
  setOutput: (output) => set({ output }),

  isRunning: false,
  setIsRunning: (running) => set({ isRunning: running }),

  messages: [
    {
      id: "1",
      role: "assistant",
      content:
        "👋 Hi! I'm **CodeMaster AI**, your intelligent coding assistant. I can help you:\n\n• 🧠 Understand problem concepts\n• 💡 Generate step-by-step hints\n• 🔍 Analyze code complexity\n• 🐛 Debug your code\n• ✨ Optimize your solution\n\nWhat would you like to work on today?",
      timestamp: new Date().toISOString(),
    },
  ],
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  clearMessages: () => set({ messages: [] }),

  isChatOpen: false,
  setIsChatOpen: (open) => set({ isChatOpen: open }),

  user: null,
  setUser: (user) =>
    set({
      user: user ? { ...defaultUserFields, ...user } : null,
    }),

  isAuthModalOpen: false,
  setIsAuthModalOpen: (open) => set({ isAuthModalOpen: open }),

  authMode: "login",
  setAuthMode: (mode) => set({ authMode: mode }),

  // IMPORTANT: removed fake hardcoded submissions
  submissions: [],
  addSubmission: (submission) =>
    set((state) => ({
      submissions: [submission, ...state.submissions],
    })),
  setSubmissions: (submissions) => set({ submissions }),

  isSidebarOpen: true,
  setIsSidebarOpen: (open) => set({ isSidebarOpen: open }),

  activeTab: "description",
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
