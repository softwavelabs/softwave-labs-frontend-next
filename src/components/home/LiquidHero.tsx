"use client";

import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDrag } from "@use-gesture/react";
import { getColorsByIndex } from "@/components/theme/Colors";
import { useThemeStore } from "@/store/themeStore";
import type { DeviceColors } from "@/app/types/colors";
import styles from "./home.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const TENSION = 170;
const FRICTION = 26;
const MASS = 3;

/** w: straight edge, x: how far the bulge sticks out of it, y: height of the bulge's peak. */
type Wave = { w: number; x: number; y: number };
const AXES = ["w", "x", "y"] as const;

/** Phones get a smaller wave, so it fits beside the spiral. */
const scaleOf = (width: number) => (width < 768 ? 0.6 : 1);

/** How far the wave reaches above and below its peak. */
const reachOf = (x: number, scale: number) => 200 * scale + x * 0.5;

function wavePath({ w, x, y }: Wave, width: number, height: number) {
    const scale = scaleOf(width);
    const reach = reachOf(x, scale);
    const curve = reach - 60 * scale;
    const end = y + reach;
    // At rest the thin edge tapers away below the wave instead of running into the next section.
    const bottom = w <= 10 ? 0 : w;
    return `path("M0,${height}H0V0h${w}v${y - reach}c0,${curve},${x},${curve},${x},${reach}S${w},${y},${w},${end}C${w},${end + 40},${bottom},${end + 40},${bottom},${end + 80}V${height}z")`;
}

interface LiquidHeroProps {
    /** Number of slides; with one there is nothing to swipe to. */
    count: number;
    swipeLabel: string;
    /** Rendered twice: the live slide, and the next one behind the wave. */
    children: (slide: number, theme: DeviceColors) => ReactNode;
}

export default function LiquidHero({ count, swipeLabel, children }: LiquidHeroProps) {
    const index = useThemeStore((s) => s.activeIndex) % count;
    const setActiveIndex = useThemeStore((s) => s.setActiveIndex);
    const nextIndex = (index + 1) % count;
    const next = getColorsByIndex(nextIndex);
    const swipeable = count > 1;

    // Client-only, so the served HTML has a single copy of the headline.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const showWave = mounted && swipeable;

    const heroRef = useRef<HTMLElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLButtonElement>(null);
    const pos = useRef<Wave>({ w: 0, x: 0, y: 0 });
    const vel = useRef<Wave>({ w: 0, x: 0, y: 0 });
    const target = useRef<Wave>({ w: 0, x: 0, y: 0 });
    const frame = useRef(0);
    const advancing = useRef(false);

    const rest = useCallback((): Wave => {
        const hero = heroRef.current!;
        const { clientWidth: width, clientHeight: height } = hero;
        const scale = scaleOf(width);
        const phone = width < 768;
        const x = phone ? 34 : 48;
        let y = height * 0.58;
        if (phone) {
            // Peak level with the middle of the live slide's spiral.
            const spiral = hero.querySelector("canvas")?.getBoundingClientRect();
            if (spiral) y = spiral.top + spiral.height / 2 - hero.getBoundingClientRect().top;
        }
        // Keep the whole wave inside the hero, or its edge shows against the next section.
        const reach = reachOf(x, scale);
        y = Math.min(Math.max(y, reach), height - reach - 88);
        if (handleRef.current) handleRef.current.style.top = `${y}px`;
        return { w: phone ? 4 : 5, x, y };
    }, []);

    const paint = useCallback(() => {
        const hero = heroRef.current;
        if (!hero || !overlayRef.current) return;
        overlayRef.current.style.clipPath = wavePath(pos.current, hero.clientWidth, hero.clientHeight);
    }, []);

    const run = useCallback(() => {
        cancelAnimationFrame(frame.current);
        let last = performance.now();

        const step = (now: number) => {
            // Fixed small steps keep the spring stable when frames are dropped.
            let left = Math.max(0, Math.min(now - last, 64)) / 1000;
            last = now;
            while (left > 0) {
                const dt = Math.min(left, 0.004);
                for (const k of AXES) {
                    const force = -TENSION * (pos.current[k] - target.current[k]) - FRICTION * vel.current[k];
                    vel.current[k] += (force / MASS) * dt;
                    pos.current[k] += vel.current[k] * dt;
                }
                left -= dt;
            }
            paint();

            if (advancing.current && pos.current.w >= heroRef.current!.clientWidth) {
                setActiveIndex(nextIndex);
                return;
            }
            const moving = AXES.some(
                (k) => Math.abs(pos.current[k] - target.current[k]) > 0.1 || Math.abs(vel.current[k]) > 0.1
            );
            if (moving) frame.current = requestAnimationFrame(step);
        };
        frame.current = requestAnimationFrame(step);
    }, [nextIndex, paint, setActiveIndex]);

    // The new theme is now the live layer: tuck the wave back in before the browser paints.
    useIsoLayoutEffect(() => {
        advancing.current = false;
        handleRef.current?.removeAttribute("data-hidden");
        target.current = rest();
        pos.current = { w: 0, x: 0, y: target.current.y };
        vel.current = { w: 0, x: 0, y: 0 };
        paint();
        run();

        const resize = new ResizeObserver(() => {
            if (advancing.current) {
                target.current.w = heroRef.current!.clientWidth * 1.05;
                return;
            }
            target.current = rest();
            pos.current.y = target.current.y;
            paint();
            run();
        });
        resize.observe(heroRef.current!);
        return () => {
            resize.disconnect();
            cancelAnimationFrame(frame.current);
        };
    }, [index, showWave, paint, rest, run]);

    const advance = () => {
        if (advancing.current) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setActiveIndex(nextIndex);
            return;
        }
        advancing.current = true;
        handleRef.current?.setAttribute("data-hidden", "");
        target.current = { w: heroRef.current!.clientWidth * 1.05, x: 0, y: pos.current.y };
        run();
    };

    const bind = useDrag(
        ({ down, movement: [mx], xy: [, y], velocity: [vx], direction: [dx], tap }) => {
            if (advancing.current || tap) return;
            const hero = heroRef.current!;
            if (down) {
                cancelAnimationFrame(frame.current);
                handleRef.current?.setAttribute("data-hidden", "");
                pos.current = {
                    w: 10,
                    x: Math.max(mx, 0) + 60,
                    y: y - hero.getBoundingClientRect().top,
                };
                vel.current = { w: 0, x: 0, y: 0 };
                paint();
            } else if (mx > hero.clientWidth / 3 || (mx > 40 && dx > 0 && vx > 0.8)) {
                advance();
            } else {
                handleRef.current?.removeAttribute("data-hidden");
                target.current = rest();
                run();
            }
        },
        { axis: "x", filterTaps: true, enabled: swipeable }
    );

    return (
        <section ref={heroRef} className={styles.hero} onDragStart={(e) => e.preventDefault()} {...bind()}>
            <div className={styles.layer}>{children(index, getColorsByIndex(index))}</div>
            {showWave && (
                <div
                    ref={overlayRef}
                    className={`${styles.layer} ${styles.overlay}`}
                    style={{ clipPath: "inset(0 100% 0 0)" }}
                    aria-hidden="true"
                    inert
                >
                    {children(nextIndex, next)}
                </div>
            )}
            {swipeable && (
                <button
                    ref={handleRef}
                    type="button"
                    className={styles.handle}
                    style={{ color: next.text }}
                    onClick={advance}
                    aria-label={swipeLabel}
                    title={swipeLabel}
                >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                        <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.75" />
                    </svg>
                </button>
            )}
        </section>
    );
}
