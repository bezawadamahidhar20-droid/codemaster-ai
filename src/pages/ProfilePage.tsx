import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Zap,
  Trophy,
  Code2,
  Star,
  Calendar,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Link as LinkIcon,
  X,
  RefreshCcw,
  Award,
  Activity,
  Sparkles,
  User,
  Edit3,
  Target,
  Clock3,
  BadgeCheck,
  ExternalLink,
  CircleDot,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';

type Profile = {
  username: string;
  full_name: string;
  bio: string;
  location: string;
  portfolio_url: string;
  avatar_url: string;
};

type SubmissionRow = {
  id: string;
  problem_id: string;
  language: string;
  status: string;
  runtime_ms: number | null;
  memory_kb: number | null;
  created_at: string;
};

type SolvedRow = {
  id: string;
  problem_id: string;
  difficulty?: string | null;
  solved_at: string;
};

const emptyProfile: Profile = {
  username: '',
  full_name: '',
  bio: '',
  location: '',
  portfolio_url: '',
  avatar_url: '',
};

const LANGUAGE_COLORS = [
  '#101014',
  '#8b5cf6',
  '#d6a84f',
  '#16a34a',
  '#ec4899',
  '#0891b2',
];

const TOPIC_COLORS = [
  '#101014',
  '#8b5cf6',
  '#16a34a',
  '#d6a84f',
  '#ec4899',
  '#0891b2',
  '#f97316',
];

function normalizeUrl(url: string) {
  const trimmed = url.trim();

  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;

  return `https://${trimmed}`;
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

function calculateStreak(solvedRows: SolvedRow[]) {
  const solvedDates = new Set(
    solvedRows.map((row) => row.solved_at?.slice(0, 10)).filter(Boolean)
  );

  let streak = 0;
  const date = new Date();

  while (true) {
    const key = date.toISOString().slice(0, 10);

    if (solvedDates.has(key)) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function buildBadges({
  solvedCount,
  attemptedCount,
  submissionsCount,
  hardSolved,
  topicStats,
  streak,
}: {
  solvedCount: number;
  attemptedCount: number;
  submissionsCount: number;
  hardSolved: number;
  topicStats: Array<{ topic: string; solved: number }>;
  streak: number;
}) {
  const hasTopicSolved = (matcher: (topic: string) => boolean) =>
    topicStats.some((topic) => matcher(topic.topic) && topic.solved > 0);

  return [
    {
      id: '1',
      name: 'First Blood',
      description: 'Solved your first problem',
      icon: '🏆',
      earned: solvedCount >= 1,
    },
    {
      id: '2',
      name: '10 Solved',
      description: 'Solved 10 problems',
      icon: '🔥',
      earned: solvedCount >= 10,
    },
    {
      id: '3',
      name: '50 Solved',
      description: 'Solved 50 problems',
      icon: '⚡',
      earned: solvedCount >= 50,
    },
    {
      id: '4',
      name: '100 Solved',
      description: 'Solved 100 problems',
      icon: '💎',
      earned: solvedCount >= 100,
    },
    {
      id: '5',
      name: 'Hard Solver',
      description: 'Solved at least one hard problem',
      icon: '💀',
      earned: hardSolved >= 1,
    },
    {
      id: '6',
      name: 'Active Coder',
      description: 'Made 10 submissions',
      icon: '🚀',
      earned: submissionsCount >= 10,
    },
    {
      id: '7',
      name: 'Explorer',
      description: 'Attempted 5 different problems',
      icon: '🧭',
      earned: attemptedCount >= 5,
    },
    {
      id: '8',
      name: 'DP Learner',
      description: 'Solved a Dynamic Programming problem',
      icon: '🧠',
      earned: hasTopicSolved((topic) => topic.toLowerCase().includes('dynamic')),
    },
    {
      id: '9',
      name: 'Graph Solver',
      description: 'Solved a Graph problem',
      icon: '🕸️',
      earned: hasTopicSolved((topic) => topic.toLowerCase().includes('graph')),
    },
    {
      id: '10',
      name: 'Consistent',
      description: 'Maintained a 3 day streak',
      icon: '📅',
      earned: streak >= 3,
    },
  ];
}

export default function ProfilePage() {
  const { user, problems, setCurrentPage, setSelectedProblem } = useStore();

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [solvedRows, setSolvedRows] = useState<SolvedRow[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProfileData();

    const handleFocus = () => loadProfileData();
    window.addEventListener('focus', handleFocus);

    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  async function loadProfileData() {
    setLoading(true);
    setMessage('');

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setProfile(emptyProfile);
      setSubmissions([]);
      setSolvedRows([]);
      setLoading(false);
      return;
    }

    const defaultUsername =
      currentUser.user_metadata?.name ||
      currentUser.email?.split('@')[0] ||
      'User';

    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUser.id)
      .maybeSingle();

    if (profileError) {
      console.error('Profile load error:', profileError.message);
    }

    if (profileData) {
      setProfile({
        username: profileData.username || defaultUsername,
        full_name: profileData.full_name || '',
        bio: profileData.bio || '',
        location: profileData.location || '',
        portfolio_url: profileData.portfolio_url || '',
        avatar_url: profileData.avatar_url || '',
      });
    } else {
      const initialProfile = {
        id: currentUser.id,
        username: defaultUsername,
        full_name: '',
        bio: 'DSA learner and coding enthusiast',
        location: '',
        portfolio_url: '',
        avatar_url: '',
      };

      const { error: insertError } = await supabase.from('profiles').insert(initialProfile);

      if (insertError) {
        console.error('Profile create error:', insertError.message);
      }

      setProfile({
        username: initialProfile.username,
        full_name: '',
        bio: initialProfile.bio,
        location: '',
        portfolio_url: '',
        avatar_url: '',
      });
    }

    const [submissionResult, solvedResult] = await Promise.all([
      supabase
        .from('submissions')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('solved_problems')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('solved_at', { ascending: false }),
    ]);

    if (submissionResult.error) {
      console.error('Submissions load error:', submissionResult.error.message);
    }

    if (solvedResult.error) {
      console.error('Solved load error:', solvedResult.error.message);
    }

    setSubmissions(submissionResult.data || []);
    setSolvedRows(solvedResult.data || []);

    const solvedCount = solvedResult.data?.length || 0;
    const attemptedCount = new Set((submissionResult.data || []).map((s) => String(s.problem_id))).size;
    const xp = solvedCount * 10;
    const level = Math.max(1, Math.floor(xp / 100) + 1);
    const streak = calculateStreak(solvedResult.data || []);

    useStore.setState((state: any) => ({
      user: state.user
        ? {
            ...state.user,
            username: profileData?.username || defaultUsername,
            solved: solvedCount,
            attempted: attemptedCount,
            xp,
            level,
            streak,
            rank: 0,
          }
        : state.user,
    }));

    setLoading(false);
  }

  async function saveProfile() {
    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setMessage('Please login before editing your profile.');
      return;
    }

    if (!profile.username.trim()) {
      setMessage('Username cannot be empty.');
      return;
    }

    setSaving(true);
    setMessage('');

    const payload = {
      id: currentUser.id,
      username: profile.username.trim(),
      full_name: profile.full_name.trim(),
      bio: profile.bio.trim(),
      location: profile.location.trim(),
      portfolio_url: normalizeUrl(profile.portfolio_url),
      avatar_url: normalizeUrl(profile.avatar_url),
    };

    const { error } = await supabase.from('profiles').upsert(payload, {
      onConflict: 'id',
    });

    if (error) {
      console.error('Profile save error:', error.message);
      setMessage(`Failed to save profile: ${error.message}`);
      setSaving(false);
      return;
    }

    setSaving(false);
    setIsEditOpen(false);
    await loadProfileData();
  }

  const solvedCount = solvedRows.length;

  const attemptedCount = useMemo(
    () => new Set(submissions.map((s) => String(s.problem_id))).size,
    [submissions]
  );

  const acceptedCount = submissions.filter((s) => s.status === 'accepted').length;
  const wrongCount = submissions.filter((s) => s.status !== 'accepted').length;

  const acceptanceRate =
    submissions.length > 0 ? Math.round((acceptedCount / submissions.length) * 100) : 0;

  const xp = solvedCount * 10;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const currentLevelXp = xp % 100;
  const xpProgressPercent = (currentLevelXp / 100) * 100;
  const streak = calculateStreak(solvedRows);

  const recentSubmissions = submissions.slice(0, 6);

  const solvedProblems = solvedRows
    .map((row) => problems.find((p) => String(p.id) === String(row.problem_id)))
    .filter(Boolean)
    .slice(0, 6) as typeof problems;

  const difficultyStats = useMemo(() => {
    let easy = 0;
    let medium = 0;
    let hard = 0;

    solvedRows.forEach((row) => {
      const problem = problems.find((p) => String(p.id) === String(row.problem_id));
      const difficulty = row.difficulty || problem?.difficulty;

      if (difficulty === 'Easy') easy++;
      if (difficulty === 'Medium') medium++;
      if (difficulty === 'Hard') hard++;
    });

    return { easy, medium, hard };
  }, [problems, solvedRows]);

  const languageStats = useMemo(() => {
    const counts: Record<string, number> = {};

    submissions.forEach((sub) => {
      counts[sub.language] = (counts[sub.language] || 0) + 1;
    });

    const total = submissions.length || 1;

    return Object.entries(counts)
      .map(([lang, count], index) => ({
        lang,
        count,
        percent: Math.round((count / total) * 100),
        color: LANGUAGE_COLORS[index % LANGUAGE_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [submissions]);

  const topicStats = useMemo(() => {
    const totals: Record<string, number> = {};
    const solved: Record<string, number> = {};
    const solvedSet = new Set(solvedRows.map((row) => String(row.problem_id)));

    problems.forEach((problem) => {
      problem.topics.forEach((topic) => {
        totals[topic] = (totals[topic] || 0) + 1;
      });
    });

    problems.forEach((problem) => {
      if (!solvedSet.has(String(problem.id))) return;

      problem.topics.forEach((topic) => {
        solved[topic] = (solved[topic] || 0) + 1;
      });
    });

    return Object.keys(totals)
      .map((topic, index) => ({
        topic,
        solved: solved[topic] || 0,
        total: totals[topic],
        percent: Math.round(((solved[topic] || 0) / totals[topic]) * 100),
        color: TOPIC_COLORS[index % TOPIC_COLORS.length],
      }))
      .sort((a, b) => b.solved - a.solved || b.percent - a.percent)
      .slice(0, 6);
  }, [problems, solvedRows]);

  const badges = useMemo(
    () =>
      buildBadges({
        solvedCount,
        attemptedCount,
        submissionsCount: submissions.length,
        hardSolved: difficultyStats.hard,
        topicStats,
        streak,
      }),
    [solvedCount, attemptedCount, submissions.length, difficultyStats.hard, topicStats, streak]
  );

  const earnedBadges = badges.filter((b) => b.earned);

  const displayName = profile.full_name || profile.username || user?.username || 'User';
  const avatarLetter = (profile.username || user?.username || 'U')[0].toUpperCase();

  const statCards = [
    {
      icon: CheckCircle2,
      label: 'Solved',
      value: solvedCount,
      color: '#16a34a',
    },
    {
      icon: Flame,
      label: 'Streak',
      value: `${streak}d`,
      color: '#f97316',
    },
    {
      icon: Zap,
      label: 'Mahi XP',
      value: xp,
      color: '#d6a84f',
    },
    {
      icon: Trophy,
      label: 'Acceptance',
      value: `${acceptanceRate}%`,
      color: '#8b5cf6',
    },
  ];

  return (
    <div className="min-h-screen mahi-paper mahi-paper-texture pt-28 pb-12 text-[#101014]">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="absolute pointer-events-none -top-24 right-0 w-[520px] h-[520px] rounded-full bg-white/80 blur-2xl" />
        <div className="absolute pointer-events-none top-80 -left-28 w-[420px] h-[420px] rounded-full bg-[#d6a84f]/12 blur-2xl" />
        <div className="absolute pointer-events-none bottom-24 right-1/4 w-[360px] h-[360px] rounded-full bg-[#8b5cf6]/8 blur-2xl" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-8"
        >
          <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-black mb-5">
            <User className="w-4 h-4 text-[#8b5cf6]" />
            Mahi Profile Studio
            <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
          </div>

          <div className="mahi-card-light p-6 sm:p-8 overflow-hidden relative">
            <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/75 blur-2xl" />
            <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-[#d6a84f] via-[#8b5cf6] to-[#16a34a]" />

            <div className="relative flex flex-col lg:flex-row items-start gap-6">
              <div className="relative shrink-0">
                <div className="w-28 h-28 rounded-[32px] bg-white/75 border border-black/10 flex items-center justify-center text-[#101014] font-black text-4xl shadow-sm overflow-hidden">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt="Profile avatar"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    avatarLetter
                  )}
                </div>

                <div className="absolute -bottom-3 -right-3 px-3 py-1 bg-[#101014] text-[#f4f1ea] border border-black/10 rounded-2xl text-xs font-black shadow-lg shadow-black/15">
                  Lv.{level}
                </div>
              </div>

              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h1 className="mahi-serif text-5xl sm:text-6xl leading-[0.9] tracking-[-0.055em] text-[#101014]">
                      {displayName}
                    </h1>

                    <p className="text-[#706a61] text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                      {profile.bio || 'No bio added yet'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-4 text-sm text-[#706a61]">
                      <span className="flex items-center gap-1.5 bg-white/45 border border-black/10 rounded-full px-3 py-1.5 font-bold">
                        <MapPin className="w-3.5 h-3.5 text-[#8b5cf6]" />
                        {profile.location || 'No location'}
                      </span>

                      <span className="flex items-center gap-1.5 bg-white/45 border border-black/10 rounded-full px-3 py-1.5 font-bold">
                        <Calendar className="w-3.5 h-3.5 text-[#d6a84f]" />
                        Joined {new Date(user?.joinedAt || new Date()).toLocaleDateString()}
                      </span>

                      {profile.portfolio_url ? (
                        <a
                          href={normalizeUrl(profile.portfolio_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 bg-white/45 border border-black/10 hover:bg-white/75 hover:text-[#101014] rounded-full px-3 py-1.5 font-bold transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#16a34a]" />
                          Portfolio
                        </a>
                      ) : (
                        <span className="flex items-center gap-1.5 bg-white/45 border border-black/10 rounded-full px-3 py-1.5 font-bold">
                          <LinkIcon className="w-3.5 h-3.5" />
                          No portfolio
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={loadProfileData}
                      disabled={loading}
                      className="w-11 h-11 bg-white/60 border border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/85 rounded-2xl flex items-center justify-center transition-all disabled:opacity-50"
                      title="Refresh profile"
                    >
                      <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>

                    <button
                      onClick={() => setIsEditOpen(true)}
                      className="bg-[#101014] text-[#f4f1ea] hover:bg-[#8b5cf6] rounded-2xl px-5 py-3 text-sm font-black flex items-center gap-2 transition-all shadow-lg shadow-black/10"
                    >
                      <Edit3 className="w-4 h-4 text-[#d6a84f]" />
                      Edit Profile
                    </button>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs text-[#706a61] mb-2 font-black">
                    <span>XP Progress</span>
                    <span className="text-[#8a6200]">
                      {currentLevelXp} / 100 XP
                    </span>
                  </div>

                  <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      className="bg-gradient-to-r from-[#101014] via-[#8b5cf6] to-[#d6a84f] h-2.5 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${xpProgressPercent}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {message && (
          <div className="mb-6 rounded-3xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-700 font-bold">
            {message}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.12) }}
              whileHover={{ y: -3 }}
              className="mahi-card-light p-5 relative overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-white/60 blur-2xl" />

              <div className="relative flex items-center justify-between mb-4">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center bg-white/65 border border-black/10"
                >
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>

                <CircleDot className="w-4 h-4 text-[#706a61]" />
              </div>

              <div className="relative text-3xl font-black text-[#101014]">
                {loading ? '...' : stat.value}
              </div>

              <div className="relative text-xs text-[#706a61] font-black mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid xl:grid-cols-[340px_1fr] gap-6">
          <aside className="space-y-6">
            <motion.div className="mahi-card-light p-6">
              <h2 className="font-black text-[#101014] mb-5 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#8b5cf6]" />
                Statistics
              </h2>

              <div className="space-y-3">
                {[
                  { icon: CheckCircle2, label: 'Problems Solved', value: solvedCount, color: '#16a34a' },
                  { icon: Flame, label: 'Current Streak', value: `${streak} days`, color: '#f97316' },
                  { icon: Zap, label: 'Total XP', value: xp, color: '#d6a84f' },
                  { icon: Trophy, label: 'Acceptance Rate', value: `${acceptanceRate}%`, color: '#8b5cf6' },
                  { icon: Star, label: 'Level', value: `Lv.${level}`, color: '#101014' },
                  { icon: Code2, label: 'Submissions', value: submissions.length, color: '#ec4899' },
                  { icon: Target, label: 'Attempted', value: attemptedCount, color: '#0891b2' },
                  { icon: Award, label: 'Badges', value: earnedBadges.length, color: '#d6a84f' },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-2xl bg-white/45 border border-black/10 p-3"
                  >
                    <div
                      className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 bg-white/65 border border-black/10"
                    >
                      <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                    </div>

                    <div className="flex-1">
                      <div className="text-xs text-[#706a61] font-bold">{stat.label}</div>
                    </div>

                    <div className="font-black text-[#101014] text-sm">
                      {loading ? '...' : stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="mahi-card-light p-6">
              <h2 className="font-black text-[#101014] mb-5 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#d6a84f]" />
                Difficulty
              </h2>

              <div className="space-y-4">
                {[
                  { label: 'Easy', count: difficultyStats.easy, color: '#16a34a' },
                  { label: 'Medium', count: difficultyStats.medium, color: '#d6a84f' },
                  { label: 'Hard', count: difficultyStats.hard, color: '#dc2626' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-1.5 font-bold">
                      <span className="text-[#3b3530]">{item.label}</span>
                      <span className="text-[#706a61]">{item.count} solved</span>
                    </div>

                    <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className="h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${solvedCount > 0 ? (item.count / solvedCount) * 100 : 0}%`,
                        }}
                        transition={{ duration: 0.6 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="mahi-card-light p-6">
              <h2 className="font-black text-[#101014] mb-5 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#d6a84f]" />
                Badges
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {badges.map((badge) => (
                  <motion.div
                    key={badge.id}
                    title={badge.description}
                    whileHover={{ y: -3 }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-3xl border ${
                      badge.earned
                        ? 'bg-[#d6a84f]/15 border-[#d6a84f]/30'
                        : 'bg-white/35 border-black/10 opacity-45'
                    }`}
                  >
                    <span className="text-2xl">{badge.earned ? badge.icon : '🔒'}</span>
                    <span className="text-[11px] text-[#101014] font-black text-center leading-tight">
                      {badge.name}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="text-xs text-[#706a61] font-black mt-4">
                {earnedBadges.length}/{badges.length} earned
              </div>
            </motion.div>
          </aside>

          <main className="space-y-6">
            <motion.div className="mahi-card-light p-6">
              <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Recent Submissions
                  </h2>
                  <p className="text-xs text-[#706a61] font-bold mt-1">
                    {acceptedCount} accepted · {wrongCount} wrong
                  </p>
                </div>

                <button
                  onClick={() => setCurrentPage('problems')}
                  className="mahi-outline-button px-4 py-2 text-xs flex items-center gap-2"
                >
                  Practice More
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {recentSubmissions.length === 0 ? (
                  <div className="rounded-3xl bg-white/45 border border-black/10 p-6 text-sm text-[#706a61]">
                    No submissions yet.
                  </div>
                ) : (
                  recentSubmissions.map((sub, i) => {
                    const problem = problems.find((p) => String(p.id) === String(sub.problem_id));

                    return (
                      <motion.div
                        key={sub.id}
                        className="flex items-center gap-3 p-3 rounded-3xl bg-white/45 border border-black/10 hover:bg-white/75 cursor-pointer transition-all group"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(i * 0.025, 0.12) }}
                        onClick={() => {
                          if (problem) {
                            setSelectedProblem(problem);
                            setCurrentPage('editor');
                          }
                        }}
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                            sub.status === 'accepted'
                              ? 'bg-green-500/15 border border-green-500/25'
                              : 'bg-red-500/15 border border-red-500/25'
                          }`}
                        >
                          {sub.status === 'accepted' ? (
                            <CheckCircle2 className="w-5 h-5 text-green-700" />
                          ) : (
                            <X className="w-5 h-5 text-red-700" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-black text-[#101014] group-hover:text-[#8b5cf6] transition-colors truncate">
                            {problem?.title || `Problem ${sub.problem_id}`}
                          </div>

                          <div className="flex items-center gap-3 text-xs text-[#706a61] font-bold">
                            <span className="font-mono">{sub.language}</span>
                            <span>⏱ {sub.runtime_ms || 0}ms</span>
                            <span>💾 {sub.memory_kb ? `${(sub.memory_kb / 1024).toFixed(1)} MB` : '0 MB'}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 hidden sm:block">
                          <div
                            className={`text-xs font-black ${
                              sub.status === 'accepted' ? 'text-green-700' : 'text-red-700'
                            }`}
                          >
                            {sub.status === 'accepted' ? 'Accepted' : 'Wrong Answer'}
                          </div>

                          <div className="text-xs text-[#706a61] font-bold">
                            {formatTimeAgo(sub.created_at)}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>

            <motion.div className="mahi-card-light p-6">
              <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">
                    Solved Problems
                  </h2>
                  <p className="text-xs text-[#706a61] font-bold mt-1">
                    Your latest accepted problems
                  </p>
                </div>

                <button
                  onClick={() => setCurrentPage('problems')}
                  className="text-xs text-[#8b5cf6] hover:underline flex items-center gap-1 font-black"
                >
                  View all <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {solvedProblems.length === 0 ? (
                  <div className="rounded-3xl bg-white/45 border border-black/10 p-6 text-sm text-[#706a61]">
                    No solved problems yet.
                  </div>
                ) : (
                  solvedProblems.map((problem, i) => (
                    <motion.div
                      key={problem.id}
                      className="flex items-center gap-3 p-3 rounded-3xl bg-white/45 border border-black/10 hover:bg-white/75 cursor-pointer transition-all group"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.025, 0.12) }}
                      onClick={() => {
                        setSelectedProblem(problem);
                        setCurrentPage('editor');
                      }}
                    >
                      <CheckCircle2 className="w-5 h-5 text-green-700 shrink-0" />

                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-[#101014] group-hover:text-[#8b5cf6] transition-colors truncate font-black">
                          {problem.title}
                        </div>
                        <div className="text-xs text-[#706a61] font-bold">{problem.topics[0]}</div>
                      </div>

                      <span
                        className={`text-xs shrink-0 font-black ${
                          problem.difficulty === 'Easy'
                            ? 'text-green-700'
                            : problem.difficulty === 'Medium'
                              ? 'text-[#8a6200]'
                              : 'text-red-700'
                        }`}
                      >
                        {problem.difficulty}
                      </span>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div className="mahi-card-light p-6">
                <h2 className="text-xl font-black text-[#101014] mb-6 flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-[#8b5cf6]" />
                  Languages Used
                </h2>

                {languageStats.length === 0 ? (
                  <p className="text-sm text-[#706a61]">No submissions yet.</p>
                ) : (
                  <div className="space-y-4">
                    {languageStats.map((lang) => (
                      <div key={lang.lang}>
                        <div className="flex justify-between text-xs mb-1.5 font-bold">
                          <span className="text-[#3b3530] capitalize">{lang.lang}</span>
                          <span className="text-[#706a61]">{lang.count} submissions</span>
                        </div>

                        <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                          <motion.div
                            className="h-2 rounded-full"
                            style={{ backgroundColor: lang.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${lang.percent}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              <motion.div className="mahi-card-light p-6">
                <h2 className="text-xl font-black text-[#101014] mb-6 flex items-center gap-2">
                  <BadgeCheck className="w-5 h-5 text-[#d6a84f]" />
                  Topic Performance
                </h2>

                {topicStats.length === 0 ? (
                  <p className="text-sm text-[#706a61]">
                    Solve problems to unlock topic performance.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {topicStats.map((item) => (
                      <div key={item.topic}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-[#3b3530] font-black">
                            {item.topic}
                          </span>
                          <span
                            className="text-xs font-black"
                            style={{ color: item.color }}
                          >
                            {item.solved}/{item.total}
                          </span>
                        </div>

                        <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
                          <motion.div
                            className="h-2 rounded-full"
                            style={{
                              backgroundColor: item.color,
                              width: `${item.percent}%`,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percent}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {isEditOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="mahi-card-light w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-black text-[#101014]">Edit Profile</h2>
                  <p className="text-xs text-[#706a61] mt-1">
                    Update your public Mahi profile.
                  </p>
                </div>

                <button
                  onClick={() => setIsEditOpen(false)}
                  className="w-10 h-10 rounded-2xl bg-white/55 border border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/85 flex items-center justify-center transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  ['Username', 'username'],
                  ['Full Name', 'full_name'],
                  ['Bio', 'bio'],
                  ['Location', 'location'],
                  ['Portfolio URL', 'portfolio_url'],
                  ['Avatar URL', 'avatar_url'],
                ].map(([label, key]) => (
                  <div key={key}>
                    <label className="block text-xs text-[#706a61] font-black mb-1.5">
                      {label}
                    </label>
                    <input
                      value={(profile as any)[key]}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full bg-white/55 border border-black/10 rounded-2xl px-4 py-3 text-sm text-[#101014] outline-none focus:border-[#8b5cf6]/50"
                    />
                  </div>
                ))}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setIsEditOpen(false)}
                    className="flex-1 py-3 border border-black/10 bg-white/45 text-[#706a61] rounded-2xl font-black hover:text-[#101014] hover:bg-white/75 transition-all"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={saveProfile}
                    disabled={saving}
                    className="flex-1 py-3 bg-[#101014] hover:bg-[#8b5cf6] text-[#f4f1ea] rounded-2xl font-black disabled:opacity-50 transition-all"
                  >
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}