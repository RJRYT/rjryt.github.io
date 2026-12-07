import React, { useEffect, useRef, useState } from "react";

const interactiveSelector = "a, button, [role='button'], .cursor-interactive";
const SPARK_TOKENS = ["</>", "{ }", ";", "✦", "()"];

const CustomCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const spotlightRef = useRef(null);
  const sparksRef = useRef(null);

  useEffect(() => {
    const pointerMedia = window.matchMedia("(pointer: fine) and (min-width: 768px)");
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(pointerMedia.matches && !motionMedia.matches);

    update();
    pointerMedia.addEventListener?.("change", update);
    motionMedia.addEventListener?.("change", update);
    return () => {
      pointerMedia.removeEventListener?.("change", update);
      motionMedia.removeEventListener?.("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    let frameId = 0;
    let pointerX = -100;
    let pointerY = -100;
    let ringX = pointerX;
    let ringY = pointerY;
    let lastFrameTime = 0;

    document.body.classList.add("has-custom-cursor");

    const move = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!frameId) {
        frameId = window.requestAnimationFrame(renderCursor);
      }
    };

    const renderCursor = (time) => {
      frameId = 0;
      const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 32) : 16;
      lastFrameTime = time;
      const follow = 1 - Math.exp(-elapsed / 55);
      ringX += (pointerX - ringX) * follow;
      ringY += (pointerY - ringY) * follow;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      }

      if (ringX !== pointerX || ringY !== pointerY) {
        frameId = window.requestAnimationFrame(renderCursor);
      }
    };

    const setHoverState = (event, hovering) => {
      if (!(event.target instanceof Element) || !event.target.closest(interactiveSelector)) return;
      ringRef.current?.classList.toggle("is-hovering", hovering);
    };
    const handlePointerOver = (event) => setHoverState(event, true);
    const handlePointerOut = (event) => {
      if (
        event.relatedTarget instanceof Element &&
        event.relatedTarget.closest(interactiveSelector)
      )
        return;
      setHoverState(event, false);
    };

    const spawnSparks = (clientX, clientY) => {
      const container = sparksRef.current;
      if (!container) return;

      // Cap active particles so rapid clicking stays lightweight
      while (container.childElementCount > 24) {
        container.firstElementChild?.remove();
      }

      SPARK_TOKENS.forEach((token, index) => {
        const el = document.createElement("span");
        el.className = "cursor-spark";
        el.textContent = token;
        el.style.color = index % 2 === 0 ? "hsl(var(--primary))" : "hsl(var(--accent))";
        container.appendChild(el);

        const angle = (Math.PI * 2 * index) / SPARK_TOKENS.length + (Math.random() - 0.5) * 0.6;
        const distance = 26 + Math.random() * 24;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance - 12;
        const rot = (Math.random() - 0.5) * 44;

        if (typeof el.animate === "function") {
          const animation = el.animate(
            [
              {
                opacity: 0.9,
                transform: `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%) scale(0.85) rotate(0deg)`,
              },
              {
                opacity: 0,
                transform: `translate3d(${clientX + dx}px, ${clientY + dy}px, 0) translate(-50%, -50%) scale(1.05) rotate(${rot}deg)`,
              },
            ],
            {
              duration: 520,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
              fill: "forwards",
            },
          );
          animation.onfinish = () => el.remove();
          animation.oncancel = () => el.remove();
        } else {
          el.remove();
        }
      });
    };

    const handlePointerDown = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      spawnSparks(event.clientX, event.clientY);
    };

    const container = sparksRef.current;

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      container?.replaceChildren();
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={spotlightRef} className="cursor-spotlight" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div
        ref={sparksRef}
        className="pointer-events-none fixed inset-0 z-[95]"
        aria-hidden="true"
      />
    </>
  );
};

export default CustomCursor;
