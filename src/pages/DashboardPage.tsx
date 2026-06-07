import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Zap,
  Trophy,
  TrendingUp,
  Star,
  ArrowUp,
  CheckCircle2,
  Clock,
  RefreshCcw,
  Code2,
  Award,
  Sparkles,
  Target,
  Brain,
  Activity,
  CalendarDays,
  BarChart3,
  Crown,
  CircleDot,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';
import { allProblems } from '../data/problems';

type SolvedRow = {
  id: string;
  user_id: string;
  problem_id: string;
  difficulty?: string | null;
  solved_at: string;
};

type SubmissionRow = {
  id: string;
  user_id: string;
  problem_id: string;
  language: string;
  status: string;
  runtime_ms: number | null;
  memory_kb: number | null;
  created_at: string;
};

type ActivityRow = {
  id: string;
  user_id: string;
  activity_type: string;
  problem_id: string | null;
  message: string | null;
  created_at: string;
};

type ProfileRow = {
  id: string;
  username: string | null;
  full_name?: string | null;
};

const TOPIC_COLORS = [
  '#101014',
  '#8b5cf6',
  '#16a34a',
  '#d6a84f',
  '#ec4899',
  '#0891b2',
  '#f97316',
  '#dc2626',
];

const LANGUAGE_COLORS = [
  '#101014',
  '#8b5cf6',
  '#d6a84f',
  '#16a34a',
  '#ec4899',
  '#0891b2',
];

function getProblemById(problemId: string) {
  return allProblems.find((p: any) => String(p.id) === String(problemId));
}

function formatTimeAgo(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
}

function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getLast7DaysWeeklyData(solvedRows: SolvedRow[]) {
  const today = new Date();

  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    const key = getDateKey(date);
    const day = date.toLocaleDateString('en-US', { weekday: 'short' });

    const solved = solvedRows.filter(
      (row) => row.solved_at?.slice(0, 10) === key
    ).length;

    return { date: key, day, solved, xp: solved * 10 };
  });
}

function getLast84DaysHeatmap(solvedRows: SolvedRow[]) {
  const today = new Date();

  return Array.from({ length: 84 }).map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (83 - index));

    const key = getDateKey(date);

    const count = solvedRows.filter(
      (row) => row.solved_at?.slice(0, 10) === key
    ).length;

    return { date: key, count };
  });
}

function calculateStreak(solvedRows: SolvedRow[]) {
  const solvedDates = new Set(
    solvedRows.map((row) => row.solved_at?.slice(0, 10)).filter(Boolean)
  );

  let streak = 0;
  const date = new Date();

  while (true) {
    const key = getDateKey(date);

    if (solvedDates.has(key)) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function calculateTopicMastery(solvedRows: SolvedRow[]) {
  const topicTotals: Record<string, number> = {};
  const topicSolved: Record<string, number> = {};
  const solvedSet = new Set(solvedRows.map((row) => String(row.problem_id)));

  allProblems.forEach((problem: any) => {
    problem.topics?.forEach((topic: string) => {
      topicTotals[topic] = (topicTotals[topic] || 0) + 1;
    });
  });

  allProblems.forEach((problem: any) => {
    if (!solvedSet.has(String(problem.id))) return;

    problem.topics?.forEach((topic: string) => {
      topicSolved[topic] = (topicSolved[topic] || 0) + 1;
    });
  });

  return Object.keys(topicTotals)
    .map((topic, index) => ({
      topic,
      solved: topicSolved[topic] || 0,
      total: topicTotals[topic],
      level: Math.round(((topicSolved[topic] || 0) / topicTotals[topic]) * 100),
      color: TOPIC_COLORS[index % TOPIC_COLORS.length],
    }))
    .sort((a, b) => b.level - a.level || b.solved - a.solved)
    .slice(0, 6);
}

function calculateDifficultyStats(solvedRows: SolvedRow[]) {
  let easy = 0;
  let medium = 0;
  let hard = 0;

  solvedRows.forEach((row) => {
    const difficulty = row.difficulty || getProblemById(row.problem_id)?.difficulty;

    if (difficulty === 'Easy') easy++;
    if (difficulty === 'Medium') medium++;
    if (difficulty === 'Hard') hard++;
  });

  return { easy, medium, hard };
}

function calculateLanguageStats(submissions: SubmissionRow[]) {
  const counts: Record<string, number> = {};

  submissions.forEach((submission) => {
    const lang = submission.language || 'unknown';
    counts[lang] = (counts[lang] || 0) + 1;
  });

  const total = Math.max(submissions.length, 1);

  return Object.entries(counts)
    .map(([language, count], index) => ({
      language,
      count,
      percent: Math.round((count / total) * 100),
      color: LANGUAGE_COLORS[index % LANGUAGE_COLORS.length],
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function buildRecentActivity(
  activityRows: ActivityRow[],
  solvedRows: SolvedRow[],
  submissions: SubmissionRow[]
) {
  if (activityRows.length > 0) {
    return activityRows.map((activity) => ({
      id: activity.id,
      message: activity.message || 'Completed coding activity',
      createdAt: activity.created_at,
      type: activity.activity_type,
      status: 'accepted',
    }));
  }

  const solvedActivities = solvedRows.slice(0, 5).map((row) => {
    const problem = getProblemById(row.problem_id);

    return {
      id: row.id,
      message: `Solved ${problem?.title || `Problem ${row.problem_id}`}`,
      createdAt: row.solved_at,
      type: 'solved_problem',
      status: 'accepted',
    };
  });

  if (solvedActivities.length > 0) return solvedActivities;

  return submissions.slice(0, 5).map((submission) => {
    const problem = getProblemById(submission.problem_id);

    return {
      id: submission.id,
      message: `${submission.status === 'accepted' ? 'Accepted' : 'Attempted'} ${
        problem?.title || `Problem ${submission.problem_id}`
      }`,
      createdAt: submission.created_at,
      type: 'submission',
      status: submission.status,
    };
  });
}

function buildBadges({
  solvedCount,
  streak,
  difficultyStats,
  topicMastery,
  submissionsCount,
}: {
  solvedCount: number;
  streak: number;
  difficultyStats: { easy: number; medium: number; hard: number };
  topicMastery: ReturnType<typeof calculateTopicMastery>;
  submissionsCount: number;
}) {
  const hasTopicSolved = (matcher: (topic: string) => boolean) =>
    topicMastery.some((topic) => matcher(topic.topic) && topic.solved > 0);

  return [
    {
      name: 'First Blood',
      description: 'Solve your first problem',
      icon: '🏆',
      earned: solvedCount >= 1,
    },
    {
      name: '10 Solved',
      description: 'Solve 10 problems',
      icon: '🔥',
      earned: solvedCount >= 10,
    },
    {
      name: '50 Solved',
      description: 'Solve 50 problems',
      icon: '⚡',
      earned: solvedCount >= 50,
    },
    {
      name: 'Hard Solver',
      description: 'Solve at least one hard problem',
      icon: '💀',
      earned: difficultyStats.hard >= 1,
    },
    {
      name: 'DP Learner',
      description: 'Solve a Dynamic Programming problem',
      icon: '🧠',
      earned: hasTopicSolved((topic) => topic.toLowerCase().includes('dynamic')),
    },
    {
      name: 'Graph Solver',
      description: 'Solve a Graph problem',
      icon: '🕸️',
      earned: hasTopicSolved((topic) => topic.toLowerCase().includes('graph')),
    },
    {
      name: 'Consistent',
      description: 'Maintain a 3 day streak',
      icon: '📅',
      earned: streak >= 3,
    },
    {
      name: 'Practice Mode',
      description: 'Make 10 submissions',
      icon: '💻',
      earned: submissionsCount >= 10,
    },
  ];
}

function heatColor(count: number) {
  if (count === 0) return 'bg-black/[0.08]';
  if (count === 1) return 'bg-[#d6a84f]/55';
  if (count === 2) return 'bg-[#8b5cf6]/55';
  return 'bg-[#101014]';
}

export default function DashboardPage() {
  const { user } = useStore();

  const [loading, setLoading] = useState(true);
  const [solvedRows, setSolvedRows] = useState<SolvedRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [recentActivityRows, setRecentActivityRows] = useState<ActivityRow[]>([]);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  useEffect(() => {
    loadDashboardData();

    const handleFocus = () => loadDashboardData();
    window.addEventListener('focus', handleFocus);

    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  async function loadDashboardData() {
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setSolvedRows([]);
      setSubmissions([]);
      setRecentActivityRows([]);
      setProfile(null);
      setLoading(false);
      return;
    }

    const [solvedResult, submissionsResult, activityResult, profileResult] =
      await Promise.all([
        supabase
          .from('solved_problems')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('solved_at', { ascending: false }),
        supabase
          .from('submissions')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('user_activity')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('profiles')
          .select('id, username, full_name')
          .eq('id', currentUser.id)
          .maybeSingle(),
      ]);

    if (solvedResult.error) {
      console.error('Solved problems error:', solvedResult.error.message);
    }

    if (submissionsResult.error) {
      console.error('Submissions error:', submissionsResult.error.message);
    }

    if (activityResult.error) {
      console.error('Activity error:', activityResult.error.message);
    }

    if (profileResult.error) {
      console.error('Profile error:', profileResult.error.message);
    }

    const solved = solvedResult.data || [];
    const userSubmissions = submissionsResult.data || [];

    setSolvedRows(solved);
    setSubmissions(userSubmissions);
    setRecentActivityRows(activityResult.data || []);
    setProfile(profileResult.data || null);

    const streak = calculateStreak(solved);
    const xp = solved.length * 10;
    const level = Math.max(1, Math.floor(xp / 100) + 1);

    useStore.setState((state: any) => ({
      user: state.user
        ? {
            ...state.user,
            username:
              profileResult.data?.username ||
              profileResult.data?.full_name ||
              state.user.username,
            solved: solved.length,
            attempted: new Set(userSubmissions.map((s) => String(s.problem_id))).size,
            xp,
            level,
            streak,
            rank: 0,
          }
        : state.user,
    }));

    setLoading(false);
  }

  const solvedCount = solvedRows.length;

  const attemptedCount = useMemo(
    () => new Set(submissions.map((submission) => String(submission.problem_id))).size,
    [submissions]
  );

  const difficultyStats = useMemo(
    () => calculateDifficultyStats(solvedRows),
    [solvedRows]
  );

  const weeklyData = useMemo(
    () => getLast7DaysWeeklyData(solvedRows),
    [solvedRows]
  );

  const heatmapData = useMemo(
    () => getLast84DaysHeatmap(solvedRows),
    [solvedRows]
  );

  const topicMastery = useMemo(
    () => calculateTopicMastery(solvedRows),
    [solvedRows]
  );

  const languageStats = useMemo(
    () => calculateLanguageStats(submissions),
    [submissions]
  );

  const recentActivity = useMemo(
    () => buildRecentActivity(recentActivityRows, solvedRows, submissions),
    [recentActivityRows, solvedRows, submissions]
  );

  const maxSolved = Math.max(...weeklyData.map((d) => d.solved), 1);
  const xp = solvedCount * 10;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const streak = calculateStreak(solvedRows);
  const hasData = solvedCount > 0 || submissions.length > 0;
  const weeklySolved = weeklyData.reduce((sum, day) => sum + day.solved, 0);

  const acceptanceRate =
    submissions.length > 0
      ? Math.round(
          (submissions.filter((submission) => submission.status === 'accepted').length /
            submissions.length) *
            100
        )
      : 0;

  const difficultySegments = useMemo(() => {
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const total = Math.max(solvedCount, 1);
    const easyLength = (difficultyStats.easy / total) * circumference;
    const mediumLength = (difficultyStats.medium / total) * circumference;
    const hardLength = (difficultyStats.hard / total) * circumference;

    return {
      circumference,
      easyLength,
      mediumLength,
      hardLength,
      mediumOffset: -easyLength,
      hardOffset: -(easyLength + mediumLength),
    };
  }, [difficultyStats, solvedCount]);

  const badges = useMemo(
    () =>
      buildBadges({
        solvedCount,
        streak,
        difficultyStats,
        topicMastery,
        submissionsCount: submissions.length,
      }),
    [solvedCount, streak, difficultyStats, topicMastery, submissions.length]
  );

  const earnedBadges = badges.filter((badge) => badge.earned);

  const statCards = [
    {
      label: 'Problems Solved',
      value: solvedCount,
      icon: CheckCircle2,
      color: '#16a34a',
      change: solvedCount === 0 ? 'Start solving today' : 'Synced from Supabase',
    },
    {
      label: 'Mahi XP',
      value: xp,
      icon: Zap,
      color: '#d6a84f',
      change: '+10 XP per accepted submit',
    },
    {
      label: 'Current Level',
      value: `Lv.${level}`,
      icon: Star,
      color: '#8b5cf6',
      change: '100 XP per level',
    },
    {
      label: 'Acceptance Rate',
      value: `${acceptanceRate}%`,
      icon: Trophy,
      color: '#101014',
      change: `${submissions.length} submissions`,
    },
  ];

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
              <Sparkles className="w-4 h-4 text-[#8b5cf6]" />
              Mahi Learning Journal
              <CircleDot className="w-3 h-3 text-[#d6a84f]" />
            </div>

            <h1 className="mahi-serif text-6xl sm:text-7xl md:text-8xl leading-[0.88] tracking-[-0.065em] text-[#101014]">
              Your coding
              <br className="hidden sm:block" /> momentum.
            </h1>

            <p className="text-[#706a61] mt-5 text-base sm:text-lg max-w-2xl leading-relaxed">
              See your solved problems, XP, streaks, topic mastery, recent wins, and
              real Supabase activity in one calm dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadDashboardData}
              disabled={loading}
              className="mahi-outline-button flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing' : 'Refresh'}
            </button>

            <div className="mahi-card-light px-4 py-3">
              <div className="text-xs text-[#706a61] font-bold">Profile</div>
              <div className="text-sm font-black text-[#101014]">
                {profile?.username || user?.username || 'Coder'}
              </div>
            </div>
          </div>
        </motion.div>

        {!hasData && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-3xl border border-[#8b5cf6]/20 bg-[#8b5cf6]/10 p-5 text-sm text-[#3b3530]"
          >
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-[#8b5cf6] shrink-0 mt-0.5" />
              <div>
                <div className="font-black text-[#101014] mb-1">
                  Your dashboard is ready.
                </div>
                Run and submit a problem to unlock real analytics, streaks,
                topic mastery, heatmap activity, and badges.
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.006, 0.08) }}
              whileHover={{ y: -2 }}
              className="mahi-card-light p-5 relative overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-20 h-20 rounded-full bg-white/55 blur-xl" />

              <div className="relative flex items-center justify-between mb-4">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}18` }}
                >
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>

                <ArrowUp className="w-4 h-4 text-green-700" />
              </div>

              <div className="relative text-3xl font-black text-[#101014] mb-1">
                {loading ? '...' : stat.value}
              </div>

              <div className="relative text-xs text-[#706a61] font-black">
                {stat.label}
              </div>

              <div className="relative text-xs text-green-700 mt-2 font-bold">
                {stat.change}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid xl:grid-cols-[1fr_360px] gap-6 mb-8">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center justify-between gap-4 mb-7">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Weekly Activity
                  </h2>
                  <p className="text-xs text-[#706a61] mt-1">
                    Last 7 days of accepted solutions
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-white/45 border border-black/10 px-3 py-2 text-xs font-black text-green-700">
                  <TrendingUp className="w-4 h-4" />
                  {hasData ? 'Real tracking' : 'Waiting for data'}
                </div>
              </div>

              <div className="flex items-end gap-3 h-44">
                {weeklyData.map((day, i) => (
                  <div
                    key={`${day.date}-${i}`}
                    className="flex-1 flex flex-col items-center gap-2"
                  >
                    <div
                      className="relative w-full flex flex-col items-center justify-end rounded-2xl bg-white/35 border border-black/10 p-1"
                      style={{ height: '130px' }}
                      title={`${day.date}: ${day.solved} solved`}
                    >
                      <motion.div
                        className="w-full rounded-xl bg-gradient-to-t from-[#101014] via-[#8b5cf6] to-[#d6a84f]"
                        initial={{ height: 0 }}
                        animate={{
                          height: `${(day.solved / maxSolved) * 100}%`,
                        }}
                        transition={{ delay: Math.min(i * 0.03, 0.18), duration: 0.35 }}
                        style={{
                          minHeight: day.solved > 0 ? '10px' : '5px',
                          opacity: day.solved > 0 ? 1 : 0.25,
                        }}
                      />
                    </div>

                    <span className="text-xs text-[#706a61] font-bold">
                      {day.day}
                    </span>

                    <span className="text-[10px] text-[#101014] font-black">
                      {day.solved}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-black/10">
                <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                  <div className="text-xs text-[#706a61] font-bold">
                    Total this week
                  </div>
                  <div className="text-2xl font-black text-[#101014]">
                    {weeklySolved}
                  </div>
                </div>

                <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                  <div className="text-xs text-[#706a61] font-bold">
                    XP Earned
                  </div>
                  <div className="text-2xl font-black text-[#d6a84f]">
                    {weeklySolved * 10}
                  </div>
                </div>

                <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                  <div className="text-xs text-[#706a61] font-bold">
                    Attempted
                  </div>
                  <div className="text-2xl font-black text-[#8b5cf6]">
                    {attemptedCount}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Activity Heatmap
                  </h2>
                  <p className="text-xs text-[#706a61] mt-1">
                    Last 12 weeks of solved activity
                  </p>
                </div>

                <CalendarDays className="w-6 h-6 text-[#8b5cf6]" />
              </div>

              <div className="flex gap-1 overflow-x-auto pb-2">
                {Array.from({ length: 12 }).map((_, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-1">
                    {Array.from({ length: 7 }).map((_, dayIdx) => {
                      const dataIdx = weekIdx * 7 + dayIdx;
                      const count = heatmapData[dataIdx]?.count || 0;

                      return (
                        <div
                          key={dayIdx}
                          className={`w-3.5 h-3.5 rounded-md cursor-pointer border border-black/5 transition-transform hover:scale-125 ${heatColor(count)}`}
                          title={`${heatmapData[dataIdx]?.date}: ${count} problems solved`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 mt-4 text-[11px] text-[#706a61] font-bold">
                <span>Less</span>
                <span className="w-3 h-3 rounded bg-black/[0.08]" />
                <span className="w-3 h-3 rounded bg-[#d6a84f]/55" />
                <span className="w-3 h-3 rounded bg-[#8b5cf6]/55" />
                <span className="w-3 h-3 rounded bg-[#101014]" />
                <span>More</span>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Problems Solved
                  </h2>
                  <p className="text-xs text-[#706a61] mt-1">
                    Difficulty split
                  </p>
                </div>

                <BarChart3 className="w-6 h-6 text-[#8b5cf6]" />
              </div>

              <div className="relative w-40 h-40 mx-auto mb-6">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="rgba(16,16,20,0.10)"
                    strokeWidth="10"
                  />

                  {solvedCount > 0 && (
                    <>
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#16a34a"
                        strokeWidth="10"
                        strokeDasharray={`${difficultySegments.easyLength} ${difficultySegments.circumference}`}
                        strokeDashoffset="0"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#d6a84f"
                        strokeWidth="10"
                        strokeDasharray={`${difficultySegments.mediumLength} ${difficultySegments.circumference}`}
                        strokeDashoffset={difficultySegments.mediumOffset}
                        strokeLinecap="round"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="10"
                        strokeDasharray={`${difficultySegments.hardLength} ${difficultySegments.circumference}`}
                        strokeDashoffset={difficultySegments.hardOffset}
                        strokeLinecap="round"
                      />
                    </>
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-[#101014]">
                    {solvedCount}
                  </span>
                  <span className="text-xs text-[#706a61] font-bold">Total</span>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Easy', count: difficultyStats.easy, color: '#16a34a' },
                  { label: 'Medium', count: difficultyStats.medium, color: '#d6a84f' },
                  { label: 'Hard', count: difficultyStats.hard, color: '#dc2626' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-2xl bg-white/45 border border-black/10 p-3"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-[#706a61] font-bold flex-1">
                      {item.label}
                    </span>
                    <span className="text-sm font-black text-[#101014]">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 }}
              className="mahi-card-light p-6"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center">
                  <Flame className="w-6 h-6 text-[#d6a84f]" />
                </div>

                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Streak
                  </h2>
                  <p className="text-xs text-[#706a61]">
                    Keep solving daily
                  </p>
                </div>
              </div>

              <div className="text-5xl font-black text-[#101014]">
                {streak}
                <span className="text-base text-[#706a61] ml-2">days</span>
              </div>

              <div className="mt-4 rounded-3xl bg-white/45 border border-black/10 p-4 text-sm text-[#3b3530] leading-relaxed">
                Solve one problem today to keep your Mahi learning momentum alive.
              </div>
            </motion.div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mahi-card-light p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-6 h-6 text-[#8b5cf6]" />
              <h2 className="text-xl font-black text-[#101014]">
                Topic Mastery
              </h2>
            </div>

            {topicMastery.length === 0 ? (
              <div className="text-sm text-[#706a61]">
                Solve problems to unlock topic mastery.
              </div>
            ) : (
              <div className="space-y-4">
                {topicMastery.map((topic) => (
                  <div key={topic.topic}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-[#3b3530] font-black">
                        {topic.topic}
                      </span>
                      <span
                        className="text-xs font-black"
                        style={{ color: topic.color }}
                      >
                        {topic.level}%
                      </span>
                    </div>

                    <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          backgroundColor: topic.color,
                          width: `${topic.level}%`,
                        }}
                      />
                    </div>

                    <div className="text-[10px] text-[#706a61] mt-1 font-bold">
                      {topic.solved}/{topic.total} solved
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mahi-card-light p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Activity className="w-6 h-6 text-[#d6a84f]" />
              <h2 className="text-xl font-black text-[#101014]">
                Recent Activity
              </h2>
            </div>

            {recentActivity.length === 0 ? (
              <div className="text-sm text-[#706a61]">
                No recent activity yet. Solve your first problem to see it here.
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 rounded-3xl bg-white/45 p-3 border border-black/10"
                  >
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
                        activity.status === 'accepted'
                          ? 'bg-green-500/15'
                          : 'bg-[#d6a84f]/15'
                      }`}
                    >
                      {activity.status === 'accepted' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-700" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#8a6200]" />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="text-sm text-[#101014] font-black">
                        {activity.message}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[#706a61] mt-1 font-bold">
                        <Clock className="w-3 h-3" />
                        {formatTimeAgo(activity.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mahi-card-light p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Code2 className="w-6 h-6 text-[#8b5cf6]" />
              <h2 className="text-xl font-black text-[#101014]">
                Languages Used
              </h2>
            </div>

            {languageStats.length === 0 ? (
              <div className="text-sm text-[#706a61]">
                Submit code to see language usage.
              </div>
            ) : (
              <div className="space-y-4">
                {languageStats.map((item) => (
                  <div key={item.language}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-[#3b3530] capitalize font-black">
                        {item.language}
                      </span>
                      <span
                        className="text-xs font-black"
                        style={{ color: item.color }}
                      >
                        {item.count} submissions
                      </span>
                    </div>

                    <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          backgroundColor: item.color,
                          width: `${item.percent}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mahi-card-light p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-6 h-6 text-[#d6a84f]" />
              <h2 className="text-xl font-black text-[#101014]">
                Mahi Ranking
              </h2>
            </div>

            <div className="rounded-3xl bg-white/45 border border-black/10 p-5 mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center">
                  <span className="mahi-serif text-2xl">M</span>
                </div>

                <div className="flex-1">
                  <div className="text-[#101014] font-black">
                    {profile?.username || user?.username || 'You'}
                  </div>
                  <div className="text-xs text-[#706a61]">
                    Public ranking can be enabled after profile ranking policies are added.
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-[#101014]">{xp}</div>
                  <div className="text-xs text-[#706a61] font-bold">XP</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                <div className="text-xs text-[#706a61] font-bold">Solved</div>
                <div className="text-2xl font-black text-green-700">{solvedCount}</div>
              </div>

              <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                <div className="text-xs text-[#706a61] font-bold">Attempted</div>
                <div className="text-2xl font-black text-[#d6a84f]">{attemptedCount}</div>
              </div>

              <div className="rounded-3xl bg-white/45 border border-black/10 p-4">
                <div className="text-xs text-[#706a61] font-bold">Badges</div>
                <div className="text-2xl font-black text-[#8b5cf6]">{earnedBadges.length}</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mahi-card-light p-6"
          >
            <div className="flex items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-[#d6a84f]" />
                <h2 className="text-xl font-black text-[#101014]">
                  Badges
                </h2>
              </div>

              <span className="text-xs text-[#706a61] font-black">
                {earnedBadges.length} / {badges.length} earned
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.name}
                  title={badge.description}
                  className={`flex flex-col items-center gap-2 p-3 rounded-3xl border transition-transform hover:-translate-y-1 ${
                    badge.earned
                      ? 'bg-[#d6a84f]/15 border-[#d6a84f]/30'
                      : 'bg-white/35 border-black/10 opacity-45'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/55 flex items-center justify-center text-2xl border border-black/10">
                    {badge.earned ? badge.icon : '🔒'}
                  </div>
                  <div className="text-[11px] text-[#101014] font-black text-center leading-tight">
                    {badge.name}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}