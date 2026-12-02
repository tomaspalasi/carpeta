import { useEffect, useRef, useState } from "react";
import { acquireRenderer, createScene, type SceneSpec } from "./matts-scenes";

export default function MattsScene({ spec, fallback }: { spec: SceneSpec; fallback: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = stage.current;
    const canvas = output.current;
    const ctx = canvas?.getContext("2d");
    if (!element || !canvas || !ctx) return;

    let render: ReturnType<typeof acquireRenderer>;
    let project: ReturnType<typeof createScene>;
    try {
      render = acquireRenderer();
      project = createScene(spec);
    } catch {
      return;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let progress: number | undefined;
    let previousTime = 0;
    let lastDrawn = -1;
    let lastWidth = 0, lastHeight = 0;
    let first = true;
    function draw(now: number) {
      frame = 0;
      if (!element || !canvas || !ctx) return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || rect.bottom < -30 || rect.top > innerHeight + 30) {
        progress = undefined;
        return;
      }
      const travel = Math.min(innerHeight * .44, rect.height * .83);
      const target = motion.matches ? 1 : Math.max(0, Math.min(1, (innerHeight * .93 - rect.top) / travel));
      const delta = Math.min(50, Math.max(0, now - previousTime));
      previousTime = now;
      progress = progress === undefined || motion.matches
        ? target : progress + (target - progress) * (1 - Math.exp(-delta / 105));
      const settled = Math.abs(target - progress) < .001;
      if (settled) progress = target;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const w = Math.min(1500, Math.round(rect.width * dpr));
      const h = Math.round(w * rect.height / rect.width);
      const resized = w !== lastWidth || h !== lastHeight;
      if (!resized && lastDrawn === progress) {
        if (!settled) frame = requestAnimationFrame(draw);
        return;
      }
      lastDrawn = progress;
      if (resized) {
        canvas.width = lastWidth = w;
        canvas.height = lastHeight = h;
        project.camera.aspect = w / h;
        project.camera.updateProjectionMatrix();
      }
      const renderer = render.renderer;
      const gpu = renderer.domElement;
      if (gpu.width !== w || gpu.height !== h) renderer.setSize(w, h, false);
      project.update(progress);
      renderer.render(project.scene, project.camera);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(gpu, 0, 0);
      if (first) { first = false; setReady(true); }
      if (!settled) frame = requestAnimationFrame(draw);
    }
    const queue = () => {
      if (!frame) {
        previousTime = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const resize = new ResizeObserver(queue);
    resize.observe(element);
    window.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      motion.removeEventListener("change", queue);
      project.dispose();
      render.release();
    };
  }, [spec]);

  return (
    <div ref={stage} className="matts-3d-stage" role="img" aria-label={spec.lines.join(" ")}>
      {!ready && <img src={fallback} alt="" aria-hidden="true" loading="lazy" className="matts-3d-fallback" />}
      <canvas ref={output} aria-hidden="true" />
    </div>
  );
}
