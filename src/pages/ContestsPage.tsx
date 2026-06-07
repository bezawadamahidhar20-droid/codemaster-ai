import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Clock,
  Users,
  Zap,
  ChevronRight,
  Calendar,
  ArrowRight,
  Play,
  Lock,
  RefreshCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Swords,
  Flame,
  CircleDot,
  Timer,
  Medal,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';

type ContestRow = {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  contest_type: string;
  difficulty: string;
  rating: string;
  prize: string;
  problems_count: number;
  is_premium: boolean;
  created_at: string;
};

type RegistrationRow = {
  id: string;
  contest_id: string;
  user_id: string;
  registered_at: string;
};

type ContestStatus = 'live' | 'upcoming' | 'ended';

type ContestWithStats = ContestRow & {
  status: ContestStatus;
  registered: boolean;
  participants: number;
};

function getContestStatus(startTime: string, endTime: string): ContestStatus {
  const now = Date.now();
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();

  if (now >= start && now <= end) return 'live';
  if (now < start) return 'upcoming';
  return 'ended';
}

function formatStartTime(startTime: string) {
  return new Date(startTime).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(startTime: string, endTime: string) {
  const diff = new Date(endTime).getTime() - new Date(startTime).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}:${String(remainingMinutes).padStart(2, '0')}:00`;
}

function getTimeLeft(startTime: string, endTime: string) {
  const now = Date.now();
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();

  if (now > end) return 'Ended';

  const target = now < start ? start : end;
  const diff = Math.max(0, target - now);

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (now >= start && now <= end) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}:${String(seconds).padStart(2, '0')}`;
  }

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function CountdownTimer({
  startTime,
  endTime,
  status,
}: {
  startTime: string;
  endTime: string;
  status: ContestStatus;
}) {
  const [time, setTime] = useState(getTimeLeft(startTime, endTime));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeLeft(startTime, endTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, endTime]);

  if (status === 'ended') return null;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs font-black ${
        status === 'live'
          ? 'border-red-500/25 bg-red-500/10 text-red-700'
          : 'border-[#8b5cf6]/25 bg-[#8b5cf6]/10 text-[#8b5cf6]'
      }`}
    >
      <div
        className={`w-2 h-2 rounded-full ${
          status === 'live' ? 'bg-red-600 animate-pulse' : 'bg-[#8b5cf6]'
        }`}
      />
      {time}
    </div>
  );
}

function createDemoContests(): ContestRow[] {
  const now = new Date();

  const liveStart = new Date(now);
  liveStart.setMinutes(now.getMinutes() - 35);

  const liveEnd = new Date(now);
  liveEnd.setMinutes(now.getMinutes() + 55);

  const weeklyStart = new Date(now);
  weeklyStart.setDate(now.getDate() + 2);
  weeklyStart.setHours(20, 0, 0, 0);

  const weeklyEnd = new Date(weeklyStart);
  weeklyEnd.setMinutes(weeklyStart.getMinutes() + 90);

  const biweeklyStart = new Date(now);
  biweeklyStart.setDate(now.getDate() + 6);
  biweeklyStart.setHours(19, 30, 0, 0);

  const biweeklyEnd = new Date(biweeklyStart);
  biweeklyEnd.setMinutes(biweeklyStart.getMinutes() + 90);

  const specialStart = new Date(now);
  specialStart.setDate(now.getDate() + 10);
  specialStart.setHours(18, 0, 0, 0);

  const specialEnd = new Date(specialStart);
  specialEnd.setMinutes(specialStart.getMinutes() + 120);

  const pastStart = new Date(now);
  pastStart.setDate(now.getDate() - 7);
  pastStart.setHours(20, 0, 0, 0);

  const pastEnd = new Date(pastStart);
  pastEnd.setMinutes(pastStart.getMinutes() + 90);

  return [
    {
      id: 'demo-live',
      title: 'CodeMaster Live Sprint',
      description: 'A short live contest for practicing arrays, strings, and hashing.',
      start_time: liveStart.toISOString(),
      end_time: liveEnd.toISOString(),
      contest_type: 'weekly',
      difficulty: 'Mixed',
      rating: 'All Levels',
      prize: '500 XP',
      problems_count: 4,
      is_premium: false,
      created_at: now.toISOString(),
    },
    {
      id: 'demo-weekly',
      title: 'Weekly Contest',
      description: 'Weekly interview-style coding contest.',
      start_time: weeklyStart.toISOString(),
      end_time: weeklyEnd.toISOString(),
      contest_type: 'weekly',
      difficulty: 'Mixed',
      rating: 'All Levels',
      prize: '500 XP',
      problems_count: 4,
      is_premium: false,
      created_at: now.toISOString(),
    },
    {
      id: 'demo-biweekly',
      title: 'Biweekly Challenge',
      description: 'A longer contest with DSA pattern-based questions.',
      start_time: biweeklyStart.toISOString(),
      end_time: biweeklyEnd.toISOString(),
      contest_type: 'biweekly',
      difficulty: 'Medium',
      rating: '1200+',
      prize: '750 XP',
      problems_count: 4,
      is_premium: false,
      created_at: now.toISOString(),
    },
    {
      id: 'demo-special',
      title: 'AI Graph Challenge',
      description: 'Special graph-focused contest for advanced practice.',
      start_time: specialStart.toISOString(),
      end_time: specialEnd.toISOString(),
      contest_type: 'special',
      difficulty: 'Medium-Hard',
      rating: '1400+',
      prize: '2000 XP + Badge',
      problems_count: 5,
      is_premium: true,
      created_at: now.toISOString(),
    },
    {
      id: 'demo-past',
      title: 'Previous Weekly Contest',
      description: 'Past contest available for practice review.',
      start_time: pastStart.toISOString(),
      end_time: pastEnd.toISOString(),
      contest_type: 'weekly',
      difficulty: 'Mixed',
      rating: 'All Levels',
      prize: '500 XP',
      problems_count: 4,
      is_premium: false,
      created_at: pastStart.toISOString(),
    },
  ];
}

function statusBadge(status: ContestStatus) {
  if (status === 'live') {
    return {
      label: 'LIVE',
      icon: Flame,
      className: 'bg-red-500/12 text-red-700 border-red-500/25',
    };
  }

  if (status === 'upcoming') {
    return {
      label: 'Upcoming',
      icon: Calendar,
      className: 'bg-[#8b5cf6]/10 text-[#8b5cf6] border-[#8b5cf6]/25',
    };
  }

  return {
    label: 'Ended',
    icon: Clock,
    className: 'bg-white/45 text-[#706a61] border-black/10',
  };
}

function contestTypeBadge(type: string) {
  if (type === 'weekly') {
    return {
      label: '⚡ Weekly',
      className: 'bg-[#8b5cf6]/10 text-[#8b5cf6] border-[#8b5cf6]/25',
    };
  }

  if (type === 'biweekly') {
    return {
      label: '📅 Biweekly',
      className: 'bg-[#d6a84f]/15 text-[#8a6200] border-[#d6a84f]/30',
    };
  }

  return {
    label: '🌟 Special',
    className: 'bg-green-500/12 text-green-700 border-green-500/25',
  };
}

export default function ContestsPage() {
  const { setCurrentPage } = useStore();

  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [allRegistrationCounts, setAllRegistrationCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [usingDemoData, setUsingDemoData] = useState(false);

  useEffect(() => {
    loadContests();

    const interval = setInterval(() => {
      setContests((current) => [...current]);
    }, 1000);

    const handleFocus = () => loadContests();
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  async function loadContests() {
    setLoading(true);
    setNotice('');

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    const { data: contestData, error: contestError } = await supabase
      .from('contests')
      .select('*')
      .order('start_time', { ascending: true });

    if (contestError) {
      console.error('Contest load error:', contestError.message);
      setContests(createDemoContests());
      setUsingDemoData(true);
      setNotice(`Could not load contests table: ${contestError.message}`);
    } else if (!contestData || contestData.length === 0) {
      setContests(createDemoContests());
      setUsingDemoData(true);
      setNotice('No contests found in Supabase yet. Showing demo contests.');
    } else {
      setContests(contestData);
      setUsingDemoData(false);
    }

    if (currentUser) {
      const { data: registrationData, error: registrationError } = await supabase
        .from('contest_registrations')
        .select('*')
        .eq('user_id', currentUser.id);

      if (registrationError) {
        console.error('Registration load error:', registrationError.message);
        setRegistrations([]);
      } else {
        setRegistrations(registrationData || []);
      }
    } else {
      setRegistrations([]);
    }

    const { data: allRegistrations, error: allRegistrationError } = await supabase
      .from('contest_registrations')
      .select('contest_id');

    if (allRegistrationError) {
      console.error('All registrations count error:', allRegistrationError.message);
      setAllRegistrationCounts({});
    } else {
      const counts: Record<string, number> = {};

      (allRegistrations || []).forEach((row: any) => {
        const id = String(row.contest_id);
        counts[id] = (counts[id] || 0) + 1;
      });

      setAllRegistrationCounts(counts);
    }

    setLoading(false);
  }

  const registeredContestIds = useMemo(
    () => new Set(registrations.map((r) => String(r.contest_id))),
    [registrations]
  );

  const contestsWithStats: ContestWithStats[] = useMemo(() => {
    return contests.map((contest) => ({
      ...contest,
      status: getContestStatus(contest.start_time, contest.end_time),
      registered: registeredContestIds.has(String(contest.id)),
      participants: allRegistrationCounts[String(contest.id)] || 0,
    }));
  }, [contests, registeredContestIds, allRegistrationCounts]);

  const filtered = contestsWithStats.filter((contest) => {
    if (activeTab === 'upcoming') return contest.status === 'upcoming' || contest.status === 'live';
    if (activeTab === 'past') return contest.status === 'ended';
    return true;
  });

  const myRating = registrations.length > 0 ? 1000 + registrations.length * 25 : 0;
  const liveCount = contestsWithStats.filter((c) => c.status === 'live').length;
  const upcomingCount = contestsWithStats.filter((c) => c.status === 'upcoming').length;
  const endedCount = contestsWithStats.filter((c) => c.status === 'ended').length;

  async function registerContest(contestId: string) {
    setNotice('');

    if (contestId.startsWith('demo-')) {
      setNotice('This is demo data. Add this contest to your Supabase contests table before registration can be saved.');
      return;
    }

    setActionLoadingId(contestId);

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setNotice('Please login before registering for a contest.');
      setActionLoadingId(null);
      return;
    }

    const { error } = await supabase.from('contest_registrations').upsert(
      {
        contest_id: contestId,
        user_id: currentUser.id,
      },
      {
        onConflict: 'contest_id,user_id',
      }
    );

    if (error) {
      console.error('Register contest error:', error.message);
      setNotice(error.message);
      setActionLoadingId(null);
      return;
    }

    setNotice('Registered successfully.');
    await loadContests();
    setActionLoadingId(null);
  }

  async function unregisterContest(contestId: string) {
    setNotice('');

    if (contestId.startsWith('demo-')) {
      setNotice('This is demo data. Registration cannot be changed until contests are added to Supabase.');
      return;
    }

    setActionLoadingId(contestId);

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData.user;

    if (!currentUser) {
      setActionLoadingId(null);
      return;
    }

    const { error } = await supabase
      .from('contest_registrations')
      .delete()
      .eq('contest_id', contestId)
      .eq('user_id', currentUser.id);

    if (error) {
      console.error('Unregister contest error:', error.message);
      setNotice(error.message);
      setActionLoadingId(null);
      return;
    }

    setNotice('Registration cancelled.');
    await loadContests();
    setActionLoadingId(null);
  }

  function joinContest(contest: ContestWithStats) {
    if (!contest.registered) {
      setNotice('Please register for this contest before joining.');
      return;
    }

    setNotice('Contest workspace will be added next. For now, practice contest problems from the Problems page.');
    setCurrentPage('problems');
  }

  const statsCards = [
    {
      label: 'Available',
      value: contestsWithStats.length,
      icon: Swords,
      color: '#101014',
    },
    {
      label: 'Live',
      value: liveCount,
      icon: Flame,
      color: '#dc2626',
    },
    {
      label: 'Upcoming',
      value: upcomingCount,
      icon: Calendar,
      color: '#16a34a',
    },
    {
      label: 'Past',
      value: endedCount,
      icon: Clock,
      color: '#706a61',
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
              <Trophy className="w-4 h-4 text-[#8b5cf6]" />
              Mahi Contest Arena
              <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
            </div>

            <h1 className="mahi-serif text-6xl sm:text-7xl md:text-8xl leading-[0.88] tracking-[-0.065em] text-[#101014]">
              Compete
              <br className="hidden sm:block" /> with focus.
            </h1>

            <p className="text-[#706a61] mt-5 text-base sm:text-lg max-w-2xl leading-relaxed">
              Register, compete, track live countdowns, and grow your contest confidence
              with Supabase-backed registrations.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={loadContests}
              disabled={loading}
              className="mahi-outline-button flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing' : 'Refresh'}
            </button>

            <div className="mahi-card-light px-5 py-3 flex items-center gap-4">
              <div>
                <div className="text-xs text-[#706a61] font-bold">My Rating</div>
                <div className="text-2xl font-black text-[#101014]">{myRating}</div>
              </div>

              <div className="w-px h-10 bg-black/10" />

              <div>
                <div className="text-xs text-[#706a61] font-bold">Registered</div>
                <div className="text-2xl font-black text-[#8b5cf6]">{registrations.length}</div>
              </div>
            </div>
          </div>
        </motion.div>

        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 rounded-3xl border p-4 text-sm font-bold ${
              notice.toLowerCase().includes('success') ||
              notice.toLowerCase().includes('registered')
                ? 'border-green-500/25 bg-green-500/10 text-green-700'
                : 'border-[#8b5cf6]/25 bg-[#8b5cf6]/10 text-[#6d3fd6]'
            }`}
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {notice}
            </div>
          </motion.div>
        )}

        {usingDemoData && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-3xl border border-[#d6a84f]/25 bg-[#d6a84f]/12 p-4 text-sm text-[#8a6200] font-bold"
          >
            Demo contests are visible, but registration only saves for real Supabase contest rows.
          </motion.div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.006, 0.08) }}
              whileHover={{ y: -2 }}
              className="mahi-card-light p-5 relative overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-20 h-20 rounded-full bg-white/50 blur-xl" />

              <div className="relative flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-2xl bg-white/65 border border-black/10 flex items-center justify-center">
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

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mahi-card-light p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
            <div>
              <h2 className="text-xl font-black text-[#101014]">Contest Progress</h2>
              <p className="text-xs text-[#706a61] mt-1 font-bold">
                Live Supabase registrations and contest status tracking
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-green-700 font-black rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5">
              <Zap className="w-4 h-4" />
              Live sync
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            {[
              { label: 'Available Contests', value: contestsWithStats.length, color: '#101014' },
              { label: 'Live Now', value: liveCount, color: '#dc2626' },
              { label: 'Upcoming', value: upcomingCount, color: '#16a34a' },
              { label: 'Past Events', value: endedCount, color: '#706a61' },
            ].map((item) => (
              <div key={item.label} className="rounded-3xl bg-white/45 border border-black/10 p-4">
                <div className="text-xs text-[#706a61] font-bold">{item.label}</div>
                <div className="text-2xl font-black mt-1" style={{ color: item.color }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {(['all', 'upcoming', 'past'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-2xl text-sm font-black capitalize transition-all border shrink-0 ${
                activeTab === tab
                  ? 'bg-[#101014] text-[#f4f1ea] border-[#101014]'
                  : 'bg-white/40 text-[#706a61] border-black/10 hover:bg-white/75 hover:text-[#101014]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mahi-card-light p-8 text-center text-[#706a61] font-bold">
            Loading contests...
          </div>
        ) : filtered.length === 0 ? (
          <div className="mahi-card-light p-8 text-center text-[#706a61] font-bold">
            No contests found for this tab.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((contest, i) => {
              const status = statusBadge(contest.status);
              const StatusIcon = status.icon;
              const typeBadge = contestTypeBadge(contest.contest_type);

              return (
                <motion.div
                  key={contest.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.006, 0.08) }}
                  className={`mahi-card-light mahi-card-hover p-6 relative overflow-hidden ${
                    contest.status === 'live'
                      ? 'ring-2 ring-red-500/15'
                      : contest.status === 'upcoming'
                        ? 'ring-2 ring-[#8b5cf6]/10'
                        : 'opacity-80 hover:opacity-100'
                  }`}
                  whileHover={{ y: -2 }}
                >
                  <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-white/55 blur-xl" />

                  <div
                    className={`absolute left-0 top-0 h-full w-1.5 ${
                      contest.status === 'live'
                        ? 'bg-red-600'
                        : contest.status === 'upcoming'
                          ? 'bg-[#8b5cf6]'
                          : 'bg-[#706a61]/40'
                    }`}
                  />

                  <div className="relative flex flex-wrap items-start justify-between gap-5 pl-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black ${status.className}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {status.label}
                        </span>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black border ${typeBadge.className}`}
                        >
                          {typeBadge.label}
                        </span>

                        {contest.registered && (
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-green-500/12 text-green-700 border border-green-500/25 rounded-full text-xs font-black">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Registered
                          </span>
                        )}

                        {contest.is_premium && (
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-[#d6a84f]/15 text-[#8a6200] border border-[#d6a84f]/30 rounded-full text-xs font-black">
                            <Lock className="w-3.5 h-3.5" />
                            Premium
                          </span>
                        )}
                      </div>

                      <h3 className="text-2xl font-black text-[#101014] mb-2 group-hover:text-[#8b5cf6] transition-colors">
                        {contest.title}
                      </h3>

                      {contest.description && (
                        <p className="text-sm text-[#706a61] mb-4 leading-relaxed max-w-3xl">
                          {contest.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-sm text-[#706a61] font-bold">
                        <span className="flex items-center gap-1.5 rounded-full bg-white/45 border border-black/10 px-3 py-1.5">
                          <Calendar className="w-4 h-4 text-[#8b5cf6]" />
                          {formatStartTime(contest.start_time)}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-full bg-white/45 border border-black/10 px-3 py-1.5">
                          <Timer className="w-4 h-4 text-[#d6a84f]" />
                          {formatDuration(contest.start_time, contest.end_time)}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-full bg-white/45 border border-black/10 px-3 py-1.5">
                          <Users className="w-4 h-4 text-green-700" />
                          {contest.participants} registered
                        </span>

                        <span className="flex items-center gap-1.5 rounded-full bg-white/45 border border-black/10 px-3 py-1.5">
                          <Medal className="w-4 h-4 text-[#d6a84f]" />
                          {contest.prize}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3 shrink-0">
                      <CountdownTimer
                        startTime={contest.start_time}
                        endTime={contest.end_time}
                        status={contest.status}
                      />

                      <div className="flex items-center gap-2">
                        {contest.status === 'live' && (
                          <motion.button
                            onClick={() => joinContest(contest)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-black transition-all ${
                              contest.registered
                                ? 'bg-red-600 text-white shadow-lg shadow-red-500/20'
                                : 'bg-white/55 border border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/80'
                            }`}
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Play className="w-4 h-4" />
                            {contest.registered ? 'Join Now' : 'Register First'}
                          </motion.button>
                        )}

                        {contest.status === 'upcoming' && !contest.registered && (
                          <motion.button
                            onClick={() => registerContest(contest.id)}
                            disabled={actionLoadingId === contest.id}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#101014] hover:bg-[#8b5cf6] text-[#f4f1ea] rounded-2xl text-sm font-black disabled:opacity-50 transition-all shadow-lg shadow-black/10"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {actionLoadingId === contest.id ? 'Registering...' : 'Register'}
                            <ArrowRight className="w-4 h-4 text-[#d6a84f]" />
                          </motion.button>
                        )}

                        {contest.status === 'upcoming' && contest.registered && (
                          <button
                            onClick={() => unregisterContest(contest.id)}
                            disabled={actionLoadingId === contest.id}
                            className="flex items-center gap-1.5 px-4 py-2.5 bg-green-500/12 text-green-700 border border-green-500/25 rounded-2xl text-sm font-black disabled:opacity-50"
                          >
                            {actionLoadingId === contest.id ? (
                              'Updating...'
                            ) : (
                              <>
                                <XCircle className="w-4 h-4" />
                                Cancel
                              </>
                            )}
                          </button>
                        )}

                        {contest.status === 'ended' && (
                          <button
                            onClick={() => setNotice('Contest results page will be added next.')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white/55 border border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/80 rounded-2xl text-sm font-black transition-all"
                          >
                            View Results
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="relative mt-5 pt-4 border-t border-black/10 flex items-center gap-3">
                    <span className="text-xs text-[#706a61] font-black">
                      {contest.problems_count} Problems:
                    </span>

                    <div className="flex gap-2">
                      {Array.from({
                        length: Math.min(contest.problems_count, 5),
                      }).map((_, j) => (
                        <div
                          key={j}
                          className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                            j === 0
                              ? 'badge-easy'
                              : j === 1 || j === 2
                                ? 'badge-medium'
                                : 'badge-hard'
                          }`}
                        >
                          Q{j + 1}
                        </div>
                      ))}
                    </div>

                    <span className="text-xs text-[#706a61] ml-auto font-black">
                      {contest.rating}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}