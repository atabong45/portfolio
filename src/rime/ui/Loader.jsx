import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

// Intro: a counter runs while the scene compiles its shaders, then the frost lifts.
export default function Loader({ ready, onDone, caption }) {
  const root = useRef(null);
  const num = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const o = { v: 0 };
    const count = gsap.to(o, { v: 90, duration: reduced ? 0.2 : 1.6, ease: 'power2.out', onUpdate: () => { num.current.textContent = String(Math.round(o.v)).padStart(3, '0'); } });
    return () => count.kill();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const o = { v: parseInt(num.current.textContent, 10) || 90 };
    const tl = gsap.timeline({ onComplete: () => { setGone(true); onDone?.(); } })
      .to(o, { v: 100, duration: 0.4, onUpdate: () => { num.current.textContent = String(Math.round(o.v)).padStart(3, '0'); } })
      .to(root.current.querySelector('.ld-line'), { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, 0)
      .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 0.5);
    return () => tl.kill();
  }, [ready, onDone]);

  if (gone) return null;
  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div className="ld-mark" aria-hidden="true">ATABONG</div>
      <div className="ld-bottom">
        <span className="ld-num" ref={num}>000</span>
        <span className="ld-line" aria-hidden="true" />
        <span className="ld-cap">{caption}</span>
      </div>
    </div>
  );
}
