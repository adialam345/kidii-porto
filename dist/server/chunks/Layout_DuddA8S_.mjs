import { e as createAstro, f as createComponent, h as addAttribute, n as renderHead, k as renderComponent, o as renderSlot, r as renderTemplate } from './astro/server_DA5Sgb9R.mjs';
import 'piccolore';
/* empty css                         */
import { useEffect } from 'react';
import Lenis from 'lenis';

function SmoothScroll() {
  useEffect(() => {
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis = null;
    let animationFrameId = 0;
    if (!isTouchDevice && !prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1
      });
      const raf = (time) => {
        if (!document.hidden && lenis) {
          lenis.raf(time);
        }
        animationFrameId = requestAnimationFrame(raf);
      };
      animationFrameId = requestAnimationFrame(raf);
    }
    const handleAnchorClick = (e) => {
      const target = e.target;
      const anchor = target?.closest("a");
      if (anchor) {
        const href = anchor.getAttribute("href");
        if (href && href.startsWith("#") && href.length > 1) {
          const targetEl = document.querySelector(href);
          if (targetEl) {
            e.preventDefault();
            e.stopPropagation();
            if (lenis) {
              lenis.scrollTo(targetEl, {
                offset: -40,
                duration: 1.5,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
              });
            } else {
              const top = targetEl.getBoundingClientRect().top + window.scrollY - 40;
              window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
            }
          }
        }
      }
    };
    document.addEventListener("click", handleAnchorClick, true);
    return () => {
      document.removeEventListener("click", handleAnchorClick, true);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      lenis?.destroy();
    };
  }, []);
  return null;
}

const $$Astro = createAstro("https://kidiepie.web.id");
const $$Layout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Layout;
  const {
    title = "Adi Alam | Portfolio",
    description = "Personal portfolio website"
  } = Astro2.props;
  return renderTemplate`<html lang="en" class="dark"> <head><meta charset="UTF-8"><meta name="description"${addAttribute(description, "content")}><meta name="viewport" content="width=device-width, initial-scale=1.0"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="generator"${addAttribute(Astro2.generator, "content")}><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">${renderHead()}</head> <body class="bg-[#090a0f] text-white font-sans antialiased selection:bg-purple-500 selection:text-white relative overflow-x-clip min-h-screen"> <!-- Ambient backdrop glow --> <div class="fixed inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] pointer-events-none z-0"></div> ${renderComponent($$result, "SmoothScroll", SmoothScroll, { "client:load": true, "client:component-hydration": "load", "client:component-path": "F:/Portofolio-NextJS-Acernity/src/components/smooth-scroll", "client:component-export": "SmoothScroll" })} ${renderSlot($$result, $$slots["default"])} </body></html>`;
}, "F:/Portofolio-NextJS-Acernity/src/layouts/Layout.astro", void 0);

export { $$Layout as $ };
