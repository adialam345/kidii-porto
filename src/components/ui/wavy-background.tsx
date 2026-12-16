"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef } from "react";
import { createNoise3D } from "simplex-noise";

export const WavyBackground = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth,
  backgroundFill,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.7,
  ...props
}: {
  children?: any;
  className?: string;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  speed?: "slow" | "fast";
  waveOpacity?: number;
  [key: string]: any;
}) => {
  const noise = createNoise3D();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getSpeed = () => {
    switch (speed) {
      case "slow":
        return 0.0008;
      case "fast":
        return 0.0015;
      default:
        return 0.001;
    }
  };

  const waveColors = colors ?? [
    "#7caac2",
    "#2b6684",
    "#1a2328",
    "#4f8eaf",
    "#d9e9f6",
    "#0a3a52",
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    // On mobile, render at 0.2x resolution and skip expensive CSS full-screen blur shader;
    // bilinear upscaling + dual soft strokes produces the same aurora glow with ~95% less GPU load.
    const renderScale = isMobile ? 0.2 : 1;
    let displayW = containerRef.current?.clientWidth || window.innerWidth;
    let displayH = containerRef.current?.clientHeight || window.innerHeight;
    let w = (canvas.width = Math.max(1, Math.floor(displayW * renderScale)));
    let h = (canvas.height = Math.max(1, Math.floor(displayH * renderScale)));
    let nt = 0;
    let animationId: number;
    let isVisible = true;
    let lastFrameTime = 0;
    const minFrameInterval = isMobile ? 40 : 0; // ~25fps on mobile

    if (isMobile) {
      canvas.style.filter = "none";
      (canvas.style as any).webkitFilter = "none";
    }

    const drawWave = (n: number) => {
      if (!ctx) return;
      nt += getSpeed() * (isMobile ? 1.8 : 1);
      const baseLineWidth = (waveWidth || 45) * renderScale;
      const amplitude = 100 * renderScale;
      const step = isMobile ? 4 : 12;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.lineWidth = isMobile ? baseLineWidth * 1.5 : baseLineWidth;
        ctx.strokeStyle = waveColors[i % waveColors.length];
        for (let x = 0; x < w + step; x += step) {
          const y = noise((x / renderScale) / 800, 0.3 * i, nt) * amplitude;
          ctx.lineTo(x, y + h * 0.5);
        }
        ctx.stroke();
        ctx.closePath();
      }
    };

    const render = (now = 0) => {
      if (!ctx || !isVisible) return;
      animationId = requestAnimationFrame(render);
      if (minFrameInterval && now - lastFrameTime < minFrameInterval) return;
      lastFrameTime = now;

      if (backgroundFill) {
        ctx.fillStyle = backgroundFill;
        ctx.globalAlpha = waveOpacity || 0.5;
        ctx.fillRect(0, 0, w, h);
      } else {
        // Keep the canvas background transparent so the page background (#090a0f)
        // and global particles show through seamlessly without a black seam.
        ctx.clearRect(0, 0, w, h);
        ctx.globalAlpha = waveOpacity || 0.5;
      }
      drawWave(5);
    };

    render();

    const handleResize = () => {
      if (!canvas || !ctx) return;
      const nextW = containerRef.current?.clientWidth || window.innerWidth;
      const nextH = containerRef.current?.clientHeight || window.innerHeight;
      // Avoid resetting canvas buffer on small mobile address-bar height shifts while scrolling
      if (nextW !== displayW || Math.abs(nextH - displayH) > 80) {
        displayW = nextW;
        displayH = nextH;
        w = canvas.width = Math.max(1, Math.floor(displayW * renderScale));
        h = canvas.height = Math.max(1, Math.floor(displayH * renderScale));
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isVisible = false;
        cancelAnimationFrame(animationId);
      } else {
        isVisible = true;
        render();
      }
    };

    // Pause canvas animation loop when hero component is scrolled out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!isVisible) {
            isVisible = true;
            render();
          }
        } else {
          isVisible = false;
          cancelAnimationFrame(animationId);
        }
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "min-h-screen w-full flex flex-col items-center justify-center relative overflow-x-clip",
        containerClassName
      )}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <canvas
          className="wavy-canvas absolute inset-0 w-full h-full pointer-events-none"
          ref={canvasRef}
          id="canvas"
          style={{
            filter: `blur(${blur}px)`,
            WebkitFilter: `blur(${blur}px)`,
            transform: "translateZ(0)",
            maskImage: "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
          }}
        ></canvas>
      </div>
      <div className={cn("relative z-10 w-full", className)} {...props}>
        {children}
      </div>
    </div>
  );
};

