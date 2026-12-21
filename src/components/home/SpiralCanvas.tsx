"use client";

import { useEffect, useRef } from "react";

const CELLS = 40;

interface SpiralCanvasProps {
    primary: string;
    secondary: string;
    className?: string;
}

function draw(ctx: CanvasRenderingContext2D, size: number, primary: string, secondary: string, t: number) {
    const cell = size / CELLS;
    ctx.clearRect(0, 0, size, size);

    // One path per colour keeps this at two fills per frame.
    for (const positive of [true, false]) {
        ctx.fillStyle = positive ? primary : secondary;
        ctx.beginPath();
        for (let i = 0; i < CELLS; i++) {
            for (let j = 0; j < CELLS; j++) {
                const dx = i - CELLS / 2;
                const dy = j - CELLS / 2;
                const v = Math.sin(Math.hypot(dx, dy) * 0.6 - t * 2 + Math.atan2(dy, dx) * 3);
                if (v > 0 !== positive) continue;
                const x = (i + 0.5) * cell;
                const y = (j + 0.5) * cell;
                const r = cell * 0.4 * (0.3 + Math.abs(v));
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, Math.PI * 2);
            }
        }
        ctx.fill();
    }
}

/** Phase comes from the page clock, so stacked copies stay in sync. */
export default function SpiralCanvas({ primary, secondary, className }: SpiralCanvasProps) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let frame = 0;
        let size = 0;

        const paint = () => draw(ctx, size, primary, secondary, still ? 0 : (performance.now() / 1000) * 0.9);
        const loop = () => {
            paint();
            frame = requestAnimationFrame(loop);
        };

        const resize = new ResizeObserver(() => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            size = canvas.clientWidth;
            canvas.width = canvas.height = Math.round(size * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            paint();
        });
        resize.observe(canvas);

        const visibility = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting && !still) loop();
        });
        visibility.observe(canvas);

        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            visibility.disconnect();
        };
    }, [primary, secondary]);

    return <canvas ref={ref} className={className} aria-hidden="true" />;
}
