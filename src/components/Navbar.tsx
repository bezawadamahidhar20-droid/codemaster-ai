import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Trophy,
  Map,
  BarChart3,
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  Zap,
  Star,
  LogOut,
  User as UserIcon,
  Settings,
  Compass,
} from 'lucide-react';
import { defaultUserFields, useStore } from '../store/useStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const navLinks = [
  { id: 'problems', label: 'Problems', icon: Code2 },
  { id: 'contests', label: 'Contests', icon: Trophy },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
];

export default function Navbar() {
  const {
    currentPage,
    setCurrentPage,
    user,
    setIsAuthModalOpen,
    setAuthMode,
  } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const buildStoreUser = (supaUser: any) => ({
      ...defaultUserFields,
      id: supaUser.id,
      username:
        supaUser.user_metadata?.full_name ||
        supaUser.email?.split('@')[0] ||
        'User',
      email: supaUser.email || '',
      avatar: supaUser.user_metadata?.avatar_url || '',
    });

    if (!isSupabaseConfigured) {
      useStore.setState({ user: null });
      return;
    }

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.warn('Could not load Supabase user:', error.message);
        useStore.setState({ user: null });
        return;
      }

      useStore.setState({
        user: data.user ? buildStoreUser(data.user) : null,
      });
    };

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        useStore.setState({
          user: session?.user ? buildStoreUser(session.user) : null,
        });
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 18);

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

 const protectedPages = ['problems', 'editor', 'dashboard', 'contests', 'roadmap', 'profile'];

const handleNav = (page: string) => {
  const authRequired = isSupabaseConfigured && !user && protectedPages.includes(page);

  if (authRequired) {
    setAuthMode('login');
    setIsAuthModalOpen(true);
    setIsMobileOpen(false);
    setShowUserMenu(false);
    setShowNotifications(false);
    return;
  }

  setCurrentPage(page);
  setIsMobileOpen(false);
  setShowUserMenu(false);
  setShowNotifications(false);
};

  const handleSignOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }

    useStore.setState({ user: null });
    setShowUserMenu(false);
    setCurrentPage('home');
  };

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        <div
          className={`max-w-7xl mx-auto rounded-[28px] transition-all duration-300 ${
            isScrolled
              ? 'bg-[#f4f1ea]/95 text-[#101014] border border-black/10 shadow-lg shadow-black/5 backdrop-blur-md'
: 'bg-[#f4f1ea]/82 text-[#101014] border border-black/5 shadow-md shadow-black/5 backdrop-blur-sm'
          }`}
        >
          <div className="flex items-center justify-between h-16 px-3 sm:px-4">
            <motion.button
              onClick={() => handleNav('home')}
              className="flex items-center gap-3 group"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center shadow-lg shadow-black/15 border border-white/10">
                  <span className="mahi-serif text-xl leading-none">M</span>
                </div>

                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#d6a84f] border-2 border-[#f4f1ea]" />
              </div>

              <div className="hidden sm:block text-left">
                <div className="font-black tracking-tight leading-none">
                  CodeMaster
                  <span className="ml-1 text-[#8b5cf6]">AI</span>
                </div>

                <div className="text-[10px] uppercase tracking-[0.22em] text-[#706a61] mt-1">
                  Created by Mahi
                </div>
              </div>
            </motion.button>

            <div className="hidden md:flex items-center gap-1 bg-white/35 border border-black/5 rounded-2xl p-1">
              {navLinks.map((link) => (
                <motion.button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                    currentPage === link.id
                      ? 'text-[#101014]'
                      : 'text-[#706a61] hover:text-[#101014]'
                  }`}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {currentPage === link.id && (
                    <motion.div
                      layoutId="mahi-nav-active"
                      className="absolute inset-0 rounded-xl bg-[#101014]/8 border border-black/10"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  )}

                  <span className="relative flex items-center gap-1.5">
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                onClick={() => handleNav('problems')}
                className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/35 border border-black/5 text-[#706a61] text-sm hover:text-[#101014] hover:bg-white/55 transition-all"
                whileHover={{ y: -1 }}
              >
                <Search className="w-4 h-4" />
                <span className="text-xs font-semibold">
                  Search problems...
                </span>
              </motion.button>

              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 rounded-2xl bg-white/30 border border-black/5 text-[#706a61] hover:text-[#101014] hover:bg-white/55 transition-all"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#8b5cf6] rounded-full" />
              </button>

              {user ? (
                <div className="relative">
                  <motion.button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1.5 pr-2 rounded-2xl hover:bg-white/45 transition-all"
                    whileHover={{ scale: 1.01 }}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        className="w-9 h-9 rounded-2xl object-cover"
                        alt="User avatar"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center font-black text-sm">
                        {user.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}

                    <div className="hidden sm:block text-left max-w-[150px]">
                      <div className="text-xs font-black truncate text-[#101014]">
                        {user.username}
                      </div>

                      <div className="text-[11px] text-[#706a61] flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#d6a84f]" />
                        {user.xp} XP
                      </div>
                    </div>

                    <ChevronDown className="w-4 h-4 text-[#706a61] hidden sm:block" />
                  </motion.button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-14 w-64 rounded-3xl border border-black/10 bg-[#f4f1ea]/95 text-[#101014] shadow-xl shadow-black/15 backdrop-blur-xl overflow-hidden"
                      >
                        <div className="p-4 border-b border-black/10">
                          <div className="flex items-center gap-3">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                className="w-11 h-11 rounded-2xl object-cover"
                                alt="User avatar"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center font-black">
                                {user.username?.[0]?.toUpperCase() || 'U'}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="text-sm font-black truncate">
                                {user.username}
                              </div>

                              <div className="text-xs text-[#706a61] truncate">
                                {user.email}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <div className="rounded-2xl bg-white/45 border border-black/5 p-3">
                              <div className="text-[10px] text-[#706a61]">
                                Level
                              </div>
                              <div className="font-black">Lv.{user.level}</div>
                            </div>

                            <div className="rounded-2xl bg-white/45 border border-black/5 p-3">
                              <div className="text-[10px] text-[#706a61]">
                                Mahi XP
                              </div>
                              <div className="font-black">{user.xp}</div>
                            </div>
                          </div>
                        </div>

                        {[
                          {
                            icon: UserIcon,
                            label: 'Profile',
                            action: () => handleNav('profile'),
                          },
                          {
                            icon: BarChart3,
                            label: 'Dashboard',
                            action: () => handleNav('dashboard'),
                          },
                          {
                            icon: Star,
                            label: 'My Submissions',
                            action: () => handleNav('profile'),
                          },
                          {
                            icon: Settings,
                            label: 'Settings',
                            action: () => handleNav('profile'),
                          },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={item.action}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-[#3b3530] hover:bg-black/5 transition-all"
                          >
                            <item.icon className="w-4 h-4" />
                            {item.label}
                          </button>
                        ))}

                        <div className="border-t border-black/10 p-2">
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-bold text-red-600 hover:bg-red-500/10 transition-all"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="px-4 py-2 text-sm font-bold text-[#3b3530] hover:text-[#101014]"
                  >
                    Sign In
                  </button>

                  <motion.button
                    onClick={() => {
                      setAuthMode('signup');
                      setIsAuthModalOpen(true);
                    }}
                    className="px-5 py-2.5 text-sm font-black rounded-2xl bg-[#101014] text-[#f4f1ea] shadow-lg shadow-black/15"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    Get Started
                  </motion.button>
                </div>
              )}

              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="md:hidden p-2.5 rounded-2xl bg-white/30 border border-black/5 text-[#101014]"
              >
                {isMobileOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            className="fixed right-4 top-24 z-50 w-[320px] rounded-3xl bg-[#f4f1ea]/95 text-[#101014] border border-black/10 shadow-xl shadow-black/15 backdrop-blur-xl overflow-hidden"
          >
            <div className="p-4 border-b border-black/10">
              <div className="font-black">Notifications</div>
              <div className="text-xs text-[#706a61] font-bold">
                Latest Mahi updates
              </div>
            </div>

            <div className="p-3 space-y-2">
              {[
                'Your white Mahi theme is active.',
                'Submit problems to update dashboard stats.',
                'Use AI Assistant for hints and debugging.',
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-white/50 border border-black/10 p-3 text-sm font-bold text-[#3b3530]"
                >
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-24 left-3 right-3 z-40 rounded-3xl bg-[#f4f1ea]/95 text-[#101014] border border-black/10 shadow-xl shadow-black/15 backdrop-blur-xl p-3 md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black ${
                    currentPage === link.id
                      ? 'bg-[#101014] text-[#f4f1ea]'
                      : 'bg-white/45 text-[#3b3530]'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </button>
              ))}

              <button
                onClick={() => handleNav('profile')}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black bg-white/45 text-[#3b3530]"
              >
                <Compass className="w-4 h-4" />
                Profile
              </button>

              {!user && (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setIsAuthModalOpen(true);
                    setIsMobileOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-black bg-[#101014] text-[#f4f1ea]"
                >
                  Sign In
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(showUserMenu || showNotifications || isMobileOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setShowUserMenu(false);
            setShowNotifications(false);
            setIsMobileOpen(false);
          }}
        />
      )}
    </>
  );
}