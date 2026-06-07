import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  CheckCircle2,
  Clock,
  TrendingUp,
  ChevronRight,
  Lock,
  BarChart2,
  Tag,
  Building2,
  SlidersHorizontal,
  X,
  Brain,
  Flame,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  Zap,
  Bookmark,
  PlayCircle,
  Compass,
  Rocket,
  Medal,
  Leaf,
  Shield,
  Circle,
  ArrowRight,
  Star,
  Layers3,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Problem, Difficulty } from '../types';
import { supabase } from '../lib/supabase';

const TOPICS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math', 'Greedy',
  'Sorting', 'Binary Search', 'Depth-First Search', 'Breadth-First Search',
  'Tree', 'Graph', 'Linked List', 'Stack', 'Queue', 'Heap', 'Sliding Window',
  'Two Pointers', 'Backtracking', 'Recursion', 'Trie', 'Union Find', 'Bit Manipulation',
];

const COMPANIES = [
  'Google', 'Amazon', 'Microsoft', 'Apple', 'Meta', 'Netflix', 'Uber',
  'Adobe', 'Bloomberg', 'LinkedIn', 'Twitter', 'Airbnb', 'Stripe', 'Lyft',
];

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

type ProblemWithRealStatus = Problem & {
  status: 'solved' | 'attempted' | 'unsolved';
};

function difficultyStyle(difficulty: Difficulty) {
  if (difficulty === 'Easy') {
    return {
      label: 'Easy',
      icon: Leaf,
      pill: 'bg-green-500/12 text-green-700 border-green-500/25',
      soft: 'bg-green-500/10',
      text: 'text-green-700',
    };
  }

  if (difficulty === 'Medium') {
    return {
      label: 'Medium',
      icon: Zap,
      pill: 'bg-[#d6a84f]/18 text-[#8a6200] border-[#d6a84f]/35',
      soft: 'bg-[#d6a84f]/15',
      text: 'text-[#8a6200]',
    };
  }

  return {
    label: 'Hard',
    icon: Flame,
    pill: 'bg-red-500/12 text-red-700 border-red-500/25',
    soft: 'bg-red-500/10',
    text: 'text-red-700',
  };
}

function statusMeta(status: ProblemWithRealStatus['status']) {
  if (status === 'solved') {
    return {
      label: 'Solved',
      icon: CheckCircle2,
      color: 'text-green-700',
      bg: 'bg-green-500/12 border-green-500/25',
    };
  }

  if (status === 'attempted') {
    return {
      label: 'Attempted',
      icon: Clock,
      color: 'text-[#8a6200]',
      bg: 'bg-[#d6a84f]/15 border-[#d6a84f]/30',
    };
  }

  return {
    label: 'Unsolved',
    icon: Circle,
    color: 'text-[#706a61]',
    bg: 'bg-white/45 border-black/10',
  };
}

export default function ProblemsPage() {
  const { problems, setSelectedProblem, setCurrentPage } = useStore();

  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty[]>([]);
  const [topicFilter, setTopicFilter] = useState<string[]>([]);
  const [companyFilter, setCompanyFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<'id' | 'difficulty' | 'acceptance' | 'frequency'>('id');
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'compact'>('compact');

  const ITEMS_PER_PAGE = 16;

  async function loadSolvedProblems() {
    setLoadingProgress(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setSolvedIds([]);
      setLoadingProgress(false);
      return;
    }

    const { data, error } = await supabase
      .from('solved_problems')
      .select('problem_id')
      .eq('user_id', userData.user.id);

    if (error) {
      console.error('Solved problems load error:', error);
      setSolvedIds([]);
      setLoadingProgress(false);
      return;
    }

    setSolvedIds((data || []).map((row) => String(row.problem_id)));
    setLoadingProgress(false);
  }

  useEffect(() => {
    loadSolvedProblems();
  }, []);

  const problemsWithRealStatus: ProblemWithRealStatus[] = useMemo(() => {
    return problems.map((problem) => ({
      ...problem,
      status: solvedIds.includes(String(problem.id)) ? 'solved' : 'unsolved',
    }));
  }, [problems, solvedIds]);

  const filtered = useMemo(() => {
    let result = [...problemsWithRealStatus];

    if (localSearch) {
      const q = localSearch.toLowerCase();

      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.topics?.some((t) => t.toLowerCase().includes(q)) ||
        p.companies?.some((c) => c.toLowerCase().includes(q)) ||
        String(p.id).includes(q)
      );
    }

    if (difficultyFilter.length > 0) {
      result = result.filter((p) => difficultyFilter.includes(p.difficulty));
    }

    if (topicFilter.length > 0) {
      result = result.filter((p) => p.topics?.some((t) => topicFilter.includes(t)));
    }

    if (companyFilter.length > 0) {
      result = result.filter((p) => p.companies?.some((c) => companyFilter.includes(c)));
    }

    if (statusFilter !== 'all') {
      result = result.filter((p) => p.status === statusFilter);
    }

    result.sort((a, b) => {
      if (sortBy === 'difficulty') {
        const order = { Easy: 0, Medium: 1, Hard: 2 };
        return order[a.difficulty] - order[b.difficulty];
      }

      if (sortBy === 'acceptance') return b.acceptance - a.acceptance;
      if (sortBy === 'frequency') return b.frequency - a.frequency;

      return Number(a.id) - Number(b.id);
    });

    return result;
  }, [
    problemsWithRealStatus,
    localSearch,
    difficultyFilter,
    topicFilter,
    companyFilter,
    statusFilter,
    sortBy,
  ]);

  const paginated = filtered.slice(0, page * ITEMS_PER_PAGE);
  const hasMore = paginated.length < filtered.length;

  const totalProblems = problemsWithRealStatus.length;

  const easyTotal = problemsWithRealStatus.filter((p) => p.difficulty === 'Easy').length;
  const mediumTotal = problemsWithRealStatus.filter((p) => p.difficulty === 'Medium').length;
  const hardTotal = problemsWithRealStatus.filter((p) => p.difficulty === 'Hard').length;

  const solvedCount = problemsWithRealStatus.filter((p) => p.status === 'solved').length;
  const easySolved = problemsWithRealStatus.filter((p) => p.difficulty === 'Easy' && p.status === 'solved').length;
  const mediumSolved = problemsWithRealStatus.filter((p) => p.difficulty === 'Medium' && p.status === 'solved').length;
  const hardSolved = problemsWithRealStatus.filter((p) => p.difficulty === 'Hard' && p.status === 'solved').length;

  const completion = totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

  const hotProblems = problemsWithRealStatus
    .filter((problem) => problem.frequency > 80)
    .slice(0, 4);

  const recommendedProblem =
    problemsWithRealStatus.find((problem) => problem.status !== 'solved') ||
    problemsWithRealStatus[0];

  const dailyProblem = problemsWithRealStatus[14] || problemsWithRealStatus[0];

  const progressCards = [
    {
      label: 'Total Solved',
      value: solvedCount,
      total: totalProblems,
      icon: Trophy,
      color: '#101014',
    },
    {
      label: 'Easy',
      value: easySolved,
      total: easyTotal,
      icon: Leaf,
      color: '#16a34a',
    },
    {
      label: 'Medium',
      value: mediumSolved,
      total: mediumTotal,
      icon: Zap,
      color: '#d6a84f',
    },
    {
      label: 'Hard',
      value: hardSolved,
      total: hardTotal,
      icon: Flame,
      color: '#dc2626',
    },
  ];

  const activeFiltersCount =
    difficultyFilter.length +
    topicFilter.length +
    companyFilter.length +
    (statusFilter !== 'all' ? 1 : 0);

  const handleProblemClick = (problem: ProblemWithRealStatus) => {
    setSelectedProblem(problem as Problem);
    setCurrentPage('editor');
  };

  const toggleFilter = <T,>(arr: T[], setArr: (a: T[]) => void, val: T) => {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
    setPage(1);
  };

  const clearAllFilters = () => {
    setDifficultyFilter([]);
    setTopicFilter([]);
    setCompanyFilter([]);
    setStatusFilter('all');
    setLocalSearch('');
    setPage(1);
  };

  return (
    <div className="min-h-screen mahi-paper mahi-paper-texture pt-28 pb-14 text-[#101014]">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="absolute pointer-events-none -top-16 right-0 w-[320px] h-[320px] rounded-full bg-white/70 blur-xl" />
        <div className="absolute pointer-events-none top-72 -left-16 w-[260px] h-[260px] rounded-full bg-[#d6a84f]/10 blur-xl" />
        <div className="absolute pointer-events-none bottom-40 right-1/3 w-[240px] h-[240px] rounded-full bg-[#8b5cf6]/7 blur-xl" />

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5"
        >
          <div>
            <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-black mb-5">
              <Compass className="w-4 h-4 text-[#8b5cf6]" />
              Mahi Problem Atlas
              <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
            </div>

            <h1 className="mahi-serif text-6xl sm:text-7xl md:text-8xl leading-[0.88] tracking-[-0.065em] text-[#101014]">
              Choose your
              <br className="hidden sm:block" /> next problem.
            </h1>

            <p className="text-[#706a61] mt-5 text-base sm:text-lg max-w-2xl leading-relaxed">
              Practice {totalProblems}+ curated coding problems with AI hints, progress tracking,
              daily focus, and a cleaner learning flow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setViewMode(viewMode === 'cards' ? 'compact' : 'cards')}
              className="mahi-outline-button px-5 py-3 flex items-center justify-center gap-2 text-sm"
            >
              <Layers3 className="w-4 h-4" />
              {viewMode === 'cards' ? 'Compact View' : 'Card View'}
            </button>

            <button
              onClick={loadSolvedProblems}
              disabled={loadingProgress}
              className="mahi-button-light px-5 py-3 flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            >
              <RefreshCcw className={`w-4 h-4 ${loadingProgress ? 'animate-spin' : ''}`} />
              Refresh Progress
            </button>
          </div>
        </motion.div>

        <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
          <main className="min-w-0">
            {dailyProblem && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => handleProblemClick(dailyProblem)}
                className="relative mb-6 mahi-card-light mahi-card-hover p-5 sm:p-6 cursor-pointer overflow-hidden"
              >
                <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-[#d6a84f]/16 blur-xl" />
                <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-[#d6a84f] via-[#8b5cf6] to-[#16a34a]" />

                <div className="relative flex items-center justify-between flex-wrap gap-4 pl-2">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-[24px] bg-white/75 border border-black/10 text-[#101014] flex items-center justify-center shadow-sm">
                      <Flame className="w-7 h-7 text-[#d6a84f]" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-[#8b5cf6] uppercase tracking-[0.22em]">
                          Daily Challenge
                        </span>
                        <span className="rounded-full bg-white/60 border border-black/10 px-2 py-0.5 text-[10px] font-black text-[#101014]">
                          +150 XP
                        </span>
                      </div>

                      <div className="text-xl font-black text-[#101014]">
                        {dailyProblem.title}
                      </div>

                      <div className="text-sm text-[#706a61]">
                        Today’s focus problem. Solve it to build your Mahi streak.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-xs font-black rounded-full border ${
                        difficultyStyle(dailyProblem.difficulty).pill
                      }`}
                    >
                      {dailyProblem.difficulty}
                    </span>

                    <div className="hidden sm:flex items-center gap-1 text-xs text-[#101014] font-black bg-white/55 border border-black/10 rounded-full px-3 py-1">
                      <Brain className="w-3.5 h-3.5 text-[#8b5cf6]" />
                      AI hint ready
                    </div>

                    <ChevronRight className="w-5 h-5 text-[#706a61]" />
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {progressCards.map((card, i) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.006, 0.08) }}
                  whileHover={{ y: -2 }}
                  className="mahi-card-light p-4 sm:p-5 overflow-hidden relative"
                >
                  <div className="absolute -right-8 -top-8 w-20 h-20 rounded-full bg-white/50 blur-xl" />

                  <div className="relative flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white/65 border border-black/10">
                      <card.icon className="w-5 h-5" style={{ color: card.color }} />
                    </div>

                    <span className="text-sm font-black" style={{ color: card.color }}>
                      {card.value}/{card.total}
                    </span>
                  </div>

                  <div className="relative text-xs text-[#706a61] font-black mb-2">
                    {card.label}
                  </div>

                  <div className="relative w-full bg-black/10 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-2 rounded-full"
                      style={{ backgroundColor: card.color }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${card.total > 0 ? (card.value / card.total) * 100 : 0}%`,
                      }}
                      transition={{ duration: 0.42 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <motion.div whileHover={{ y: -2 }} className="mahi-card-light p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#706a61] font-bold">Attempted</div>
                    <div className="text-3xl font-black text-[#d6a84f] mt-1">0</div>
                  </div>
                  <Target className="w-8 h-8 text-[#d6a84f]" />
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="mahi-card-light p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#706a61] font-bold">Unsolved</div>
                    <div className="text-3xl font-black text-[#101014] mt-1">
                      {Math.max(totalProblems - solvedCount, 0)}
                    </div>
                  </div>
                  <Rocket className="w-8 h-8 text-[#101014]" />
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="mahi-card-light p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#706a61] font-bold">Completion</div>
                    <div className="text-3xl font-black text-[#8b5cf6] mt-1">
                      {completion}%
                    </div>
                  </div>
                  <Medal className="w-8 h-8 text-[#8b5cf6]" />
                </div>
              </motion.div>
            </div>

            <div className="mahi-card-light p-4 mb-5 z-20">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#706a61]" />

                  <input
                    type="text"
                    placeholder="Search problem, topic, company, or number..."
                    value={localSearch}
                    onChange={(e) => {
                      setLocalSearch(e.target.value);
                      setPage(1);
                    }}
                    className="w-full pl-11 pr-10 py-3.5 bg-white/55 border border-black/10 rounded-2xl text-[#101014] placeholder-[#706a61] text-sm font-bold outline-none focus:border-[#8b5cf6]/40 focus:bg-white/75 transition-all"
                  />

                  {localSearch && (
                    <button
                      onClick={() => setLocalSearch('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#706a61] hover:text-[#101014]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                  {DIFFICULTIES.map((d) => {
                    const meta = difficultyStyle(d);
                    const Icon = meta.icon;

                    return (
                      <button
                        key={d}
                        onClick={() => toggleFilter(difficultyFilter, setDifficultyFilter, d)}
                        className={`px-4 py-3 text-xs font-black rounded-2xl border transition-all shrink-0 flex items-center gap-2 ${
                          difficultyFilter.includes(d)
                            ? meta.pill
                            : 'text-[#706a61] border-black/10 hover:border-black/20 bg-white/40 hover:bg-white/70'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {d}
                      </button>
                    );
                  })}

                  <motion.button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm font-black transition-all shrink-0 ${
                      showFilters || activeFiltersCount > 0
                        ? 'bg-[#101014] border-[#101014] text-[#f4f1ea]'
                        : 'bg-white/40 border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/70'
                    }`}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    Filters

                    {activeFiltersCount > 0 && (
                      <span className="w-5 h-5 bg-[#d6a84f] text-[#101014] text-xs rounded-full flex items-center justify-center">
                        {activeFiltersCount}
                      </span>
                    )}
                  </motion.button>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="px-4 py-3 bg-white/40 border border-black/10 rounded-2xl text-[#706a61] text-sm font-black outline-none focus:border-[#8b5cf6]/40 transition-all"
                  >
                    <option value="id">Default</option>
                    <option value="difficulty">Difficulty</option>
                    <option value="acceptance">Acceptance</option>
                    <option value="frequency">Frequency</option>
                  </select>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mb-6 mahi-card-light overflow-hidden"
                >
                  <div className="p-6">
                    <div className="grid lg:grid-cols-3 gap-6">
                      <div>
                        <h4 className="text-xs font-black text-[#101014] uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                          <BarChart2 className="w-4 h-4 text-[#8b5cf6]" />
                          Status
                        </h4>

                        <div className="flex flex-wrap gap-2">
                          {['all', 'solved', 'attempted', 'unsolved'].map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                setStatusFilter(s);
                                setPage(1);
                              }}
                              className={`px-3 py-2 text-xs rounded-xl border capitalize font-black transition-all ${
                                statusFilter === s
                                  ? 'bg-[#101014] border-[#101014] text-[#f4f1ea]'
                                  : 'bg-white/45 border-black/10 text-[#706a61] hover:text-[#101014]'
                              }`}
                            >
                              {s === 'all'
                                ? '🌐 All'
                                : s === 'solved'
                                  ? '✅ Solved'
                                  : s === 'attempted'
                                    ? '🔄 Attempted'
                                    : '⬜ Unsolved'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-black text-[#101014] uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                          <Tag className="w-4 h-4 text-[#8b5cf6]" />
                          Topics
                        </h4>

                        <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                          {TOPICS.map((topic) => (
                            <button
                              key={topic}
                              onClick={() => toggleFilter(topicFilter, setTopicFilter, topic)}
                              className={`px-3 py-1.5 text-xs rounded-xl border font-bold transition-all ${
                                topicFilter.includes(topic)
                                  ? 'bg-[#8b5cf6]/15 border-[#8b5cf6]/30 text-[#8b5cf6]'
                                  : 'bg-white/45 border-black/10 text-[#706a61] hover:text-[#101014]'
                              }`}
                            >
                              {topic}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-black text-[#101014] uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-[#d6a84f]" />
                          Companies
                        </h4>

                        <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                          {COMPANIES.map((company) => (
                            <button
                              key={company}
                              onClick={() => toggleFilter(companyFilter, setCompanyFilter, company)}
                              className={`px-3 py-1.5 text-xs rounded-xl border font-bold transition-all ${
                                companyFilter.includes(company)
                                  ? 'bg-[#d6a84f]/20 border-[#d6a84f]/35 text-[#101014]'
                                  : 'bg-white/45 border-black/10 text-[#706a61] hover:text-[#101014]'
                              }`}
                            >
                              {company}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {activeFiltersCount > 0 && (
                      <button
                        onClick={clearAllFilters}
                        className="mt-5 text-xs text-red-600 font-black hover:underline"
                      >
                        Clear all filters ({activeFiltersCount})
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-[#706a61]">
                Showing <span className="text-[#101014] font-black">{paginated.length}</span> of{' '}
                <span className="text-[#101014] font-black">{filtered.length}</span> problems
              </span>

              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-black text-[#8b5cf6] hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            <div
              className={
                viewMode === 'cards'
                  ? 'grid md:grid-cols-2 gap-4'
                  : 'space-y-3'
              }
            >
              {paginated.map((problem, i) => {
                const diff = difficultyStyle(problem.difficulty);
                const DiffIcon = diff.icon;
                const status = statusMeta(problem.status);
                const StatusIcon = status.icon;

                return (
                  <motion.div
                    key={problem.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.004, 0.06) }}
                    whileHover={{ y: -2 }}
                    onClick={() => handleProblemClick(problem)}
                    className={`group relative mahi-card-light mahi-card-hover cursor-pointer overflow-hidden ${
                      viewMode === 'cards' ? 'p-5' : 'p-4'
                    }`}
                  >
                    <div className={`absolute inset-y-0 left-0 w-1.5 ${
                      problem.difficulty === 'Easy'
                        ? 'bg-green-600'
                        : problem.difficulty === 'Medium'
                          ? 'bg-[#d6a84f]'
                          : 'bg-red-600'
                    }`} />

                    <div className="absolute -right-10 -top-10 w-24 h-24 bg-white/45 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="relative flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 pl-2">
                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                          <div className="w-10 h-10 rounded-2xl bg-white/75 border border-black/10 text-[#101014] flex items-center justify-center text-xs font-black shadow-sm">
                            #{problem.id}
                          </div>

                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-black ${diff.pill}`}>
                            <DiffIcon className="w-3.5 h-3.5" />
                            {problem.difficulty}
                          </span>

                          {problem.frequency > 80 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#d6a84f]/20 text-[#8a6200] border border-[#d6a84f]/30 text-xs font-black">
                              <TrendingUp className="w-3.5 h-3.5" />
                              Hot
                            </span>
                          )}

                          {problem.isPremium && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/50 border border-black/10 text-xs font-black text-[#706a61]">
                              <Lock className="w-3 h-3" />
                              Premium
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-black text-[#101014] group-hover:text-[#8b5cf6] transition-colors truncate">
                          {problem.title}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {problem.topics?.slice(0, viewMode === 'cards' ? 3 : 2).map((topic) => (
                            <span
                              key={topic}
                              className="text-xs text-[#706a61] bg-white/55 px-2.5 py-1 rounded-full border border-black/10 font-bold"
                            >
                              {topic}
                            </span>
                          ))}

                          {problem.topics && problem.topics.length > (viewMode === 'cards' ? 3 : 2) && (
                            <span className="text-xs text-[#706a61] bg-white/35 px-2.5 py-1 rounded-full border border-black/10 font-bold">
                              +{problem.topics.length - (viewMode === 'cards' ? 3 : 2)}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                          <div className="flex-1 bg-black/10 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-2 rounded-full bg-gradient-to-r from-[#101014] via-[#8b5cf6] to-[#d6a84f]"
                              style={{ width: `${problem.acceptance}%` }}
                            />
                          </div>

                          <span className="text-xs font-black text-[#706a61]">
                            {problem.acceptance.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="w-10 h-10 rounded-2xl bg-white/60 border border-black/10 flex items-center justify-center text-[#706a61] hover:text-[#101014] hover:bg-white/85 transition-all shadow-sm"
                          title="Bookmark"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>

                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-black ${status.bg} ${status.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{status.label}</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative mt-5 pt-4 border-t border-black/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-[#706a61] font-bold">
                        <Brain className="w-4 h-4 text-[#8b5cf6]" />
                        AI hint available
                      </div>

                      <button
                        className="inline-flex items-center gap-2 rounded-2xl bg-white/75 border border-black/10 text-[#101014] px-4 py-2 text-xs font-black shadow-sm hover:bg-[#101014] hover:text-[#f4f1ea] group-hover:translate-x-1 transition-all"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProblemClick(problem);
                        }}
                      >
                        Solve
                        <PlayCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="mahi-card-light py-20 text-center mt-5">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-[#101014] font-black mb-2">
                  No problems found
                </h3>
                <p className="text-[#706a61] text-sm">
                  Try adjusting your filters or search query.
                </p>

                <button
                  onClick={clearAllFilters}
                  className="mt-5 mahi-button-light px-5 py-3 text-sm"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {hasMore && (
              <div className="flex justify-center mt-8">
                <motion.button
                  onClick={() => setPage((p) => p + 1)}
                  className="mahi-outline-button flex items-center gap-2 px-8 py-3 text-sm"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Load More Problems
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            )}
          </main>

          <aside className="hidden xl:block space-y-5">
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className="mahi-card-light p-6 overflow-hidden relative"
            >
              <div className="absolute -right-10 -top-10 w-28 h-28 bg-white/55 rounded-full blur-xl" />

              <div className="relative">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-white/75 border border-black/10 text-[#101014] flex items-center justify-center shadow-sm">
                    <Target className="w-6 h-6 text-[#d6a84f]" />
                  </div>

                  <div>
                    <h3 className="font-black text-[#101014]">Today’s Focus</h3>
                    <p className="text-xs text-[#706a61]">Stay consistent with one problem.</p>
                  </div>
                </div>

                <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                  <div className="text-xs font-black text-[#8b5cf6] uppercase tracking-[0.18em]">
                    Recommended
                  </div>

                  <div className="font-black text-[#101014] mt-2">
                    {recommendedProblem?.title || 'No problem'}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {recommendedProblem?.topics?.slice(0, 2).map((topic) => (
                      <span
                        key={topic}
                        className="text-xs bg-white/60 border border-black/10 text-[#706a61] px-2 py-1 rounded-full font-bold"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  {recommendedProblem && (
                    <button
                      onClick={() => handleProblemClick(recommendedProblem)}
                      className="mt-4 w-full bg-white/75 border border-black/10 text-[#101014] hover:bg-[#101014] hover:text-[#f4f1ea] rounded-2xl py-3 flex items-center justify-center gap-2 text-sm font-black shadow-sm transition-all"
                    >
                      Start solving
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-black text-[#101014]">Mahi Score</h3>
                  <p className="text-xs text-[#706a61]">Your practice momentum</p>
                </div>

                <div className="w-12 h-12 rounded-2xl bg-[#8b5cf6]/12 text-[#8b5cf6] flex items-center justify-center border border-[#8b5cf6]/15">
                  <Star className="w-6 h-6" />
                </div>
              </div>

              <div className="relative w-36 h-36 mx-auto">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="rgba(16,16,20,0.10)"
                    strokeWidth="12"
                  />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="301"
                    initial={{ strokeDashoffset: 301 }}
                    animate={{ strokeDashoffset: 301 - (completion / 100) * 301 }}
                    transition={{ duration: 0.45 }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-[#101014]">{completion}%</span>
                  <span className="text-xs font-bold text-[#706a61]">complete</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-white/45 border border-black/10 p-3">
                  <div className="text-[10px] text-[#706a61] font-bold">Solved</div>
                  <div className="font-black text-[#101014]">{solvedCount}</div>
                </div>

                <div className="rounded-2xl bg-white/45 border border-black/10 p-3">
                  <div className="text-[10px] text-[#706a61] font-bold">Remaining</div>
                  <div className="font-black text-[#101014]">
                    {Math.max(totalProblems - solvedCount, 0)}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#d6a84f]/20 text-[#8a6200] flex items-center justify-center border border-[#d6a84f]/20">
                  <TrendingUp className="w-5 h-5" />
                </div>

                <div>
                  <h3 className="font-black text-[#101014]">Hot Problems</h3>
                  <p className="text-xs text-[#706a61]">High-frequency practice</p>
                </div>
              </div>

              <div className="space-y-2">
                {hotProblems.length === 0 ? (
                  <p className="text-sm text-[#706a61]">No hot problems found.</p>
                ) : (
                  hotProblems.map((problem) => (
                    <button
                      key={problem.id}
                      onClick={() => handleProblemClick(problem)}
                      className="w-full flex items-center justify-between gap-3 rounded-2xl bg-white/45 border border-black/10 p-3 hover:bg-white/75 transition-all text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[#101014] truncate">
                          {problem.title}
                        </div>
                        <div className="text-xs text-[#706a61]">
                          {problem.difficulty} • {problem.acceptance.toFixed(1)}%
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-[#706a61] shrink-0" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.06 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-white/75 border border-black/10 text-[#101014] flex items-center justify-center shadow-sm">
                  <Shield className="w-5 h-5 text-[#d6a84f]" />
                </div>

                <div>
                  <h3 className="font-black text-[#101014]">Smart Tip</h3>
                  <p className="text-xs text-[#706a61]">Better practice habit</p>
                </div>
              </div>

              <p className="text-sm text-[#3b3530] leading-relaxed">
                Do not jump to the solution first. Try for 15 minutes, then ask Mahi AI
                for one hint. That builds real problem-solving strength.
              </p>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}