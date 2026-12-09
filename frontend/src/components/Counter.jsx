import { useEffect, useRef, useState } from 'react';

// Numer qe rritet nga 0 ne vleren e caktuar kur behet i dukshem
export default function Counter({ to, decimals = 0, suffix = '' }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    let raf;
    const run = () => {
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1200);
        setValue(to * p);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (!el || !('IntersectionObserver' in window)) { setValue(to); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { run(); io.disconnect(); }
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);

  return <span ref={ref}>{value.toFixed(decimals)}{suffix}</span>;
}