import { useEffect, useRef } from 'react';

export default function ParticleNetwork({
  particleCount = 90,
  linkDistance = 125,
  mouseRadius = 160,
  repelForce = 0.5,
  className = '',
  style = {},
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let particles: Array<{ x: number; y: number; vx: number; vy: number; r: number }> = [];
    const mouse: { x: number | null; y: number | null; active: boolean } = { x: null, y: null, active: false };
    let width = 0, height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      particles = Array.from({ length: particleCount }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 0.4 + 0.4) * 0.6;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1 + Math.random() * 1.2, // Small crisp dots
        };
      });
    }

    function update() {
      for (const p of particles) {
        if (mouse.active && repelForce > 0 && mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouseRadius && dist > 0.01) {
            const force = (mouseRadius - dist) / mouseRadius;
            p.vx += (dx / dist) * force * repelForce;
            p.vy += (dy / dist) * force * repelForce;
          }
        }
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 1.4) { p.vx = (p.vx / sp) * 1.4; p.vy = (p.vy / sp) * 1.4; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) { p.vx *= -1; p.x = Math.max(0, Math.min(width, p.x)); }
        if (p.y < 0 || p.y > height) { p.vy *= -1; p.y = Math.max(0, Math.min(height, p.y)); }
      }
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Orange links between particles
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkDistance) {
            const alpha = 1 - dist / linkDistance;
            ctx.strokeStyle = `rgba(245, 158, 11, ${alpha * 0.65})`; // Orange web lines
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Links to cursor
      if (mouse.active && mouse.x !== null && mouse.y !== null) {
        for (const p of particles) {
          const dist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (dist < mouseRadius) {
            const alpha = 1 - dist / mouseRadius;
            ctx.strokeStyle = `rgba(245, 158, 11, ${alpha * 0.95})`; // Orange cursor web links
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // Small orange particles
      ctx.fillStyle = 'rgba(245, 158, 11, 0.95)';
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      update();
      draw();
      raf = requestAnimationFrame(loop);
    }

    function onMove(e: MouseEvent) {
      const rect = canvas?.getBoundingClientRect();
      if (!rect) return;
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    }
    function onLeave() { mouse.active = false; mouse.x = null; mouse.y = null; }
    function onTouch(e: TouchEvent) {
      const rect = canvas?.getBoundingClientRect();
      if (!rect || !e.touches[0]) return;
      const t = e.touches[0];
      mouse.x = t.clientX - rect.left;
      mouse.y = t.clientY - rect.top;
      mouse.active = true;
    }

    resize();
    seed();
    loop();

    window.addEventListener('resize', resize);
    const parent = canvas.parentElement;
    parent?.addEventListener('mousemove', onMove as EventListener);
    parent?.addEventListener('mouseleave', onLeave);
    parent?.addEventListener('touchmove', onTouch as EventListener, { passive: true });
    parent?.addEventListener('touchend', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      parent?.removeEventListener('mousemove', onMove as EventListener);
      parent?.removeEventListener('mouseleave', onLeave);
      parent?.removeEventListener('touchmove', onTouch as EventListener);
      parent?.removeEventListener('touchend', onLeave);
    };
  }, [particleCount, linkDistance, mouseRadius, repelForce]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, ...style }}
    />
  );
}
