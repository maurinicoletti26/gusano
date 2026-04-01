"use client";

import { useEffect, useRef } from "react";

interface WormProps {
  name: string;
}

export default function Worm({ name }: WormProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const NUM_SEGMENTS = 24;
    const SEGMENT_DIST = 18;

    const mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", onMouseMove);

    const segments = Array.from({ length: NUM_SEGMENTS }, (_, i) => ({
      x: canvas.width / 2 - i * SEGMENT_DIST,
      y: canvas.height / 2,
    }));

    let rafId: number;

    function update() {
      segments[0].x += (mouse.x - segments[0].x) * 0.18;
      segments[0].y += (mouse.y - segments[0].y) * 0.18;

      for (let i = 1; i < NUM_SEGMENTS; i++) {
        const prev = segments[i - 1];
        const curr = segments[i];
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const dist = Math.hypot(dx, dy);
        if (dist > SEGMENT_DIST) {
          const ratio = (dist - SEGMENT_DIST) / dist;
          curr.x -= dx * ratio;
          curr.y -= dy * ratio;
        }
      }
    }

    function draw() {
      ctx.fillStyle = "#0a0a0f";
      ctx.fillRect(0, 0, canvas!.width, canvas!.height);

      // Body segments back to front
      for (let i = NUM_SEGMENTS - 1; i >= 0; i--) {
        const t = i / (NUM_SEGMENTS - 1);
        const radius = 14 - t * 7;
        const r = Math.round(60 + (1 - t) * 60);
        const g = Math.round(180 + (1 - t) * 60);
        const b = Math.round(30 + (1 - t) * 20);

        const grad = ctx.createRadialGradient(
          segments[i].x - radius * 0.3,
          segments[i].y - radius * 0.3,
          radius * 0.1,
          segments[i].x,
          segments[i].y,
          radius
        );
        grad.addColorStop(0, `rgba(${r + 60},${g + 40},${b + 40},1)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0.9)`);

        ctx.beginPath();
        ctx.arc(segments[i].x, segments[i].y, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.shadowColor = "rgba(80,220,60,0.3)";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Eyes
      const head = segments[0];
      const neck = segments[1];
      const angle = Math.atan2(head.y - neck.y, head.x - neck.x);
      const eyeDist = 6;

      for (const side of [-1, 1]) {
        const ex =
          head.x +
          Math.cos(angle + (side * Math.PI) / 2) * eyeDist -
          Math.cos(angle) * 2;
        const ey =
          head.y +
          Math.sin(angle + (side * Math.PI) / 2) * eyeDist -
          Math.sin(angle) * 2;

        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
          ex + Math.cos(angle) * 1.5,
          ey + Math.sin(angle) * 1.5,
          2.5,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "#111";
        ctx.fill();
      }

      // Name label near head
      ctx.save();
      ctx.font = "bold 14px monospace";
      ctx.fillStyle = "rgba(120,255,100,0.9)";
      ctx.shadowColor = "rgba(80,220,60,0.6)";
      ctx.shadowBlur = 10;
      const labelX = head.x + Math.cos(angle) * 28;
      const labelY = head.y + Math.sin(angle) * 28 - 16;
      ctx.fillText(name, labelX, labelY);
      ctx.restore();
    }

    function loop() {
      update();
      draw();
      rafId = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
    };
  }, [name]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full"
      aria-label={`Worm named ${name}`}
    />
  );
}
