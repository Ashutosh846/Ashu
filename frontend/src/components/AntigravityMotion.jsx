import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

const SPRING_CONFIG = { stiffness: 260, damping: 20, mass: 0.6 };

/**
 * Antigravity-inspired 3D levitation & spring tilt wrapper for cards and frames.
 * Respects prefers-reduced-motion and avoids tilt on touch devices.
 */
export const AntigravityCard = ({
  children,
  className = '',
  tiltStrength = 7,
  liftY = -7,
  ...props
}) => {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, SPRING_CONFIG);
  const smoothY = useSpring(mouseY, SPRING_CONFIG);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [tiltStrength, -tiltStrength]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-tiltStrength, tiltStrength]);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  if (shouldReduceMotion) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{
        y: liftY,
        scale: 1.015,
        transition: { type: 'spring', stiffness: 320, damping: 22 },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Magnetic cursor-attracted hover wrapper for buttons, badges, and social icons.
 */
export const AntigravityMagnetic = ({
  children,
  className = '',
  strength = 8,
  liftY = -3,
}) => {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 350, damping: 18 });
  const springY = useSpring(y, { stiffness: 350, damping: 18 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 * strength;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2 * strength;
    x.set(dx);
    y.set(dy);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ y: liftY, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Weightless zero-gravity ambient float with hover pause/levitate boost.
 */
export const AntigravityFloat = ({
  children,
  className = '',
  duration = 4.5,
  delay = 0,
  amplitude = 8,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [-amplitude, amplitude, -amplitude],
        rotate: [-1.2, 1.2, -1.2],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      whileHover={{
        scale: 1.08,
        y: -amplitude - 4,
        transition: { type: 'spring', stiffness: 320, damping: 16 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
