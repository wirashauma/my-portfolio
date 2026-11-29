'use client';

import { useEffect, useRef, useState } from 'react';

interface TypewriterHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  speedMs?: number;
  delayMs?: number;
}

/**
 * TypewriterHeading
 * Types out heading text character-by-character when scrolled into view,
 * while reserving final text dimensions to prevent layout shift (0 CLS).
 */
export function TypewriterHeading({
  text,
  as: Tag = 'h2',
  className = '',
  speedMs = 28,
  delayMs = 0,
}: TypewriterHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [typingState, setTypingState] = useState({ target: text, count: 0 });

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      const raf = requestAnimationFrame(() => setHasEnteredView(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredView) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const raf = requestAnimationFrame(() => {
        setTypingState({ target: text, count: text.length });
      });
      return () => cancelAnimationFrame(raf);
    }

    const stepMs = Math.max(14, Math.min(speedMs, Math.floor(850 / Math.max(text.length, 1))));
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const timeoutId = setTimeout(() => {
      let current = 0;
      intervalId = setInterval(() => {
        current += 1;
        setTypingState({ target: text, count: current });
        if (current >= text.length && intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }, stepMs);
    }, delayMs);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [hasEnteredView, text, speedMs, delayMs]);

  const currentCount = typingState.target === text ? typingState.count : 0;
  const displayedText = hasEnteredView ? text.slice(0, currentCount) : '';
  const isTyping = hasEnteredView && currentCount < text.length;

  return (
    <Tag ref={headingRef} className={`relative ${className}`} aria-label={text}>
      <span className="invisible select-none" aria-hidden="true">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {displayedText}
        {isTyping && (
          <span className="inline-block w-[2px] h-[0.85em] ml-0.5 align-baseline bg-current animate-pulse" />
        )}
      </span>
    </Tag>
  );
}
