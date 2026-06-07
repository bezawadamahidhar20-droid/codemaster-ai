import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Code2,
  Flame,
  Globe,
  Layers3,
  Map,
  Play,
  Shield,
  Sparkles,
  Star,
  Target,
  Terminal,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useStore } from '../store/useStore';

const studioStats = [
  {
    value: '1,500+',
    label: 'Curated problems',
    detail: 'DSA, interviews, contests',
    icon: Code2,
  },
  {
    value: '24/7',
    label: 'AI mentor',
    detail: 'Hints without spoilers',
    icon: Brain,
  },
  {
    value: 'Real',
    label: 'Progress tracking',
    detail: 'Solved, XP, streaks',
    icon: Flame,
  },
  {
    value: 'Mahi',
    label: 'Focused studio',
    detail: 'Created with purpose',
    icon: Sparkles,
  },
];

const studioFeatures = [
  {
    icon: Brain,
    eyebrow: 'MENTOR',
    title: 'AI that teaches quietly',
    description:
      'Ask for hints, dry runs, complexity, or code review. The assistant stays tied to the opened problem so the help feels focused.',
  },
  {
    icon: Terminal,
    eyebrow: 'RUNNER',
    title: 'Run, submit, and understand',
    description:
      'Execute examples, inspect test case results, save submissions, and turn every accepted solution into visible progress.',
  },
  {
    icon: Map,
    eyebrow: 'ATLAS',
    title: 'A roadmap with direction',
    description:
      'Move through arrays, graphs, dynamic programming, system design patterns, and interview tracks with a clear learning path.',
  },
  {
    icon: Layers3,
    eyebrow: 'SYSTEM',
    title: 'Your work stays connected',
    description:
      'Problems, dashboard, bookmarks, profile, submissions, contests, and roadmap all reflect your real activity.',
  },
];

const trendingProblems = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: ['Array', 'Hash Table'],
    signal: 'Start here',
  },
  {
    id: 15,
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topics: ['Two Pointers', 'Stack'],
    signal: 'Classic hard',
  },
  {
    id: 14,
    title: 'LRU Cache',
    difficulty: 'Medium',
    topics: ['Design', 'Linked List'],
    signal: 'System thinking',
  },
  {
    id: 11,
    title: 'Number of Islands',
    difficulty: 'Medium',
    topics: ['DFS', 'BFS'],
    signal: 'Graph base',
  },
];

const codeLines = [
  'def twoSum(nums, target):',
  '    seen = {}',
  '    for i, num in enumerate(nums):',
  '        need = target - num',
  '        if need in seen:',
  '            return [seen[need], i]',
  '        seen[num] = i',
];

const learningSteps = [
  'Read the problem like a map.',
  'Try the simplest idea first.',
  'Ask Mahi AI for one small hint.',
  'Run examples and inspect output.',
  'Submit, save, and track growth.',
];

export default function HomePage() {
  const {
    user,
    setCurrentPage,
    setSelectedProblem,
    problems,
    setIsAuthModalOpen,
    setAuthMode,
  } = useStore();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.18]);

  const openLoginModal = () => {
    setAuthMode('login');
    setIsAuthModalOpen(true);
  };

  const goToProtectedPage = (page: string) => {
    if (!user) {
      openLoginModal();
      return;
    }

    setCurrentPage(page);
  };

  const handleProblemClick = (problemId: number) => {
    if (!user) {
      openLoginModal();
      return;
    }

    const problem = problems.find((p) => p.id === problemId);

    if (problem) {
      setSelectedProblem(problem);
      setCurrentPage('editor');
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#f4f1ea] mahi-noise">
      <section
        ref={heroRef}
        className="relative min-h-screen overflow-hidden mahi-paper mahi-paper-texture"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -right-28 w-[560px] h-[560px] rounded-full bg-white/90 blur-3xl" />
          <div className="absolute top-28 right-12 hidden lg:block w-[280px] h-[280px] rounded-full bg-[#d8d0c5]/80 blur-2xl animate-mahi-soft-pulse" />
          <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#f4f1ea] via-[#f4f1ea]/70 to-transparent" />
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 min-h-screen max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-16 flex items-center"
        >
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
            <div className="lg:col-span-7 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="inline-flex items-center gap-2 mahi-pill px-4 py-2 text-xs sm:text-sm mb-8"
              >
                <Sparkles className="w-4 h-4 text-[#8b5cf6]" />
                <span className="font-semibold tracking-wide">
                  Created by Mahi
                </span>
                <ChevronRight className="w-4 h-4" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 34 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.05 }}
                className="mahi-serif text-[62px] sm:text-[86px] md:text-[110px] lg:text-[118px] xl:text-[132px] leading-[0.86] tracking-[-0.07em] text-[#101014]"
              >
                Created
                <br />
                by Mahi.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.2 }}
                className="mt-8 max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg md:text-xl leading-relaxed text-[#4f4943]"
              >
                A focused coding interview studio built with a calm design language —
                practice DSA, run code, ask AI hints, join contests, and let your real
                progress gather in one place.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.35 }}
                className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3"
              >
                <button
                  onClick={() => goToProtectedPage('problems')}
                  className="mahi-button-light w-full sm:w-auto px-7 py-4 flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  {user ? 'Enter the studio' : 'Login to enter studio'}
                </button>

                <button
                  onClick={() => goToProtectedPage('roadmap')}
                  className="mahi-outline-button w-full sm:w-auto px-7 py-4 flex items-center justify-center gap-2"
                >
                  View learning atlas
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.5 }}
                className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto lg:mx-0"
              >
                {studioStats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    className="mahi-pill p-4 text-left"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 + index * 0.06 }}
                    whileHover={{ y: -4 }}
                  >
                    <stat.icon className="w-4 h-4 text-[#8b5cf6] mb-3" />
                    <div className="text-xl font-black text-[#101014]">
                      {stat.value}
                    </div>
                    <div className="text-xs font-bold text-[#3b3530] mt-1">
                      {stat.label}
                    </div>
                    <div className="text-[11px] text-[#706a61] mt-1">
                      {stat.detail}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 40, rotateX: 8, rotateY: -8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
                transition={{ duration: 0.9, delay: 0.25 }}
                className="relative max-w-md mx-auto lg:ml-auto"
              >
                <div className="absolute -inset-8 bg-gradient-to-br from-[#8b5cf6]/16 via-[#4f7cff]/10 to-[#d6a84f]/20 blur-3xl rounded-full" />

                <div className="relative mahi-editor overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.035]">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#ef4444]" />
                      <span className="w-3 h-3 rounded-full bg-[#d6a84f]" />
                      <span className="w-3 h-3 rounded-full bg-[#22c55e]" />
                    </div>

                    <div className="mahi-mono text-[11px] text-slate-400">
                      mahi/two_sum.py
                    </div>

                    <div className="px-2 py-1 rounded-full text-[10px] border border-green-500/25 bg-green-500/10 text-green-300">
                      Accepted
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <div className="text-xs text-slate-500">Today’s focus</div>
                        <div className="text-white font-black text-lg">Two Sum</div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-500">Runtime</div>
                        <div className="text-blue-300 font-bold text-sm">52ms</div>
                      </div>
                    </div>

                    <pre className="mahi-mono text-xs sm:text-sm leading-6">
                      {codeLines.map((line, index) => (
                        <motion.div
                          key={`${line}-${index}`}
                          className="flex gap-3"
                          initial={{ opacity: 0, x: -14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.7 + index * 0.08 }}
                        >
                          <span className="text-slate-600 select-none w-5 text-right">
                            {index + 1}
                          </span>
                          <span
                            className={
                              line.includes('def ')
                                ? 'text-blue-300'
                                : line.includes('return')
                                  ? 'text-violet-300'
                                  : line.includes('for') || line.includes('if') || line.includes('in')
                                    ? 'text-[#d6a84f]'
                                    : line.includes('{}')
                                      ? 'text-green-300'
                                      : 'text-slate-300'
                            }
                          >
                            {line}
                          </span>
                        </motion.div>
                      ))}
                    </pre>
                  </div>

                  <div className="border-t border-white/10 p-4 bg-white/[0.035]">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-2xl bg-[#f4f1ea] text-[#101014] flex items-center justify-center shrink-0">
                        <span className="mahi-serif text-xl">M</span>
                      </div>

                      <div>
                        <div className="text-xs text-blue-300 font-black mb-1">
                          Mahi AI says
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Store the complement while moving once through the array.
                          That keeps the solution clean: O(n) time, O(n) space.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <motion.div
                  className="absolute -right-6 -bottom-6 hidden sm:block mahi-card-light p-4 w-44"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-black text-[#101014]">
                      Progress saved
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#101014]">30 XP</div>
                  <div className="text-[11px] text-[#706a61] mt-1">
                    Synced to profile and dashboard
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="relative py-24 mahi-paper mahi-paper-texture">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl"
          >
            <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-sm mb-5">
              <BookOpen className="w-4 h-4 text-[#8b5cf6]" />
              <span className="font-bold">A cleaner way to practice</span>
            </div>

            <h2 className="mahi-serif text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-[-0.055em] text-[#101014]">
              Less noise.
              <br />
              More understanding.
            </h2>

            <p className="mt-6 text-[#4f4943] text-lg leading-relaxed">
              This design removes the common neon AI-template feeling and turns your
              platform into a soft, focused learning environment where the interface
              supports concentration.
            </p>
          </motion.div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {studioFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.07 }}
                className="mahi-card-light mahi-card-hover p-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/70 border border-black/10 text-[#8b5cf6] shadow-sm flex items-center justify-center mb-5">
                  <feature.icon className="w-6 h-6" />
                </div>

                <div className="text-[10px] tracking-[0.24em] text-[#8b5cf6] font-black mb-3">
                  {feature.eyebrow}
                </div>

                <h3 className="text-[#101014] font-black text-lg leading-tight">
                  {feature.title}
                </h3>

                <p className="text-sm text-[#706a61] leading-relaxed mt-3">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-24 mahi-paper mahi-paper-texture">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-5 mahi-card-light p-8 sm:p-10"
            >
              <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-sm mb-8">
                <Target className="w-4 h-4 text-[#8b5cf6]" />
                <span className="font-bold">The Mahi method</span>
              </div>

              <h2 className="mahi-serif text-5xl sm:text-6xl leading-[0.92] tracking-[-0.055em] text-[#101014]">
                A gentle path to strong problem solving.
              </h2>

              <div className="mt-10 space-y-4">
                {learningSteps.map((step, index) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/75 border border-[#d6a84f]/35 text-[#8b5cf6] shadow-sm flex items-center justify-center text-sm font-black">
                      {index + 1}
                    </div>
                    <div className="text-[#3b3530] font-bold">{step}</div>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={() => goToProtectedPage('roadmap')}
                className="mahi-button-light mt-10 px-6 py-3 flex items-center gap-2"
              >
                Open roadmap
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-7"
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <div className="text-sm text-[#8b5cf6] font-black tracking-[0.2em]">
                    TRENDING
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-[#101014] mt-2">
                    Problems learners are opening now
                  </h2>
                </div>

                <button
                  onClick={() => goToProtectedPage('problems')}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 mahi-pill text-sm"
                >
                  View all
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {trendingProblems.map((problem, index) => (
                  <motion.button
                    key={problem.id}
                    onClick={() => handleProblemClick(problem.id)}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.07 }}
                    whileHover={{ x: 5 }}
                    className="w-full text-left mahi-card-light mahi-card-hover p-5 flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white/75 border border-black/10 text-[#8b5cf6] shadow-sm flex items-center justify-center font-black">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-black text-[#101014] truncate">
                          {problem.title}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs ${
                            problem.difficulty === 'Easy'
                              ? 'badge-easy'
                              : problem.difficulty === 'Medium'
                                ? 'badge-medium'
                                : 'badge-hard'
                          }`}
                        >
                          {problem.difficulty}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {problem.topics.map((topic) => (
                          <span
                            key={topic}
                            className="px-2 py-0.5 rounded-full text-xs bg-white/45 border border-black/5 text-[#706a61]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="hidden sm:block text-right">
                      <div className="text-xs text-[#706a61]">Signal</div>
                      <div className="text-sm text-[#8b5cf6] font-bold">
                        {problem.signal}
                      </div>
                    </div>

                    <ChevronRight className="w-5 h-5 text-[#706a61]" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="relative py-24 mahi-paper mahi-paper-texture overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[460px] h-[460px] bg-white/80 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="mahi-pill inline-flex items-center gap-2 px-4 py-2 text-sm mb-8">
              <Trophy className="w-4 h-4 text-[#d6a84f]" />
              <span className="font-bold">Purposeful practice</span>
            </div>

            <h2 className="mahi-serif text-6xl sm:text-7xl md:text-8xl leading-[0.88] tracking-[-0.065em] text-[#101014]">
              Build the habit.
              <br />
              Keep the signal.
            </h2>

            <p className="mt-8 max-w-2xl mx-auto text-[#4f4943] text-lg leading-relaxed">
              The platform still keeps all your major components — problems, editor,
              AI chat, dashboard, contests, profile, submissions, bookmarks, and roadmap.
              The difference is that everything now feels calm, deliberate, and created
              with a unique Mahi identity.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => goToProtectedPage('problems')}
                className="mahi-button-light w-full sm:w-auto px-8 py-4 flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5" />
                {user ? 'Start practicing' : 'Login to start'}
              </button>

              <button
                onClick={() => goToProtectedPage('dashboard')}
                className="mahi-outline-button w-full sm:w-auto px-8 py-4 flex items-center justify-center gap-2"
              >
                View dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-5 text-sm text-[#706a61]">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Progress saved
              </span>
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Responsive layout
              </span>
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Built for learners
              </span>
              <span className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                Mahi identity
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="relative mahi-paper border-t border-black/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center">
              <span className="mahi-serif text-xl">M</span>
            </div>
            <div>
              <div className="font-black text-[#101014]">CodeMaster AI</div>
              <div className="text-xs text-[#706a61]">Created by Mahi</div>
            </div>
          </div>

          <div className="flex items-center gap-5 text-sm text-[#706a61]">
            <button onClick={() => goToProtectedPage('problems')} className="hover:text-[#101014]">
              Problems
            </button>
            <button onClick={() => goToProtectedPage('roadmap')} className="hover:text-[#101014]">
              Roadmap
            </button>
            <button onClick={() => goToProtectedPage('dashboard')} className="hover:text-[#101014]">
              Dashboard
            </button>
            <button onClick={() => goToProtectedPage('profile')} className="hover:text-[#101014]">
              Profile
            </button>
          </div>

          <div className="text-sm text-[#706a61]">
            © 2026 Mahi. Built with purpose.
          </div>
        </div>
      </footer>
    </div>
  );
}