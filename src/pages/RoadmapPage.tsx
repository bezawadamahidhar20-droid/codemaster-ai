import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  Zap,
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  PlayCircle,
  RefreshCcw,
  Lock,
  Sparkles,
  Compass,
  Route,
  Brain,
  Trophy,
  CircleDot,
  Flame,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';

type RoadmapNode = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  targetProblems: number;
  totalMatchingProblems: number;
  done: number;
  status: 'completed' | 'in_progress' | 'pending' | 'locked';
  locked: boolean;
  topics: string[];
  problemKeyword: string;
  matchMode: 'topic' | 'company' | 'difficulty';
};

type SolvedRow = {
  problem_id: string;
  solved_at: string;
};

type ResourceItem = {
  title: string;
  type: string;
  accent: string;
  description: string;
  content?: string;
  fileUrl?: string;
};

const roadmaps = [
  {
    id: 'dsa',
    title: 'DSA Fundamentals',
    pathTitle: 'DSA Fundamentals Path',
    description: 'Master Data Structures & Algorithms from scratch to advanced',
    icon: '🧮',
    color: 'from-[#101014] via-[#8b5cf6] to-[#d6a84f]',
    level: 'Beginner → Advanced',
  },
  {
    id: 'faang',
    title: 'FAANG Preparation',
    pathTitle: 'FAANG Preparation Path',
    description: 'Curated problems asked at Google, Amazon, Meta, Apple, Netflix',
    icon: '🚀',
    color: 'from-[#8b5cf6] via-[#ec4899] to-[#d6a84f]',
    level: 'Intermediate',
  },
  {
    id: 'dynamic',
    title: 'Dynamic Programming',
    pathTitle: 'Dynamic Programming Path',
    description: 'From memoization to tabulation — master every DP pattern',
    icon: '⚡',
    color: 'from-[#d6a84f] via-[#f97316] to-[#101014]',
    level: 'Intermediate',
  },
  {
    id: 'graphs',
    title: 'Graph Algorithms',
    pathTitle: 'Graph Algorithms Path',
    description: 'DFS, BFS, Dijkstra, Union Find, and more',
    icon: '🕸️',
    color: 'from-[#16a34a] via-[#8b5cf6] to-[#101014]',
    level: 'Advanced',
  },
];

const resourceLibrary: ResourceItem[] = [
  {
    title: 'DSA Cheat Sheet',
    type: 'MD',
    accent: 'text-red-700',
    fileUrl: '/resources/complete-dsa-study-sheet.md',
    description: 'Complete DSA study sheet stored in public/resources.',
  },
  {
    title: 'Big O Reference',
    type: 'TXT',
    accent: 'text-[#8b5cf6]',
    description: 'Time and space complexity reference for interview revision.',
    content:
      'Big O Reference\n\nO(1) Constant time\nO(log n) Binary search\nO(n) Linear scan\nO(n log n) Merge sort / heap sort\nO(n²) Nested loops\nO(2^n) Subsets recursion\nO(n!) Permutations\n\nCommon Operations:\nArray access: O(1)\nHashMap lookup: O(1) average\nBinary search: O(log n)\nSorting: O(n log n)\nBFS/DFS: O(V + E)',
  },
  {
    title: 'Interview Tips',
    type: 'TXT',
    accent: 'text-green-700',
    description: 'Practical interview checklist for coding rounds.',
    content:
      'Interview Tips\n\n1. Clarify the problem before coding.\n2. Explain brute force first.\n3. Improve step by step.\n4. Mention time and space complexity.\n5. Dry run your code with examples.\n6. Check edge cases.\n7. Keep variable names clean.\n8. Speak while coding.\n9. Do not panic if stuck.\n10. Ask hints professionally if needed.',
  },
  {
    title: 'Pattern Library',
    type: 'TXT',
    accent: 'text-[#8b5cf6]',
    description: 'Common problem-solving patterns used in interviews.',
    content:
      'Pattern Library\n\n1. Two Pointers\n2. Sliding Window\n3. Prefix Sum\n4. HashMap Frequency\n5. Binary Search\n6. Monotonic Stack\n7. BFS / DFS\n8. Backtracking\n9. Dynamic Programming\n10. Union Find\n11. Heap / Priority Queue\n12. Greedy\n13. Intervals\n14. Trie',
  },
];

const roadmapTemplates: Record<
  string,
  Omit<RoadmapNode, 'done' | 'status' | 'locked' | 'totalMatchingProblems'>[]
> = {
  dsa: [
    {
      id: 'dsa-1',
      title: 'Arrays & Hashing',
      emoji: '📊',
      color: '#8b5cf6',
      targetProblems: 15,
      topics: ['Two Sum', 'Contains Duplicate', 'Valid Anagram'],
      problemKeyword: 'Array',
      matchMode: 'topic',
    },
    {
      id: 'dsa-2',
      title: 'Two Pointers',
      emoji: '👆',
      color: '#d6a84f',
      targetProblems: 10,
      topics: ['Valid Palindrome', '3Sum', 'Container With Water'],
      problemKeyword: 'Two Pointers',
      matchMode: 'topic',
    },
    {
      id: 'dsa-3',
      title: 'Sliding Window',
      emoji: '🪟',
      color: '#16a34a',
      targetProblems: 12,
      topics: ['Longest Substring', 'Minimum Window'],
      problemKeyword: 'Sliding Window',
      matchMode: 'topic',
    },
    {
      id: 'dsa-4',
      title: 'Stack & Queue',
      emoji: '📚',
      color: '#d6a84f',
      targetProblems: 10,
      topics: ['Valid Parentheses', 'Min Stack'],
      problemKeyword: 'Stack',
      matchMode: 'topic',
    },
    {
      id: 'dsa-5',
      title: 'Binary Search',
      emoji: '🔍',
      color: '#ec4899',
      targetProblems: 14,
      topics: ['Binary Search', 'Search Matrix'],
      problemKeyword: 'Binary Search',
      matchMode: 'topic',
    },
    {
      id: 'dsa-6',
      title: 'Linked Lists',
      emoji: '⛓️',
      color: '#0891b2',
      targetProblems: 12,
      topics: ['Reverse List', 'Merge Lists'],
      problemKeyword: 'Linked List',
      matchMode: 'topic',
    },
    {
      id: 'dsa-7',
      title: 'Trees',
      emoji: '🌳',
      color: '#16a34a',
      targetProblems: 18,
      topics: ['Binary Tree', 'DFS', 'BFS'],
      problemKeyword: 'Tree',
      matchMode: 'topic',
    },
  ],
  faang: [
    {
      id: 'faang-1',
      title: 'Amazon Favorites',
      emoji: '📦',
      color: '#d6a84f',
      targetProblems: 25,
      topics: ['Arrays', 'Hashing', 'Intervals'],
      problemKeyword: 'Amazon',
      matchMode: 'company',
    },
    {
      id: 'faang-2',
      title: 'Google Patterns',
      emoji: '🔎',
      color: '#8b5cf6',
      targetProblems: 30,
      topics: ['Graphs', 'DP', 'Search'],
      problemKeyword: 'Google',
      matchMode: 'company',
    },
    {
      id: 'faang-3',
      title: 'Meta Interview Set',
      emoji: '📘',
      color: '#6366f1',
      targetProblems: 28,
      topics: ['Trees', 'Strings'],
      problemKeyword: 'Meta',
      matchMode: 'company',
    },
    {
      id: 'faang-4',
      title: 'Microsoft Prep',
      emoji: '🪟',
      color: '#16a34a',
      targetProblems: 22,
      topics: ['Linked List', 'Backtracking'],
      problemKeyword: 'Microsoft',
      matchMode: 'company',
    },
    {
      id: 'faang-5',
      title: 'Hard Interview Pack',
      emoji: '🔥',
      color: '#dc2626',
      targetProblems: 45,
      topics: ['Hard DP', 'Advanced Graphs'],
      problemKeyword: 'Hard',
      matchMode: 'difficulty',
    },
  ],
  dynamic: [
    {
      id: 'dp-1',
      title: '1D Dynamic Programming',
      emoji: '1️⃣',
      color: '#d6a84f',
      targetProblems: 14,
      topics: ['Climbing Stairs', 'House Robber'],
      problemKeyword: 'Dynamic Programming',
      matchMode: 'topic',
    },
    {
      id: 'dp-2',
      title: '2D Dynamic Programming',
      emoji: '2️⃣',
      color: '#f97316',
      targetProblems: 18,
      topics: ['Grid DP', 'Unique Paths'],
      problemKeyword: 'Dynamic Programming',
      matchMode: 'topic',
    },
    {
      id: 'dp-3',
      title: 'Subsequence DP',
      emoji: '🧬',
      color: '#8b5cf6',
      targetProblems: 16,
      topics: ['LCS', 'LIS'],
      problemKeyword: 'Dynamic Programming',
      matchMode: 'topic',
    },
    {
      id: 'dp-4',
      title: 'Knapsack Patterns',
      emoji: '🎒',
      color: '#0891b2',
      targetProblems: 12,
      topics: ['0/1 Knapsack'],
      problemKeyword: 'Dynamic Programming',
      matchMode: 'topic',
    },
    {
      id: 'dp-5',
      title: 'Advanced DP',
      emoji: '🧠',
      color: '#ec4899',
      targetProblems: 20,
      topics: ['Bitmask DP', 'Tree DP'],
      problemKeyword: 'Dynamic Programming',
      matchMode: 'topic',
    },
  ],
  graphs: [
    {
      id: 'graph-1',
      title: 'BFS & DFS',
      emoji: '🧭',
      color: '#16a34a',
      targetProblems: 16,
      topics: ['BFS', 'DFS', 'Islands'],
      problemKeyword: 'Graph',
      matchMode: 'topic',
    },
    {
      id: 'graph-2',
      title: 'Topological Sort',
      emoji: '📌',
      color: '#8b5cf6',
      targetProblems: 10,
      topics: ['Course Schedule'],
      problemKeyword: 'Graph',
      matchMode: 'topic',
    },
    {
      id: 'graph-3',
      title: 'Shortest Path',
      emoji: '🛣️',
      color: '#f97316',
      targetProblems: 12,
      topics: ['Dijkstra'],
      problemKeyword: 'Graph',
      matchMode: 'topic',
    },
    {
      id: 'graph-4',
      title: 'Union Find',
      emoji: '🔗',
      color: '#8b5cf6',
      targetProblems: 10,
      topics: ['Connected Components'],
      problemKeyword: 'Union Find',
      matchMode: 'topic',
    },
    {
      id: 'graph-5',
      title: 'Advanced Graphs',
      emoji: '🕸️',
      color: '#dc2626',
      targetProblems: 12,
      topics: ['MST', 'Tarjan'],
      problemKeyword: 'Graph',
      matchMode: 'topic',
    },
  ],
};

function matchesProblem(problem: any, keyword: string, matchMode: RoadmapNode['matchMode']) {
  const lowerKeyword = keyword.toLowerCase();

  if (matchMode === 'topic') {
    return problem.topics?.some((topic: string) =>
      topic.toLowerCase().includes(lowerKeyword)
    );
  }

  if (matchMode === 'company') {
    return problem.companies?.some((company: string) =>
      company.toLowerCase().includes(lowerKeyword)
    );
  }

  if (matchMode === 'difficulty') {
    return problem.difficulty?.toLowerCase() === lowerKeyword;
  }

  return false;
}

function statusStyle(status: RoadmapNode['status']) {
  if (status === 'completed') {
    return {
      label: 'Completed',
      icon: CheckCircle2,
      text: 'text-green-700',
      bg: 'bg-green-500/12 border-green-500/25',
    };
  }

  if (status === 'in_progress') {
    return {
      label: 'In Progress',
      icon: Zap,
      text: 'text-[#8a6200]',
      bg: 'bg-[#d6a84f]/15 border-[#d6a84f]/30',
    };
  }

  if (status === 'locked') {
    return {
      label: 'Locked',
      icon: Lock,
      text: 'text-[#706a61]',
      bg: 'bg-white/35 border-black/10',
    };
  }

  return {
    label: 'Not Started',
    icon: CircleDot,
    text: 'text-[#706a61]',
    bg: 'bg-white/45 border-black/10',
  };
}

export default function RoadmapPage() {
  const { setCurrentPage, setSelectedProblem, problems } = useStore();

  const [selectedRoadmap, setSelectedRoadmap] = useState('dsa');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [solvedRows, setSolvedRows] = useState<SolvedRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSolvedProblems();

    const handleFocus = () => loadSolvedProblems();
    window.addEventListener('focus', handleFocus);

    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  async function loadSolvedProblems() {
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setSolvedRows([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('solved_problems')
      .select('problem_id, solved_at')
      .eq('user_id', currentUser.id);

    if (error) {
      console.error('Roadmap solved problems error:', error.message);
      setSolvedRows([]);
      setLoading(false);
      return;
    }

    setSolvedRows(data || []);
    setLoading(false);
  }

  const solvedProblemIds = useMemo(
    () => new Set(solvedRows.map((row) => String(row.problem_id))),
    [solvedRows]
  );

  const getMatchingProblems = (keyword: string, matchMode: RoadmapNode['matchMode']) => {
    return problems.filter((problem) => matchesProblem(problem, keyword, matchMode));
  };

  const getSolvedCountForNode = (
    keyword: string,
    matchMode: RoadmapNode['matchMode'],
    maxTarget: number
  ) => {
    const solvedCount = getMatchingProblems(keyword, matchMode).filter((problem) =>
      solvedProblemIds.has(String(problem.id))
    ).length;

    return Math.min(solvedCount, maxTarget);
  };

  const buildPath = (roadmapId: string): RoadmapNode[] => {
    const template = roadmapTemplates[roadmapId] || roadmapTemplates.dsa;

    return template.map((node, index) => {
      const totalMatchingProblems = getMatchingProblems(node.problemKeyword, node.matchMode).length;

      const targetProblems = Math.max(
        1,
        Math.min(node.targetProblems, Math.max(totalMatchingProblems, node.targetProblems))
      );

      const done = getSolvedCountForNode(
        node.problemKeyword,
        node.matchMode,
        targetProblems
      );

      const previousNode = index > 0 ? template[index - 1] : null;

      const previousMatching = previousNode
        ? getMatchingProblems(previousNode.problemKeyword, previousNode.matchMode).length
        : 0;

      const previousTarget = previousNode
        ? Math.max(
            1,
            Math.min(previousNode.targetProblems, Math.max(previousMatching, previousNode.targetProblems))
          )
        : 1;

      const previousDone = previousNode
        ? getSolvedCountForNode(
            previousNode.problemKeyword,
            previousNode.matchMode,
            previousTarget
          )
        : previousTarget;

      const previousPercent = previousNode ? previousDone / previousTarget : 1;
      const locked = index > 0 && previousPercent < 0.4;

      let status: RoadmapNode['status'] = 'pending';

      if (locked) status = 'locked';
      else if (done >= targetProblems) status = 'completed';
      else if (done > 0) status = 'in_progress';

      return {
        ...node,
        targetProblems,
        totalMatchingProblems,
        done,
        locked,
        status,
      };
    });
  };

  const currentRoadmap =
    roadmaps.find((rm) => rm.id === selectedRoadmap) || roadmaps[0];

  const currentPath = useMemo(
    () => buildPath(selectedRoadmap),
    [selectedRoadmap, solvedProblemIds, problems]
  );

  const progressSummary = useMemo(() => {
    const totalProblems = currentPath.reduce(
      (sum, node) => sum + node.targetProblems,
      0
    );

    const doneProblems = currentPath.reduce(
      (sum, node) => sum + node.done,
      0
    );

    return {
      completed: currentPath.filter((node) => node.status === 'completed').length,
      inProgress: currentPath.filter((node) => node.status === 'in_progress').length,
      locked: currentPath.filter((node) => node.locked).length,
      notStarted: currentPath.filter((node) => node.status === 'pending').length,
      percent: totalProblems ? Math.round((doneProblems / totalProblems) * 100) : 0,
      doneProblems,
      totalProblems,
    };
  }, [currentPath]);

  const roadmapCardStats = (roadmapId: string) => {
    const path = buildPath(roadmapId);
    const total = path.reduce((sum, node) => sum + node.targetProblems, 0);
    const done = path.reduce((sum, node) => sum + node.done, 0);

    return {
      total,
      done,
      topics: path.length,
    };
  };

  const openProblem = (node: RoadmapNode) => {
    const unsolvedProblem = getMatchingProblems(node.problemKeyword, node.matchMode).find(
      (problem) => !solvedProblemIds.has(String(problem.id))
    );

    const solvedReviewProblem = getMatchingProblems(node.problemKeyword, node.matchMode)[0];

    const problem = unsolvedProblem || solvedReviewProblem || problems[0];

    if (problem) {
      setSelectedProblem(problem);
      setCurrentPage('editor');
    }
  };

  const downloadResource = (resource: ResourceItem) => {
    if (resource.fileUrl) {
      const link = document.createElement('a');
      link.href = resource.fileUrl;
      link.download = resource.fileUrl.split('/').pop() || 'resource.md';
      link.click();
      return;
    }

    const blob = new Blob([resource.content || ''], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${resource.title.toLowerCase().replaceAll(' ', '-')}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const openResource = (resource: ResourceItem) => {
    if (resource.fileUrl) {
      window.open(resource.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const blob = new Blob([resource.content || ''], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');

    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const recommendedNodes = currentPath
    .filter((node) => !node.locked && node.status !== 'completed')
    .slice(0, 3);

  return (
    <div className="min-h-screen mahi-paper mahi-paper-texture pt-28 pb-12 text-[#101014]">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="absolute pointer-events-none -top-20 right-0 w-[320px] h-[320px] rounded-full bg-white/70 blur-xl" />
        <div className="absolute pointer-events-none top-80 -left-20 w-[280px] h-[280px] rounded-full bg-[#d6a84f]/10 blur-xl" />
        <div className="absolute pointer-events-none bottom-24 right-1/4 w-[260px] h-[260px] rounded-full bg-[#8b5cf6]/7 blur-xl" />

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-8 flex items-end justify-between gap-5 flex-wrap"
        >
          <div>
            <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-black mb-5">
              <Compass className="w-4 h-4 text-[#8b5cf6]" />
              Mahi Learning Roadmaps
              <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
            </div>

            <h1 className="mahi-serif text-6xl sm:text-7xl md:text-8xl leading-[0.88] tracking-[-0.065em] text-[#101014]">
              Follow a
              <br className="hidden sm:block" /> smart path.
            </h1>

            <p className="text-[#706a61] mt-5 text-base sm:text-lg max-w-2xl leading-relaxed">
              Structured learning paths connected to your real solved problems, progress,
              downloadable cheat sheets, and smart next-step recommendations.
            </p>
          </div>

          <button
            onClick={loadSolvedProblems}
            disabled={loading}
            className="mahi-outline-button flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
          >
            <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing' : 'Refresh Progress'}
          </button>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {roadmaps.map((rm, i) => {
            const stats = roadmapCardStats(rm.id);
            const percent = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
            const isActive = selectedRoadmap === rm.id;

            return (
              <motion.div
                key={rm.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.006, 0.08) }}
                onClick={() => {
                  setSelectedRoadmap(rm.id);
                  setSelectedNode(null);
                }}
                className={`mahi-card-light mahi-card-hover p-5 cursor-pointer relative overflow-hidden ${
                  isActive ? 'ring-2 ring-[#8b5cf6]/25' : ''
                }`}
                whileHover={{ y: -2 }}
              >
                <div className="absolute -right-10 -top-10 w-20 h-20 rounded-full bg-white/50 blur-xl" />

                <div className="relative flex items-start justify-between mb-4">
                  <div className="text-4xl">{rm.icon}</div>

                  {isActive && (
                    <div className="rounded-full bg-[#8b5cf6]/12 border border-[#8b5cf6]/25 text-[#8b5cf6] px-2.5 py-1 text-[10px] font-black">
                      ACTIVE
                    </div>
                  )}
                </div>

                <h3 className="relative font-black text-[#101014] text-base mb-1">
                  {rm.title}
                </h3>

                <p className="relative text-xs text-[#706a61] mb-4 leading-relaxed">
                  {rm.description}
                </p>

                <div className="relative mb-3">
                  <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
                    <span className="text-[#706a61]">Progress</span>
                    <span className="text-[#101014] font-black">
                      {stats.done}/{stats.total}
                    </span>
                  </div>

                  <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className={`h-2 rounded-full bg-gradient-to-r ${rm.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.45 }}
                    />
                  </div>
                </div>

                <div className="relative flex items-center justify-between text-xs font-bold">
                  <span className="text-[#706a61]">{stats.topics} topics</span>
                  <span className="text-[#8b5cf6]">{rm.level}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid xl:grid-cols-[1fr_360px] gap-6">
          <main className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
                <div>
                  <h2 className="text-xl font-black text-[#101014] flex items-center gap-2">
                    <Route className="w-5 h-5 text-[#8b5cf6]" />
                    {currentRoadmap.pathTitle}
                  </h2>

                  <p className="text-xs text-[#706a61] mt-1 font-bold">
                    Unlock nodes by completing at least 40% of the previous topic.
                  </p>
                </div>

                <span className={`text-xs px-4 py-2 rounded-full bg-gradient-to-r ${currentRoadmap.color} text-white font-black shadow-lg shadow-black/10`}>
                  {currentRoadmap.level}
                </span>
              </div>

              <div className="relative">
                {currentPath.map((node, i) => {
                  const progressPercent = Math.round((node.done / node.targetProblems) * 100);
                  const style = statusStyle(node.status);
                  const StatusIcon = style.icon;

                  return (
                    <div key={node.id} className="relative">
                      {i < currentPath.length - 1 && (
                        <div
                          className={`absolute left-[30px] top-[68px] w-0.5 h-10 z-0 rounded-full ${
                            node.status === 'completed'
                              ? 'bg-gradient-to-b from-green-600 to-green-600/30'
                              : node.status === 'in_progress'
                                ? 'bg-gradient-to-b from-[#d6a84f] to-black/10'
                                : 'bg-black/10'
                          }`}
                        />
                      )}

                      <motion.div
                        className={`relative z-10 flex items-start gap-4 mb-3 p-4 rounded-3xl cursor-pointer transition-all border ${
                          selectedNode === node.id
                            ? 'bg-white/70 border-[#8b5cf6]/30'
                            : 'bg-white/40 border-black/10 hover:bg-white/65'
                        } ${node.locked ? 'opacity-60 cursor-not-allowed' : ''}`}
                        onClick={() =>
                          !node.locked &&
                          setSelectedNode(selectedNode === node.id ? null : node.id)
                        }
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(i * 0.006, 0.08) }}
                        whileHover={!node.locked ? { y: -2 } : undefined}
                      >
                        <div
                          className={`w-14 h-14 rounded-3xl flex items-center justify-center text-xl shrink-0 border-2 ${
                            node.status === 'completed'
                              ? 'border-green-500 bg-green-500/14'
                              : node.status === 'in_progress'
                                ? 'border-[#d6a84f] bg-[#d6a84f]/14'
                                : node.locked
                                  ? 'border-black/10 bg-white/35'
                                  : 'border-black/10 bg-white/55'
                          }`}
                        >
                          {node.locked ? (
                            <Lock className="w-5 h-5 text-[#706a61]" />
                          ) : (
                            <span>{node.emoji}</span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3
                              className={`font-black text-sm ${
                                node.locked ? 'text-[#706a61]' : 'text-[#101014]'
                              }`}
                            >
                              {node.title}
                            </h3>

                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-black ${style.bg} ${style.text}`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              {style.label}
                            </span>

                            {node.totalMatchingProblems === 0 && (
                              <span className="text-[11px] text-[#8a6200] bg-[#d6a84f]/14 border border-[#d6a84f]/25 rounded-full px-2.5 py-1 font-black">
                                Add matching problems
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex-1 bg-black/10 rounded-full h-2 overflow-hidden">
                              <motion.div
                                className="h-2 rounded-full"
                                style={{ backgroundColor: node.color }}
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 0.45 }}
                              />
                            </div>

                            <span className="text-xs text-[#706a61] font-black shrink-0">
                              {node.done}/{node.targetProblems}
                            </span>
                          </div>

                          <p className="text-[11px] text-[#706a61] font-bold">
                            {node.totalMatchingProblems} matching problems in your database
                          </p>

                          {node.locked && (
                            <p className="text-xs text-[#706a61] mt-1 font-bold">
                              Complete at least 40% of the previous topic to unlock.
                            </p>
                          )}
                        </div>

                        {!node.locked && (
                          <ChevronRight
                            className={`w-4 h-4 text-[#706a61] shrink-0 transition-transform ${
                              selectedNode === node.id ? 'rotate-90' : ''
                            }`}
                          />
                        )}
                      </motion.div>

                      <AnimatePresence>
                        {selectedNode === node.id && !node.locked && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="ml-16 mb-3 overflow-hidden"
                          >
                            <div className="rounded-3xl p-4 border border-black/10 bg-white/45">
                              <div className="flex flex-wrap gap-2 mb-4">
                                {node.topics.map((topic) => (
                                  <button
                                    key={topic}
                                    onClick={() => openProblem(node)}
                                    className="text-xs bg-white/55 border border-black/10 text-[#706a61] px-3 py-1.5 rounded-full hover:text-[#8b5cf6] hover:border-[#8b5cf6]/30 transition-all font-bold"
                                  >
                                    {topic}
                                  </button>
                                ))}
                              </div>

                              <button
                                onClick={() => openProblem(node)}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-[#101014] hover:bg-[#8b5cf6] text-[#f4f1ea] rounded-2xl text-sm font-black transition-all shadow-lg shadow-black/10"
                              >
                                {node.status === 'completed'
                                  ? 'Review'
                                  : node.status === 'in_progress'
                                    ? 'Continue'
                                    : 'Start'}
                                <ArrowRight className="w-4 h-4 text-[#d6a84f]" />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </main>

          <aside className="space-y-5">
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className="mahi-card-light p-6"
            >
              <h3 className="font-black text-[#101014] mb-5 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#d6a84f]" />
                Your Progress
              </h3>

              <div className="space-y-3">
                {[
                  { label: 'Completed', count: progressSummary.completed, icon: '✅' },
                  { label: 'In Progress', count: progressSummary.inProgress, icon: '🔄' },
                  { label: 'Not Started', count: progressSummary.notStarted, icon: '⬜' },
                  { label: 'Locked', count: progressSummary.locked, icon: '🔒' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-2xl bg-white/45 border border-black/10 p-3"
                  >
                    <span className="text-lg">{item.icon}</span>

                    <div className="flex-1 flex justify-between text-sm">
                      <span className="text-[#706a61] font-bold">{item.label}</span>
                      <span className="font-black text-[#101014]">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-5 border-t border-black/10">
                <div className="flex items-center justify-between text-xs text-[#706a61] mb-2 font-bold">
                  <span>Overall Completion</span>
                  <span className="text-[#101014] font-black">
                    {progressSummary.doneProblems}/{progressSummary.totalProblems}
                  </span>
                </div>

                <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-[#101014] via-[#8b5cf6] to-[#d6a84f] h-2.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressSummary.percent}%` }}
                    transition={{ duration: 0.45 }}
                  />
                </div>

                <div className="text-right text-xs text-[#706a61] mt-2 font-black">
                  {progressSummary.percent}% Complete
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 }}
              className="mahi-card-light p-6 border border-[#8b5cf6]/20"
            >
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-[#8b5cf6]" />
                <h3 className="font-black text-[#101014]">AI Recommendation</h3>
              </div>

              <p className="text-sm text-[#3b3530] mb-4 leading-relaxed">
                Start with the first unlocked incomplete node. Nodes unlock when
                previous topics reach at least 40% progress.
              </p>

              <div className="space-y-2">
                {recommendedNodes.length === 0 ? (
                  <div className="rounded-2xl bg-green-500/10 border border-green-500/20 p-3 text-sm text-green-700 font-bold">
                    Great work. This path looks complete.
                  </div>
                ) : (
                  recommendedNodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className="w-full flex items-center gap-2 rounded-2xl bg-white/45 border border-black/10 p-3 text-xs text-[#706a61] hover:text-[#8b5cf6] hover:bg-white/75 transition-all text-left font-black"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#8b5cf6]" />
                      {node.title}
                    </button>
                  ))
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-[#8b5cf6]" />
                <h3 className="font-black text-[#101014]">Professional Resources</h3>
              </div>

              <div className="space-y-3">
                {resourceLibrary.map((resource) => (
                  <div
                    key={resource.title}
                    className="rounded-3xl border border-black/10 bg-white/45 p-3 hover:bg-white/70 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white/65 border border-black/10 flex items-center justify-center shrink-0">
                        <FileText className={`w-5 h-5 ${resource.accent}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className="text-sm font-black text-[#101014]">
                            {resource.title}
                          </h4>

                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full bg-white/55 border border-black/10 ${resource.accent}`}
                          >
                            {resource.type}
                          </span>
                        </div>

                        <p className="text-xs text-[#706a61] leading-relaxed font-bold">
                          {resource.description}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <button
                        onClick={() => openResource(resource)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl border border-black/10 bg-white/55 px-3 py-2 text-xs font-black text-[#706a61] hover:text-[#101014] hover:bg-white/85 transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open
                      </button>

                      <button
                        onClick={() => downloadResource(resource)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#101014] hover:bg-[#8b5cf6] px-3 py-2 text-xs font-black text-[#f4f1ea] transition-all"
                      >
                        <Download className="w-3.5 h-3.5 text-[#d6a84f]" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage('problems')}
                className="mt-4 w-full flex items-center justify-center gap-2 rounded-2xl border border-[#8b5cf6]/25 bg-[#8b5cf6]/10 px-4 py-3 text-sm font-black text-[#8b5cf6] hover:bg-[#8b5cf6]/15 transition-all"
              >
                <PlayCircle className="w-4 h-4" />
                Practice problems now
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.06 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-[#d6a84f]/15 border border-[#d6a84f]/25 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-[#8a6200]" />
                </div>

                <div>
                  <h3 className="font-black text-[#101014]">Mahi Tip</h3>
                  <p className="text-xs text-[#706a61] font-bold">Better learning flow</p>
                </div>
              </div>

              <p className="text-sm text-[#3b3530] leading-relaxed">
                Finish one roadmap node before jumping to another. It builds pattern memory
                faster than randomly solving problems.
              </p>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}