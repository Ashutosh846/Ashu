import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export const Preloader = ({ visible, monogram = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion || !visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#FFD23F]"
          aria-label="Loading portfolio"
        >
          <motion.div
            initial={{ scale: 0.85, rotate: -4, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <div className="w-24 h-24 bg-[#FFFFFF] border-[3px] border-[#14213D] rounded-[14.4px] shadow-[5px_5px_0_#14213D] flex items-center justify-center">
              <span className="font-display text-5xl text-[#14213D] tracking-wider">
                {monogram || '•'}
              </span>
            </div>
            <div className="w-32 h-2 bg-[#FFFFFF] border-2 border-[#14213D] rounded-[8px] overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 0.85, ease: 'easeInOut' }}
                className="w-1/2 h-full bg-[#14213D]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
