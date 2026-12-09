import { useEffect, useRef } from 'react';

interface NodeWebCanvasProps {
  opacity?: 'full' | 'subtle';
  cols?: number;
  rows?: number;
  hoverRadius?: number;
}

interface GraphNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  heat: number;
}

export function NodeWebCanvas({
  opacity = 'full',
  cols = 9,
  rows = 6,
  hoverRadius = 190,
}: NodeWebCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const CURSOR_LINKS = 6;
    let width = 0;
    let height = 0;
    let nodes: GraphNode[] = [];
    let edges: [number, number][] = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let rafId: number | null = null;

    function seeded(i: number) {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function buildGraph() {
      if (!canvas || !ctx) return;
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = [];
      const padX = width * 0.05;
      const padY = height * 0.08;
      const cellW = (width - padX * 2) / (cols - 1);
      const cellH = (height - padY * 2) / (rows - 1);
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jx = (seeded(idx * 2 + 1) - 0.5) * cellW * 0.65;
          const jy = (seeded(idx * 2 + 2) - 0.5) * cellH * 0.65;
          const bx = padX + c * cellW + jx;
          const by = padY + r * cellH + jy;
          nodes.push({ bx, by, x: bx, y: by, heat: 0 });
          idx++;
        }
      }

      const edgeSet = new Set<string>();
      edges = [];
      for (let i = 0; i < nodes.length; i++) {
        const dists: { j: number; d: number }[] = [];
        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue;
          const dx = nodes[i].bx - nodes[j].bx;
          const dy = nodes[i].by - nodes[j].by;
          dists.push({ j, d: dx * dx + dy * dy });
        }
        dists.sort((a, b) => a.d - b.d);
        for (let k = 0; k < 3; k++) {
          const j = dists[k].j;
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (!edgeSet.has(key)) {
            edgeSet.add(key);
            edges.push([i, j]);
          }
        }
      }
    }

    function mixColor(t: number) {
      const r = Math.round(38 + (74 - 38) * t);
      const g = Math.round(38 + (222 - 38) * t);
      const b = Math.round(38 + (128 - 38) * t);
      return `rgb(${r},${g},${b})`;
    }

    function mixNodeColor(t: number) {
      const r = Math.round(34 + (74 - 34) * t);
      const g = Math.round(197 + (222 - 197) * t);
      const b = Math.round(94 + (128 - 94) * t);
      return `rgb(${r},${g},${b})`;
    }

    function step() {
      if (!ctx) return;
      let moving = false;
      const closest: { i: number; dist: number }[] = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        let targetX = n.bx;
        let targetY = n.by;
        let targetHeat = 0;

        if (mouse.active && !prefersReducedMotion) {
          const dx = mouse.x - n.bx;
          const dy = mouse.y - n.by;
          const dist = Math.hypot(dx, dy);
          closest.push({ i, dist });
          if (dist < hoverRadius && dist > 0.001) {
            const strength = 1 - dist / hoverRadius;
            targetX = n.bx + (dx / dist) * (strength * 18);
            targetY = n.by + (dy / dist) * (strength * 18);
            targetHeat = strength;
          }
        }

        n.x += (targetX - n.x) * 0.18;
        n.y += (targetY - n.y) * 0.18;
        n.heat += (targetHeat - n.heat) * 0.18;

        if (
          Math.abs(targetX - n.x) > 0.05 ||
          Math.abs(targetY - n.y) > 0.05 ||
          Math.abs(targetHeat - n.heat) > 0.01
        ) {
          moving = true;
        } else {
          n.x = targetX;
          n.y = targetY;
          n.heat = targetHeat;
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      for (let e = 0; e < edges.length; e++) {
        const a = nodes[edges[e][0]];
        const b = nodes[edges[e][1]];
        const heat = Math.max(a.heat, b.heat);
        ctx.strokeStyle = mixColor(heat);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      if (mouse.active && !prefersReducedMotion && closest.length > 0) {
        closest.sort((a, b) => a.dist - b.dist);
        const count = Math.min(CURSOR_LINKS, closest.length);
        ctx.strokeStyle = '#4ADE80';
        for (let k = 0; k < count; k++) {
          const n = nodes[closest[k].i];
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const size = n.heat > 0.15 ? 7 : 5;
        ctx.fillStyle = mixNodeColor(n.heat);
        ctx.fillRect(Math.round(n.x - size / 2), Math.round(n.y - size / 2), size, size);
      }

      if ((mouse.active && !prefersReducedMotion) || moving) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      schedule();
    };

    const onMouseLeave = () => {
      mouse.active = false;
      schedule();
    };

    const onResize = () => {
      buildGraph();
      step();
    };

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', onResize);

    buildGraph();
    step();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [cols, rows, hoverRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${
        opacity === 'subtle' ? 'opacity-30' : 'opacity-100'
      }`}
    />
  );
}
