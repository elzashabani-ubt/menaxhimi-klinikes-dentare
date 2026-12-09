// Ikona vektoriale te njetrajtshme (ne vend te emoji qe duken ndryshe ne cdo sistem)
const P = {
  dashboard: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  reports: <><polyline points="3 17 9 11 13 15 21 7" /><polyline points="15 7 21 7 21 13" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6" /><circle cx="17" cy="9" r="2.500" /><path d="M17 14c2.500 0 4 2 4 5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7" /></>,
  userPlus: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6" /><path d="M19 8v6M16 11h6" /></>,
  tooth: <path d="M7.500 3C5.200 3 3.500 4.800 3.500 7.300c0 2 1 3.200 1.500 5.200.6 2.300.7 8.500 2.200 8.500 1.300 0 1.300-4 3-4h3.600c1.700 0 1.700 4 3 4 1.500 0 1.600-6.200 2.200-8.500.5-2 1.500-3.200 1.500-5.200C20.500 4.800 18.800 3 16.500 3c-1.600 0-2.400.9-4.500.9S9.100 3 7.500 3z" />,
  box: <><path d="M3 7.500 12 3l9 4.500v9L12 21l-9-4.500z" /><path d="m3 7.500 9 4.500 9-4.500M12 12v9" /></>,
  star: <polygon points="12 3 14.800 9 21 9.800 16.400 14.200 17.600 21 12 17.800 6.400 21 7.600 14.200 3 9.800 9.200 9" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><polyline points="3 7 12 13 21 7" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  settings: <><path d="M4 6h3M13 6h7M4 12h9M19 12h1M4 18h1M11 18h9" /><circle cx="10" cy="6" r="2.200" /><circle cx="16" cy="12" r="2.200" /><circle cx="8" cy="18" r="2.200" /></>,
  tool: <path d="M14.700 6.300a4 4 0 0 0-5.400 5.400L3 18v3h3l6.300-6.300a4 4 0 0 0 5.400-5.400l-2.600 2.600-2.400-.6-.6-2.400z" />,
  faq: <><circle cx="12" cy="12" r="9" /><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17h.01" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
  logout: <><path d="M9 21H5V3h4" /><polyline points="16 7 21 12 16 17" /><path d="M21 12H9" /></>,
  shield: <path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z" />,
  euro: <path d="M17 7.500a6 6 0 1 0 0 9M5 10.500h9M5 13.500h9" />,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M12 9v6M9 12h6" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <polyline points="5 12 10 17 19 7" />,
  alert: <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></>,
  download: <><path d="M12 4v11" /><polyline points="7 11 12 16 17 11" /><path d="M4 20h16" /></>,
  print: <><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><rect x="7" y="14" width="10" height="7" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  eye: <><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  arrowUp: <><path d="M12 19V5" /><polyline points="6 11 12 5 18 11" /></>,
};

export default function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name] || null}
    </svg>
  );
}