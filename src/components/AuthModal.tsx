import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  User,
  Loader2,
  Sparkles,
  ShieldCheck,
  Brain,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

function getRedirectUrl() {
  const url = new URL(window.location.href);
  return `${url.origin}${url.pathname}`;
}

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
  } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setError('');
    setSuccess('');
    setPassword('');
    setIsAuthModalOpen(false);
  };

  const loginWithGoogle = async () => {
    clearMessages();

    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getRedirectUrl(),
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const createProfileIfPossible = async (
    userId: string,
    userEmail: string,
    displayName: string
  ) => {
    const username = displayName || userEmail.split('@')[0];

    await supabase.from('profiles').upsert(
      {
        id: userId,
        username,
        full_name: displayName,
        bio: 'DSA learner and coding enthusiast',
        location: '',
        portfolio_url: '',
        avatar_url: '',
      },
      {
        onConflict: 'id',
      }
    );
  };

  const handleEmailAuth = async () => {
    clearMessages();

    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please enter email and password.');
      return;
    }

    if (cleanPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: cleanPassword,
        options: {
          data: {
            full_name: cleanName || cleanEmail.split('@')[0],
          },
          emailRedirectTo: getRedirectUrl(),
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        await createProfileIfPossible(
          data.user.id,
          cleanEmail,
          cleanName || cleanEmail.split('@')[0]
        );
      }

      setSuccess(
        data.session
          ? 'Account created successfully.'
          : 'Account created. Check your email if confirmation is required.'
      );

      setPassword('');

      if (data.session) {
        closeModal();
      } else {
        setAuthMode('login');
      }

      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    closeModal();
  };

  const switchMode = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    clearMessages();
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          className="fixed inset-0 z-[100] bg-[#101014]/35 backdrop-blur-sm flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-full max-w-[920px] mahi-card-light overflow-hidden"
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 24 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/70 blur-2xl" />
            <div className="absolute -left-20 bottom-0 w-72 h-72 rounded-full bg-[#d6a84f]/14 blur-2xl" />

            <div className="relative grid md:grid-cols-[0.95fr_1.05fr]">
              <div className="hidden md:flex flex-col justify-between p-8 border-r border-black/10 bg-white/30">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/60 border border-black/10 px-4 py-2 text-xs font-black text-[#101014] mb-8">
                    <Sparkles className="w-4 h-4 text-[#d6a84f]" />
                    Created by Mahi
                  </div>

                  <h2 className="mahi-serif text-5xl leading-[0.92] tracking-[-0.055em] text-[#101014]">
                    Join the
                    <br />
                    coding flow.
                  </h2>

                  <p className="mt-5 text-sm text-[#706a61] leading-relaxed">
                    Login to save solved problems, track XP, register for contests,
                    unlock roadmap progress, and use your personalized Mahi dashboard.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      icon: ShieldCheck,
                      title: 'Secure login',
                      text: 'Powered by Supabase authentication.',
                      color: '#16a34a',
                    },
                    {
                      icon: Brain,
                      title: 'AI assisted learning',
                      text: 'Ask hints while solving problems.',
                      color: '#8b5cf6',
                    },
                    {
                      icon: Sparkles,
                      title: 'Progress sync',
                      text: 'Your solved problems and stats stay updated.',
                      color: '#d6a84f',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-3xl bg-white/45 border border-black/10 p-4"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-white/70 border border-black/10 flex items-center justify-center shrink-0">
                        <item.icon className="w-5 h-5" style={{ color: item.color }} />
                      </div>

                      <div>
                        <div className="text-sm font-black text-[#101014]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#706a61] font-bold mt-0.5">
                          {item.text}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 mb-7">
                  <div>
                    <div className="md:hidden inline-flex items-center gap-2 rounded-full bg-white/60 border border-black/10 px-3 py-1.5 text-xs font-black text-[#101014] mb-4">
                      <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
                      Mahi Login
                    </div>

                    <h2 className="text-3xl font-black text-[#101014]">
                      {authMode === 'login' ? 'Welcome back' : 'Create account'}
                    </h2>

                    <p className="text-sm text-[#706a61] mt-1 font-bold">
                      {authMode === 'login'
                        ? 'Login to continue your coding journey.'
                        : 'Create your CodeMaster AI account.'}
                    </p>
                  </div>

                  <button
                    onClick={closeModal}
                    disabled={loading}
                    className="w-10 h-10 rounded-2xl bg-white/55 border border-black/10 text-[#706a61] hover:text-[#101014] hover:bg-white/85 disabled:opacity-50 flex items-center justify-center transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <button
                  onClick={loginWithGoogle}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl bg-white/75 border border-black/10 text-[#101014] font-black hover:bg-white transition-all mb-5 disabled:opacity-50 shadow-sm"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span className="w-7 h-7 rounded-xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center text-sm font-black">
                      G
                    </span>
                  )}
                  Continue with Google
                </button>

                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-black/10" />
                  <span className="text-xs text-[#706a61] font-black">OR</span>
                  <div className="flex-1 h-px bg-black/10" />
                </div>

                {authMode === 'signup' && (
                  <div className="mb-4">
                    <label className="text-xs text-[#706a61] font-black">Name</label>
                    <div className="flex items-center gap-2 mt-1.5 px-4 py-3 rounded-2xl bg-white/55 border border-black/10 focus-within:border-[#8b5cf6]/40 transition-all">
                      <User className="w-4 h-4 text-[#8b5cf6]" />
                      <input
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearMessages();
                        }}
                        placeholder="Your name"
                        disabled={loading}
                        className="flex-1 bg-transparent outline-none text-[#101014] placeholder-[#706a61] text-sm font-bold disabled:opacity-50"
                      />
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <label className="text-xs text-[#706a61] font-black">Email</label>
                  <div className="flex items-center gap-2 mt-1.5 px-4 py-3 rounded-2xl bg-white/55 border border-black/10 focus-within:border-[#8b5cf6]/40 transition-all">
                    <Mail className="w-4 h-4 text-[#8b5cf6]" />
                    <input
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearMessages();
                      }}
                      placeholder="you@example.com"
                      type="email"
                      disabled={loading}
                      className="flex-1 bg-transparent outline-none text-[#101014] placeholder-[#706a61] text-sm font-bold disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="mb-5">
                  <label className="text-xs text-[#706a61] font-black">Password</label>
                  <div className="flex items-center gap-2 mt-1.5 px-4 py-3 rounded-2xl bg-white/55 border border-black/10 focus-within:border-[#8b5cf6]/40 transition-all">
                    <Lock className="w-4 h-4 text-[#d6a84f]" />
                    <input
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearMessages();
                      }}
                      placeholder="Password"
                      type="password"
                      disabled={loading}
                      className="flex-1 bg-transparent outline-none text-[#101014] placeholder-[#706a61] text-sm font-bold disabled:opacity-50"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleEmailAuth();
                        }
                      }}
                    />
                  </div>

                  {authMode === 'signup' && (
                    <p className="text-[11px] text-[#706a61] font-bold mt-2">
                      Password must be at least 6 characters.
                    </p>
                  )}
                </div>

                {error && (
                  <div className="mb-4 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-700 font-bold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="mb-4 rounded-2xl border border-green-500/25 bg-green-500/10 px-4 py-3 text-sm text-green-700 font-bold flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    {success}
                  </div>
                )}

                <motion.button
                  onClick={handleEmailAuth}
                  disabled={loading}
                  className="w-full py-3.5 rounded-2xl bg-[#101014] hover:bg-[#8b5cf6] text-[#f4f1ea] font-black shadow-lg shadow-black/10 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                  whileHover={loading ? {} : { y: -1, scale: 1.01 }}
                  whileTap={loading ? {} : { scale: 0.98 }}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {authMode === 'login' ? 'Login' : 'Create Account'}
                  {!loading && <ArrowRight className="w-4 h-4 text-[#d6a84f]" />}
                </motion.button>

                <div className="text-center mt-5 text-sm text-[#706a61] font-bold">
                  {authMode === 'login' ? (
                    <>
                      Don&apos;t have an account?{' '}
                      <button
                        onClick={() => switchMode('signup')}
                        disabled={loading}
                        className="text-[#8b5cf6] hover:underline disabled:opacity-50 font-black"
                      >
                        Create account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        onClick={() => switchMode('login')}
                        disabled={loading}
                        className="text-[#8b5cf6] hover:underline disabled:opacity-50 font-black"
                      >
                        Login
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}