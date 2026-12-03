"use client";

import { useEffect } from "react";

// Efeitos de interação do site público, sem biblioteca:
// - revela blocos [data-revelar] ao rolar (só os que estão abaixo da dobra, para não atrasar o LCP);
// - atualiza --mx/--my em .holofote para o brilho seguir o mouse.
// Tudo é desligado com prefers-reduced-motion.
export function Efeitos() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("revelado");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const varrer = () => {
      document.querySelectorAll<HTMLElement>("[data-revelar]:not([data-visto])").forEach((el) => {
        el.dataset.visto = "1";
        if (el.getBoundingClientRect().top > window.innerHeight) {
          el.classList.add("pre-revelar");
          io.observe(el);
        }
      });
    };
    varrer();

    let quadro = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(varrer);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const mover = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      const alvo = (ev.target as Element | null)?.closest<HTMLElement>(".holofote");
      if (!alvo) return;
      const r = alvo.getBoundingClientRect();
      alvo.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      alvo.style.setProperty("--my", `${ev.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", mover, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(quadro);
      document.removeEventListener("pointermove", mover);
    };
  }, []);

  return <div className="progresso" aria-hidden="true" />;
}
