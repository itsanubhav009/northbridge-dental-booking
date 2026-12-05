"use client"

import { motion, useReducedMotion } from "motion/react"

export function SuccessCheck() {
  const reduce = useReducedMotion()
  return (
    <motion.span
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="grid size-16 place-items-center rounded-full bg-teal-800 shadow-nb-md"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-8" fill="none">
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </motion.span>
  )
}
