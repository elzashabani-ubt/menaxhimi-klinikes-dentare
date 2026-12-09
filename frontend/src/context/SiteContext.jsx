import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { settingsApi } from '../api/services.js';

// Vlera fillestare: perdoren nese databaza s'ka ende cilesime
export const DEFAULTS = {
  clinic_name: 'DentaCare',
  tagline: 'Kujdes modern dentar për gjithë familjen',
  hero_eyebrow: 'KLINIKË MODERNE DENTARE',
  hero_title: 'Buzëqeshja jote,\nnë duar të sigurta',
  hero_subtitle: 'Kujdes profesional dentar me teknologji moderne dhe staf të përkushtuar.',
  hero_image: '',
  phone: '+383 44 000 000',
  email: 'info@dentacare.com',
  address: 'Podujevë, Kosovë',
  hours: 'Hënë – Shtunë: 08:00 – 20:00',
  map_query: 'Podujevë, Kosovë',
  facebook_url: '',
  instagram_url: '',
  about_title: 'Një klinikë e ndërtuar rreth teje',
  about_text: 'Nga pastrimet rutinë deri te procedurat e avancuara, ekipi ynë përdor pajisje moderne në një ambient të qetë dhe mikpritës.',
  about_image: '',
};

const SiteContext = createContext({ settings: DEFAULTS, reload: () => {} });

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);

  const reload = useCallback(() => settingsApi.get().then((s) => {
    const filled = Object.fromEntries(Object.entries(s || {}).filter(([, v]) => v !== '' && v != null));
    setSettings({ ...DEFAULTS, ...filled });
  }).catch(() => {}), []);

  useEffect(() => { reload(); }, [reload]);

  return <SiteContext.Provider value={{ settings, reload }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
