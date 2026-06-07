import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] mahi-paper mahi-paper-texture flex items-center justify-center overflow-hidden"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute -top-32 -right-32 w-[360px] h-[360px] rounded-full bg-white/80 blur-2xl"
            animate={{ scale: [1, 1.04, 1], opacity: [0.65, 0.9, 0.65] }}
            transition={{ duration: 2.6, repeat: Infinity }}
          />

          <motion.div
            className="absolute -bottom-32 -left-32 w-[360px] h-[360px] rounded-full bg-[#d6a84f]/16 blur-2xl"
            animate={{ scale: [1, 1.06, 1], opacity: [0.28, 0.5, 0.28] }}
            transition={{ duration: 2.9, repeat: Infinity }}
          />
        </div>

        <motion.div
          className="relative z-10 text-center px-6"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.div
            className="mx-auto w-20 h-20 rounded-[28px] bg-[#101014] text-[#f4f1ea] flex items-center justify-center shadow-xl shadow-black/20 border border-white/10 mb-8"
            animate={{
              y: [0, -6, 0],
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="mahi-serif text-5xl leading-none">M</span>
          </motion.div>

          <h1 className="mahi-serif text-5xl sm:text-7xl tracking-[-0.07em] leading-[0.9] text-[#101014]">
            CodeMaster AI
          </h1>

          <p className="mt-5 text-[#706a61] text-sm sm:text-base max-w-md mx-auto leading-relaxed font-bold">
            Preparing your focused coding studio.
          </p>

          <div className="mt-10 w-64 mx-auto h-[2px] bg-black/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#101014] rounded-full"
              initial={{ x: '-100%' }}
              animate={{ x: ['-100%', '0%', '100%'] }}
              transition={{
                duration: 1.15,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </div>

          <motion.div
            className="mt-5 text-[11px] uppercase tracking-[0.34em] text-[#8b5cf6] font-black"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            Mahi Studio
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}