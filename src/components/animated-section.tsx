"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ReactNode } from "react";

export function AnimateIn({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={
                shouldReduceMotion
                    ? { duration: 0.05 }
                    : { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }
            }
            className={className}
        >
            {children}
        </motion.div>
    );
}
