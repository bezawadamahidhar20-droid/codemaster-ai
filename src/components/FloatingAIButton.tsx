import { motion } from 'framer-motion';
import { Sparkles, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function FloatingAIButton() {
  const { setIsChatOpen, isChatOpen } = useStore();

  if (isChatOpen) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex items-center gap-3 sm:right-5 sm:bottom-5">
      <motion.div
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.22, duration: 0.28 }}
        className="hidden sm:flex items-center gap-2 rounded-full border border-black/10 bg-[#f4f1ea]/90 px-4 py-2 text-xs font-black text-[#101014] shadow-lg shadow-black/10 backdrop-blur-md"
      >
        <Sparkles className="w-3.5 h-3.5 text-[#d6a84f]" />
        Ask Mahi AI
      </motion.div>

      <motion.button
        onClick={() => setIsChatOpen(true)}
        initial={{ opacity: 0, scale: 0.85, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          type: 'spring',
          stiffness: 320,
          damping: 24,
          delay: 0.18,
        }}
        whileHover={{
          scale: 1.05,
          y: -3,
        }}
        whileTap={{ scale: 0.94 }}
        className="group relative w-16 h-16 rounded-[24px] bg-[#101014] text-[#f4f1ea] shadow-xl shadow-black/20 border border-white/10 overflow-hidden"
        title="Ask Mahi AI"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-[#d6a84f]/20" />

        <motion.div
          className="absolute -top-7 -right-7 w-16 h-16 rounded-full bg-[#d6a84f]/25 blur-xl"
          animate={{
            scale: [1, 1.18, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <div className="relative z-10 flex h-full w-full items-center justify-center">
          <MessageCircle className="w-7 h-7 text-[#d6a84f]" />
        </div>

        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#d6a84f] border-2 border-[#f4f1ea]" />
      </motion.button>
    </div>
  );
}