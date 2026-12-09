import { useEffect, useRef, useState } from 'react';

// Animacion: elementi shfaqet ngadale kur futet ne ekran
export default function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setOn(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} className={`reveal ${on ? 'in' : ''}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}