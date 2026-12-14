import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = {};

// gjen elementin qe ka scroll vertikal (kontejneri i permbajtjes ose dritarja)
const getScroller = () => {
  const candidates = ['.main', '.content', 'main'];
  for (const sel of candidates) {
    const el = document.querySelector(sel);
    if (el && el.scrollHeight > el.clientHeight + 1) {
      const o = getComputedStyle(el).overflowY;
      if (o === 'auto' || o === 'scroll') return el;
    }
  }
  return null;
};

const getY = () => { const s = getScroller(); return s ? s.scrollTop : window.scrollY; };
const setY = (y) => { const s = getScroller(); if (s) s.scrollTop = y; else window.scrollTo(0, y); };

export default function ScrollMemory() {
  const { pathname, search } = useLocation();
  const navType = useNavigationType();
  const key = pathname + search;

  // ruaj pozicionin e faqes aktuale (scroll nuk "flluskon", ndaj degjojme ne faze capture)
  useEffect(() => {
    const save = () => { positions[key] = getY(); };
    document.addEventListener('scroll', save, true);
    return () => document.removeEventListener('scroll', save, true);
  }, [key]);

  // kur hyn ne faqe: me shigjete mbrapa riktheje, perndryshe ngjitu lart
  useLayoutEffect(() => {
    if (navType === 'POP' && positions[key] != null) {
      const target = positions[key];
      let tries = 0;
      const restore = () => {
        setY(target);
        // te dhenat vijne me vone nga backend-i, prandaj provo disa here
        if (Math.abs(getY() - target) > 5 && tries++ < 30) setTimeout(restore, 100);
      };
      restore();
    } else {
      setY(0);
    }
  }, [key, navType]);

  return null;
}