"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 1. Rolling Number — Smoothly animates numbers with optional mask/unmask blur.
 */
interface RollingNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  masked?: boolean;
  className?: string;
}

export function RollingNumber({
  value,
  suffix = "",
  prefix = "",
  masked = false,
  className,
}: RollingNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });
  const shouldReduceMotion = useReducedMotion();
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, {
    stiffness: 110,
    damping: 20,
    mass: 0.8,
  });
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }
    if (isInView) {
      motionVal.set(value);
    }
  }, [isInView, value, motionVal, shouldReduceMotion]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring]);

  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-baseline tabular-nums transition-all duration-300",
        masked && "blur-xs select-none opacity-60",
        className
      )}
    >
      {prefix}
      <span>{display}</span>
      {suffix}
    </span>
  );
}

/**
 * 2. Sliding Segment — Smoothly sliding active pill using Framer Motion layoutId.
 */
export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
}

interface SlidingSegmentProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
  pillClassName?: string;
  itemClassName?: string;
}

export function SlidingSegment<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
  pillClassName,
  itemClassName,
}: SlidingSegmentProps<T>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none",
              itemClassName
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.05 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
                className={cn("absolute inset-0 -z-10", pillClassName)}
              />
            )}
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * 3. Scroll Reveal — Fade-in & slide-up when entering viewport.
 */
interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 20,
  className,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.05 }
          : { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 4. Back to Top Button — Spring pop & smooth scroll (supports window or custom scroll container).
 */
interface BackToTopButtonProps {
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  threshold?: number;
  className?: string;
  label?: string;
}

export function BackToTopButton({
  scrollContainerRef,
  threshold = 180,
  className,
  label = "Back to top",
}: BackToTopButtonProps) {
  const [visible, setVisible] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const target = scrollContainerRef?.current;
    const onScroll = () => {
      const top = target ? target.scrollTop : window.scrollY;
      setVisible(top > threshold);
    };

    if (target) {
      target.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => target.removeEventListener("scroll", onScroll);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollContainerRef, threshold]);

  const handleClick = () => {
    const target = scrollContainerRef?.current;
    const behavior: ScrollBehavior = shouldReduceMotion ? "auto" : "smooth";
    if (target) {
      target.scrollTo({ top: 0, behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label={label}
          title={label}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 14 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 14 }}
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.1 }
              : { type: "spring", stiffness: 420, damping: 24 }
          }
          className={cn(
            "w-10 h-10 sm:w-11 sm:h-11 bg-[#FACC15] hover:bg-[#EAB308] text-black border-2 border-black dark:border-white shadow-retro-sm flex items-center justify-center cursor-pointer",
            className
          )}
        >
          <ArrowUp className="w-5 h-5 stroke-[2.75]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * 5. Tactile Press Feedback — Subtle scale down on press.
 */
interface TactileFeedbackProps {
  children: ReactNode;
  className?: string;
  scale?: number;
}

export function TactileFeedback({
  children,
  className,
  scale = 0.97,
}: TactileFeedbackProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileTap={shouldReduceMotion ? undefined : { scale }}
      transition={{ duration: 0.1 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 6. Stagger Entrance — Staggered reveal for lists & card grids.
 */
interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = 0.06,
}: StaggerContainerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: shouldReduceMotion
            ? { duration: 0.05 }
            : { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 7. Backdrop Fade — Smooth overlay fade in/out.
 */
export function BackdropFade({
  children,
  onClick,
  className,
}: {
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 8. Modal Pop — Scale + subtle slide entrance/exit.
 */
export function ModalPop({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.05 }
          : { type: "spring", stiffness: 380, damping: 28 }
      }
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 9. Bottom Sheet Slide — Slides up from bottom (ideal for mobile drawers/sheets).
 */
export function BottomSheetSlide({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: "100%" }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: "100%" }}
      transition={
        shouldReduceMotion
          ? { duration: 0.05 }
          : { type: "spring", stiffness: 340, damping: 32 }
      }
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 10. Popover / Speed-Dial Pop — Floating menu & FAB pop animation.
 */
export function PopoverPop({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.85, y: 12 }
      }
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.88, y: 10 }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.05 }
          : { type: "spring", stiffness: 400, damping: 26 }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 11. Dropdown Slide — Slides down smoothly from top.
 */
export function DropdownSlide({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scaleY: 0.96 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scaleY: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scaleY: 0.96 }}
      style={{ transformOrigin: "top" }}
      transition={{ duration: shouldReduceMotion ? 0.05 : 0.18, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 12. Smooth Collapse / Expand — Height & opacity accordion animation.
 */
export function SmoothCollapse({
  isOpen,
  children,
  className,
}: {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.05 }
              : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
          }
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
