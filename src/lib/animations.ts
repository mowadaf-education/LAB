import { useReducedMotion, type Variants } from 'motion/react';

export function useMotionPrefs() {
  const shouldReduceMotion = useReducedMotion();

  const pageTransition: Variants = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.1 } },
        exit: { opacity: 0, transition: { duration: 0.1 } },
      }
    : {
        initial: { opacity: 0, y: 15, filter: 'blur(4px)' },
        animate: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        },
        exit: {
          opacity: 0,
          scale: 0.98,
          filter: 'blur(2px)',
          transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
        },
      };

  const cardReveal: Variants = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
      }
    : {
        initial: { opacity: 0, y: 20 },
        animate: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] },
        },
      };

  const staggerContainer: Variants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.05,
      },
    },
  };

  return {
    reducedMotion: shouldReduceMotion,
    pageTransition,
    cardReveal,
    staggerContainer,
    hoverCard: shouldReduceMotion
      ? {}
      : {
          whileHover: { y: -4, transition: { duration: 0.2, ease: 'easeOut' } },
        },
  };
}

// Preset values for manual use
export const presets = {
  easeEditorial: [0.22, 1, 0.36, 1] as const, // Apple-like snap
  easeWarm: [0.25, 1, 0.5, 1] as const, // Smooth organic
};
