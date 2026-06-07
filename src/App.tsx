import { useEffect, useState, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import FloatingAIButton from './components/FloatingAIButton';
import AIChat from './components/AIChat';
import LoadingScreen from './components/LoadingScreen';

const HomePage = lazy(() => import('./pages/HomePage'));
const ProblemsPage = lazy(() => import('./pages/ProblemsPage'));
const EditorPage = lazy(() => import('./pages/EditorPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ContestsPage = lazy(() => import('./pages/ContestsPage'));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const pageVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{
        duration: 0.18,
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.div>
  );
}

function PageFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f1ea] text-[#101014]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#101014] text-[#f4f1ea] flex items-center justify-center shadow-lg shadow-black/10">
          <span className="mahi-serif text-2xl">M</span>
        </div>

        <div className="text-sm font-black tracking-wide">
          Loading Mahi Studio...
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { currentPage, isChatOpen } = useStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <PageTransition key="home">
            <HomePage />
          </PageTransition>
        );

      case 'problems':
        return (
          <PageTransition key="problems">
            <ProblemsPage />
          </PageTransition>
        );

      case 'editor':
        return (
          <PageTransition key="editor">
            <EditorPage />
          </PageTransition>
        );

      case 'dashboard':
        return (
          <PageTransition key="dashboard">
            <DashboardPage />
          </PageTransition>
        );

      case 'contests':
        return (
          <PageTransition key="contests">
            <ContestsPage />
          </PageTransition>
        );

      case 'roadmap':
        return (
          <PageTransition key="roadmap">
            <RoadmapPage />
          </PageTransition>
        );

      case 'profile':
        return (
          <PageTransition key="profile">
            <ProfilePage />
          </PageTransition>
        );

      default:
        return (
          <PageTransition key="home">
            <HomePage />
          </PageTransition>
        );
    }
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoadingScreen />}
      </AnimatePresence>

      <div className="min-h-screen bg-[#f4f1ea] text-[#101014]">
        {/* Lightweight global background */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[#f4f1ea]" />

          <div className="absolute -top-20 right-0 w-[260px] h-[260px] bg-white/45 rounded-full blur-xl" />

          <div className="absolute top-1/3 -left-16 w-[220px] h-[220px] bg-[#d6a84f]/7 rounded-full blur-xl" />

          <div className="absolute bottom-0 right-1/4 w-[220px] h-[220px] bg-[#8b5cf6]/5 rounded-full blur-xl" />
        </div>

        <div className="relative z-10">
          <Navbar />

          <Suspense fallback={<PageFallback />}>
            <AnimatePresence mode="wait">
              {renderPage()}
            </AnimatePresence>
          </Suspense>
        </div>

        {currentPage !== 'editor' && <FloatingAIButton />}

        {currentPage !== 'editor' && isChatOpen && <AIChat />}

        <AuthModal />
      </div>
    </>
  );
}