"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * template.tsx remounts on every navigation, so each route gets this entrance animation.
 * layout.tsx (nav, scroll bar) stays mounted and doesn't re-animate.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={reduce ? false : { opacity: 0, y: 18, filter: "blur(8px)" }}
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        // Once the entrance finishes, drop filter and transform. Any filter or transform left on this
        // wrapper makes it the containing block for position:fixed, so modals (components/Modal.tsx)
        // would size to the whole page and open below the visible window.
        transitionEnd: { filter: "none", transform: "none" },
      }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
