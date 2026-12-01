import { motion } from 'framer-motion';
import { fadeUpVariant } from '../animations/motionVariants.js';

export const SectionHeader = ({ badge, title, subtitle, align = 'left', dark = false }) => {
  const alignClass = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start';

  return (
    <motion.div
      variants={fadeUpVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      className={`flex flex-col gap-3 max-w-3xl mb-10 md:mb-14 ${alignClass}`}
    >
      {badge && (
        <span
          className={`pg-badge uppercase tracking-wider ${
            dark
              ? 'bg-[#FFD23F] text-[#14213D]'
              : 'bg-[#FFFFFF] text-[#14213D]'
          }`}
        >
          {badge}
        </span>
      )}
      {title && (
        <h2
          className={`pg-display-section ${
            dark ? 'text-[#FFFFFF]' : 'text-[#14213D]'
          }`}
        >
          {title}
        </h2>
      )}
      {subtitle && (
        <p
          className={`text-base md:text-lg max-w-2xl ${
            dark ? 'text-[#FFFFFF]/80' : 'text-[#4A5370]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
