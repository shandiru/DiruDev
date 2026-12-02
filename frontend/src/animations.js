import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Change these values to adjust the overall animation pace.
export const CONFIG = { duration: 1.15, stagger: 0.09, ease: "expo.out", scrollDuration: 1.2, drift: 16, tilt: 5, grain: true, cursor: true, horizontalScroll: true };
gsap.registerPlugin(ScrollTrigger);

export function useAnimations() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    let disposed = false, cleanup = () => {};
    const start = () => {
      if (disposed) return;
      const context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const listeners = [];
          const on = (el, type, fn, options) => { el.addEventListener(type, fn, options); listeners.push(() => el.removeEventListener(type, fn, options)); };
          // Smooth scrolling and synchronized ScrollTrigger updates.
          const lenis = new Lenis({ duration: CONFIG.scrollDuration, smoothWheel: true });
          const tick = (time) => lenis.raf(time * 1000);
          gsap.ticker.lagSmoothing(0); gsap.ticker.add(tick); lenis.on("scroll", ScrollTrigger.update);
          listeners.push(() => { gsap.ticker.remove(tick); lenis.destroy(); });

          // Opening title: generated only when animation can actually run.
          let first = false;
          try { first = pathname === "/" && !sessionStorage.getItem("diru-cinema-seen"); if (first) sessionStorage.setItem("diru-cinema-seen", "1"); } catch { /* storage unavailable */ }
          const curtain = document.createElement("div"); curtain.className = "cinema-opening"; curtain.setAttribute("aria-hidden", "true");
          if (first) { curtain.innerHTML = '<div class="cinema-opening-half cinema-opening-top"></div><div class="cinema-opening-half cinema-opening-bottom"></div><div class="cinema-title"><span class="cinema-line"></span><span class="cinema-name">DIRU.</span></div>'; document.body.appendChild(curtain); }
          listeners.push(() => curtain.remove());
          if (CONFIG.grain && window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) { document.documentElement.classList.add("cinema-grain"); listeners.push(() => document.documentElement.classList.remove("cinema-grain")); }
          const lines = gsap.utils.toArray(".hero-line > span");
          const details = gsap.utils.toArray(".hero-kicker, .hero-intro, .hero-actions, .hero-aside, .hero-bottomline");
          gsap.set(lines, { yPercent: 110, rotationX: -12, filter: "blur(12px)", transformPerspective: 900 }); gsap.set(details, { y: 18, opacity: 0 });
          const intro = gsap.timeline({ defaults: { ease: CONFIG.ease } });
          if (first) {
            intro.fromTo(curtain.querySelector(".cinema-line"), { scaleX: 0 }, { scaleX: 1, duration: .45 })
              .fromTo(curtain.querySelector(".cinema-name"), { opacity: 0, scaleX: 1.15 }, { opacity: 1, scaleX: 1, duration: .6 }, "<.15")
              .to(curtain.querySelector(".cinema-title"), { opacity: 0, duration: .25 }, ">.15")
              .to(curtain.querySelector(".cinema-opening-top"), { yPercent: -100, duration: .75, ease: "power4.inOut" })
              .to(curtain.querySelector(".cinema-opening-bottom"), { yPercent: 100, duration: .75, ease: "power4.inOut", onComplete: () => curtain.remove() }, "<");
          }
          intro.fromTo(".site-header", { yPercent: -100 }, { yPercent: 0, duration: .8 }, first ? 1.35 : 0);
          intro.to(lines, { yPercent: 0, rotationX: 0, filter: "blur(0px)", duration: CONFIG.duration, stagger: CONFIG.stagger }, first ? 1.45 : 0);
          intro.to(details, { y: 0, opacity: 1, duration: .9, stagger: CONFIG.stagger }, "<.25");

          // Reveal on entry, including asynchronously loaded projects and posts.
          const seen = new WeakSet();
          const reveal = (selector, from, batch = false) => {
            const targets = gsap.utils.toArray(selector).filter((el) => !seen.has(el)); targets.forEach((el) => seen.add(el));
            const play = (els) => gsap.fromTo(els, from, { y: 0, opacity: 1, rotateX: 0, rotateY: 0, clipPath: "inset(0% 0% 0% 0%)", duration: CONFIG.duration, stagger: CONFIG.stagger, ease: CONFIG.ease, overwrite: "auto" });
            if (batch && targets.length) ScrollTrigger.batch(targets, { start: "top 85%", once: true, onEnter: play });
            else targets.forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => play(el) }));
          };
          const refreshContent = () => {
            reveal(".section-intro h2, .process-sticky h2, .about-copy h2, .section-heading, .contact-top h2", { y: 25, opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
            reveal(".service-card, .skills-grid > div, .process-step, .experience-row, .post-card, .proof-items p", { y: 35, opacity: 0, rotateX: -4, rotateY: -7, clipPath: "inset(0% 0% 100% 0%)", transformPerspective: 900 }, true);
            reveal(".section-intro-copy, .case-copy, .about-image-wrap, .about-prose, .contact-form-panel, .contact-top > p, .contact-email, .contact-links, .site-footer", { y: 24, opacity: 0 });
            gsap.utils.toArray(".case-visual").filter((el) => !seen.has(el)).forEach((el) => {
              seen.add(el);
              ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: CONFIG.duration, ease: CONFIG.ease }) });
              const art = el.querySelector(".case-art");
              if (art && window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) gsap.fromTo(art, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
            });
            ScrollTrigger.refresh();
          };
          refreshContent();
          let frame = 0;
          const observer = new MutationObserver((records) => { if (records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.(".case-row, #blog, .post-card") || n.querySelector?.(".case-row, .post-card"))))) { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => context.add(refreshContent)); } });
          const main = document.querySelector("main"); if (main) observer.observe(main, { childList: true, subtree: true });
          listeners.push(() => { observer.disconnect(); cancelAnimationFrame(frame); });

          // Numeric claims, tech marquee, header and progress.
          document.querySelectorAll(".hero-stat-number, .proof-items strong").forEach((el) => {
            el.classList.add("cinema-stat"); listeners.push(() => el.classList.remove("cinema-stat", "cinema-stat-shown"));
            const match = el.textContent.trim().match(/^(\d+)(\+?)$/); if (!match) return;
            const value = { n: 0 };
            ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => { el.classList.add("cinema-stat-shown"); gsap.to(value, { n: Number(match[1]), duration: 1.1, ease: CONFIG.ease, onUpdate: () => { if (el.querySelector("i")) el.firstChild.nodeValue = String(Math.round(value.n)); else el.textContent = `${Math.round(value.n)}${match[2]}`; } }); } });
          });
          const track = document.querySelector(".tech-track");
          if (track) {
            const loop = gsap.to(track, { xPercent: -50, duration: 48, repeat: -1, ease: "none" });
            on(track, "mouseenter", () => loop.pause()); on(track, "mouseleave", () => loop.play());
            ScrollTrigger.create({ onUpdate: (self) => { if (!loop.paused()) { const direction = self.direction < 0 ? -1 : 1; gsap.to(loop, { timeScale: direction * (1 + Math.min(2, Math.abs(self.getVelocity()) / 1500)), duration: .4, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: direction, duration: 1 }) }); gsap.to(track, { skewX: gsap.utils.clamp(-6, 6, self.getVelocity() / 500), duration: .8, overwrite: true, onComplete: () => gsap.to(track, { skewX: 0, duration: 1 }) }); } } });
          }
          const header = document.querySelector(".site-header"), progress = document.querySelector(".scroll-progress-bar"); let previous = window.scrollY;
          const scroll = () => { const y = window.scrollY; header?.classList.toggle("motion-scrolled", y > 40); if (header && !header.querySelector('[aria-expanded="true"]')) header.classList.toggle("nav-hidden", y > 72 && y > previous + 3); previous = y; const max = document.documentElement.scrollHeight - window.innerHeight; if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`; };
          on(window, "scroll", scroll, { passive: true }); scroll();
          document.querySelectorAll('a[href^="#"]').forEach((link) => on(link, "click", (e) => { const hash = link.getAttribute("href"), target = hash === "#top" ? 0 : document.getElementById(hash.slice(1)); if (target === 0 || target) { e.preventDefault(); lenis.scrollTo(target, { offset: -64 }); } }));
          media.add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", () => {
            if (!document.querySelector(".hero-section")) return;
            gsap.to(".hero-grid, .hero-orbit", { y: -40, ease: "none", scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: 1 } });
            gsap.to(".hero-layout", { scale: 1.08, opacity: .45, ease: "none", scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: 1 } });
          });

          const cta = document.querySelector(".contact-top h2");
          if (cta) gsap.fromTo(cta, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".contact-section", start: "top bottom", end: "top 35%", scrub: 1 } });

          // The existing process statement becomes a scroll-lit sentence, retaining its accessible text.
          const statement = document.querySelector(".process-sticky > p:last-child");
          if (statement && statement.childNodes.length === 1 && statement.firstChild.nodeType === Node.TEXT_NODE) {
            const original = statement.textContent; statement.setAttribute("aria-label", original);
            statement.textContent = "";
            const words = original.split(/(\s+)/).map((word) => { const span = document.createElement("span"); span.textContent = word; span.setAttribute("aria-hidden", "true"); statement.appendChild(span); return span; }).filter((span) => span.textContent.trim());
            gsap.fromTo(words, { opacity: .2 }, { opacity: 1, stagger: .12, ease: "none", scrollTrigger: { trigger: ".process-section", start: "top 65%", end: "bottom 65%", scrub: 1 } });
            listeners.push(() => { statement.textContent = original; statement.removeAttribute("aria-label"); });
          }
          const refresh = () => ScrollTrigger.refresh(); on(window, "load", refresh); on(window, "resize", refresh);
          document.querySelectorAll("main img").forEach((img) => { if (!img.complete) on(img, "load", refresh, { once: true }); });

          // Desktop-only project rail, with keyboard focus synchronized to scroll.
          media.add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", () => {
            if (!CONFIG.horizontalScroll) return undefined;
            const inner = document.querySelector(".work-inner"), list = inner?.querySelector(".case-list");
            if (!inner || !list) return undefined;
            let rail;
            const setup = () => {
              rail?.scrollTrigger?.kill(); rail?.kill(); list.classList.remove("cinema-rail"); gsap.set(list, { clearProps: "transform" });
              if (list.children.length < 2 || window.innerHeight < 700) return;
              list.classList.add("cinema-rail");
              if (inner.offsetHeight > window.innerHeight - 30) { list.classList.remove("cinema-rail"); return; }
              const distance = () => Math.max(0, list.scrollWidth - inner.clientWidth);
              rail = gsap.to(list, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: inner, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true } });
              ScrollTrigger.refresh();
            };
            setup();
            let pending = 0; const watch = new MutationObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(setup); }); watch.observe(list, { childList: true });
            const focus = (event) => { const row = event.target.closest(".case-row"); if (!row || !rail?.scrollTrigger) return; const max = Math.max(1, list.scrollWidth - inner.clientWidth), ratio = Math.min(1, Math.max(0, row.offsetLeft / max)); lenis.scrollTo(rail.scrollTrigger.start + ratio * (rail.scrollTrigger.end - rail.scrollTrigger.start), { immediate: true }); };
            list.addEventListener("focusin", focus);
            return () => { watch.disconnect(); cancelAnimationFrame(pending); list.removeEventListener("focusin", focus); rail?.scrollTrigger?.kill(); rail?.kill(); gsap.set(list, { clearProps: "transform" }); list.classList.remove("cinema-rail"); };
          });

          // Cursor, glow, magnetic buttons and card tilt on fine pointers only.
          media.add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", () => {
            const cursor = document.createElement("div"); cursor.className = "motion-cursor"; cursor.innerHTML = '<span></span><i></i>'; cursor.setAttribute("aria-hidden", "true"); if (CONFIG.cursor) { document.body.appendChild(cursor); document.documentElement.classList.add("motion-pointer"); }
            const dot = cursor.querySelector("span"), ring = cursor.querySelector("i");
            const dx = gsap.quickTo(dot, "x", { duration: .12 }), dy = gsap.quickTo(dot, "y", { duration: .12 }), rx = gsap.quickTo(ring, "x", { duration: .45, ease: CONFIG.ease }), ry = gsap.quickTo(ring, "y", { duration: .45, ease: CONFIG.ease });
            const move = (e) => { cursor.classList.add("is-visible"); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); document.documentElement.style.setProperty("--cursor-x", `${e.clientX}px`); document.documentElement.style.setProperty("--cursor-y", `${e.clientY}px`); document.documentElement.classList.add("has-cursor-glow");
              const hero = document.querySelector(".hero-section"), main = document.querySelector(".hero-main"), grid = document.querySelector(".hero-grid");
              if (hero && hero.getBoundingClientRect().bottom > 0) { const x = (e.clientX / window.innerWidth - .5) * CONFIG.drift, y = (e.clientY / window.innerHeight - .5) * CONFIG.drift; if (main) gsap.to(main, { x, y, duration: 1.2, ease: CONFIG.ease, overwrite: "auto" }); if (grid) gsap.to(grid, { x: -x * .5, duration: 1.2, ease: CONFIG.ease, overwrite: "auto" }); }
            };
            const over = (e) => cursor.classList.toggle("is-active", !!e.target.closest("a, button, summary, input, textarea, select"));
            const leave = () => { cursor.classList.remove("is-visible"); document.documentElement.classList.remove("has-cursor-glow"); };
            window.addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerover", over); window.addEventListener("pointerleave", leave);
            const interactions = [];
            document.querySelectorAll(".magnetic, .service-card, .case-visual, .skills-grid > div").forEach((el) => {
              const magnetic = el.classList.contains("magnetic");
              const motion = (e) => { const r = el.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5; if (!magnetic) { el.style.setProperty("--spot-x", `${(x + .5) * 100}%`); el.style.setProperty("--spot-y", `${(y + .5) * 100}%`); el.classList.add("cinema-spotlight"); } gsap.to(el, magnetic ? { x:x*16, y:y*12, duration:.6, ease:CONFIG.ease, overwrite:"auto" } : { rotationY:x*CONFIG.tilt, rotationX:-y*CONFIG.tilt, transformPerspective:900, duration:.6, ease:CONFIG.ease, overwrite:"auto" }); };
              const reset = () => { el.classList.remove("cinema-spotlight"); gsap.to(el, { x:0, y:0, rotationX:0, rotationY:0, duration:.8, ease:CONFIG.ease }); };
              el.addEventListener("pointermove", motion); el.addEventListener("pointerleave", reset); interactions.push(() => { el.removeEventListener("pointermove", motion); el.removeEventListener("pointerleave", reset); });
            });
            return () => { interactions.forEach((fn) => fn()); window.removeEventListener("pointermove", move); document.removeEventListener("pointerover", over); window.removeEventListener("pointerleave", leave); document.documentElement.classList.remove("motion-pointer", "has-cursor-glow"); cursor.remove(); };
          });
          return () => { listeners.reverse().forEach((fn) => fn()); header?.classList.remove("nav-hidden", "motion-scrolled"); };
        });
      });
      cleanup = () => context.revert();
    };
    (document.fonts?.ready || Promise.resolve()).then(start, start);
    return () => { disposed = true; cleanup(); };
  }, [pathname]);
}
