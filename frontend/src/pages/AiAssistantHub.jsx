import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../api/client.js';

const FALLBACK_SERVICES = [
  { id: 1, name: 'Konsultë Emergjente', price: 20, duration_min: 30, category: 'Emergjencë' },
  { id: 2, name: 'Mbushje e Kariesit (Estetike)', price: 35, duration_min: 45, category: 'Restaurim' },
  { id: 3, name: 'Pastrim Gurësh & Higjienë', price: 30, duration_min: 40, category: 'Parandalim' },
  { id: 4, name: 'Mjekim Kanali (Endodonci)', price: 85, duration_min: 90, category: 'Endodonci' },
  { id: 5, name: 'Kurorë Dentare (Qeramikë/Zirkon)', price: 180, duration_min: 75, category: 'Protetikë' },
  { id: 6, name: 'Konsultë Ortodontike', price: 25, duration_min: 30, category: 'Ortodonci' },
];

const SYMPTOM_OPTIONS = [
  { id: 'swelling', label: 'Ënjtje e mishrave ose faqes', urgency: 'E lartë', score: 45, serviceHint: 'Emergjencë' },
  { id: 'severe_pain', label: 'Dhimbje e fortë ose pulsuese', urgency: 'E lartë', score: 40, serviceHint: 'Endodonci' },
  { id: 'broken_tooth', label: 'Dhëmb i thyer ose mbushje e rënë', urgency: 'Mesatare', score: 30, serviceHint: 'Restaurim' },
  { id: 'cold_hot', label: 'Ndjeshmëri ndaj të ftohtit ose të nxehtit', urgency: 'E ulët–Mesatare', score: 20, serviceHint: 'Restaurim' },
  { id: 'bleeding_gums', label: 'Gjakderdhje gjatë larjes së dhëmbëve', urgency: 'E ulët–Mesatare', score: 20, serviceHint: 'Parandalim' },
  { id: 'alignment', label: 'Dhëmbë të shtrembër ose hapësira', urgency: 'Rutine', score: 10, serviceHint: 'Ortodonci' },
];

const QUICK_BOT_PROMPTS = [
  'Cilat janë oraret e punës?',
  'Si funksionon rezervimi i terminit?',
  'Kam dhimbje të fortë dhëmbi, çfarë të bëj?',
  'Sa kushton pastrimi ose mbushja?',
];

export default function AiAssistantHub() {
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState('overview'); // 'overview' | 'symptom' | 'cost' | 'chat'
  const [services, setServices] = useState(FALLBACK_SERVICES);

  // Gjendja për Kontrolluesin e Simptomave
  const [selectedSymptoms, setSelectedSymptoms] = useState(['cold_hot']);
  const [painLevel, setPainLevel] = useState(4);
  const [durationDays, setDurationDays] = useState(2);

  // Gjendja për Llogaritësin e Kostos
  const [selectedServiceId, setSelectedServiceId] = useState(FALLBACK_SERVICES[1].id);
  const [toothCount, setToothCount] = useState(1);
  const [complexity, setComplexity] = useState('standard'); // 'simple' | 'standard' | 'complex'
  const [hasCoverage, setHasCoverage] = useState(false);

  // Gjendja për DentaBot Chat
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Përshëndetje! Unë jam DentaBot. Mund të të ndihmoj me pyetje rreth shërbimeve, orareve, çmimeve ose udhëzimeve para vizitës. Si mund të të ndihmoj sot?',
      time: 'Tani',
    },
  ]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await request('/services');
        if (active && Array.isArray(list) && list.length > 0) {
          setServices(list);
          setSelectedServiceId(list[0].id);
        }
      } catch {
        // Mbeten shërbimet e parazgjedhura nëse API nuk përgjigjet
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const symptomAnalysis = useMemo(() => {
    const chosen = SYMPTOM_OPTIONS.filter((s) => selectedSymptoms.includes(s.id));
    const baseScore = chosen.reduce((acc, s) => acc + s.score, 0);
    const totalScore = baseScore + Number(painLevel) * 5 + (Number(durationDays) >= 4 ? 10 : 0);

    let urgencyBadge = 'Rutine / Kontroll';
    let urgencyTone = 'badge-info';
    let advice =
      'Simptomat tregojnë për një kontroll të zakonshëm ose trajtim të planifikuar. Mund të rezervosh një termin në kohën që të përshtatet më së miri.';

    if (totalScore >= 65 || selectedSymptoms.includes('swelling')) {
      urgencyBadge = 'Urgjencë e Lartë';
      urgencyTone = 'badge-danger';
      advice =
        'Ënjtja ose dhimbja intensive kërkon vlerësim sa më të shpejtë nga mjeku dentist. Rezervo një Konsultë Emergjente dhe shmang vetë-mjekimin me ilaçe pa udhëzim.';
    } else if (totalScore >= 35 || Number(painLevel) >= 6) {
      urgencyBadge = 'Vëmendje e Shtuar';
      urgencyTone = 'badge-warning';
      advice =
        'Këshillohet të caktohet një vizitë brenda pak ditëve që të mos përkeqësohet gjendja. Deri atëherë, mbaj higjienën e butë dhe shmang ushqimet shumë të ftohta ose të nxehta.';
    }

    const primaryHint = chosen[0]?.serviceHint || 'Përgjithshme';
    const matchedService =
      services.find((srv) =>
        String(srv.category || srv.name || '')
          .toLowerCase()
          .includes(primaryHint.toLowerCase())
      ) || services[0];

    return { urgencyBadge, urgencyTone, advice, matchedService };
  }, [selectedSymptoms, painLevel, durationDays, services]);

  const costEstimate = useMemo(() => {
    const srv = services.find((s) => Number(s.id) === Number(selectedServiceId)) || services[0];
    const unitPrice = Number(srv?.price) || 30;
    const units = Math.max(1, Math.min(20, Number(toothCount) || 1));

    const complexityMultiplier =
      complexity === 'simple' ? 0.9 : complexity === 'complex' ? 1.25 : 1.0;

    let subtotal = unitPrice * units * complexityMultiplier;
    if (hasCoverage) {
      subtotal = subtotal * 0.85; // 15% zbritje orientuese me pako/sigurim
    }

    const minEst = Math.round(subtotal * 0.92);
    const maxEst = Math.round(subtotal * 1.12);
    const totalMinutes = (Number(srv?.duration_min) || 30) * units;

    return { serviceName: srv?.name || 'Shërbim Dentar', minEst, maxEst, totalMinutes };
  }, [services, selectedServiceId, toothCount, complexity, hasCoverage]);

  const buildBotReply = (promptText) => {
    const q = promptText.toLowerCase();
    if (q.includes('orar') || q.includes('kur') || q.includes('hap')) {
      return 'Klinika punon nga e hëna në të premte (08:30 – 19:00) dhe të shtunën (09:00 – 14:00). Për raste urgjente, mund të rezervoni konsultë emergjente.';
    }
    if (q.includes('çmim') || q.includes('kushton') || q.includes('kosto') || q.includes('mbush') || q.includes('pastr')) {
      return 'Çmimet varen nga lloji i trajtimit dhe gjendja klinike. Mund të përdorësh Llogaritësin e Kostos në këtë faqe për një vlerësim të shpejtë para vizitës.';
    }
    if (q.includes('dhimb') || q.includes('ënjt') || q.includes('emergj')) {
      return 'Nëse ke dhimbje të fortë ose ënjtje, të rekomandoj të provosh Kontrolluesin e Simptomave dhe të rezervosh një Konsultë Emergjente sa më shpejt.';
    }
    if (q.includes('rezerv') || q.includes('termin') || q.includes('cakto')) {
      return 'Për të rezervuar një termin, kliko butonin "Rezervo Termin" dhe zgjidh shërbimin, dentistin, datën dhe orarin e lirë.';
    }
    return 'Faleminderit për pyetjen! Mund të zgjedhësh njërin nga mjetet tona (Kontrolluesi i Simptomave ose Llogaritësi i Kostos) ose të kalosh direkt te rezervimi i terminit.';
  };

  const handleSendMessage = (textToSend) => {
    const clean = String(textToSend ?? chatInput).trim();
    if (!clean) return;

    const nowLabel = new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' });

    const userMsg = { id: Date.now(), sender: 'user', text: clean, time: nowLabel };
    const botMsg = { id: Date.now() + 1, sender: 'bot', text: buildBotReply(clean), time: nowLabel };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (textToSend === undefined) setChatInput('');
  };

  const goToBooking = (serviceObj) => {
    navigate('/app/appointments', {
      state: {
        preselectedServiceId: serviceObj?.id || null,
        preselectedReason: serviceObj?.name || '',
      },
    });
  };

  return (
    <div className="ai-hub-page">
      {/* Banner-i kryesor */}
      <div className="ai-hub-banner">
        <div>
          <span className="ai-hub-pill">Qendra e Asistentit të Mençur</span>
          <h1>Asistenti Dentar</h1>
          <p>
            Mjete të zgjuara ndihmëse — pa nevojë për çelës të jashtëm API, të lidhura me shërbimet e klinikës.
          </p>
        </div>
        {activeTool !== 'overview' && (
          <button type="button" className="ai-btn-ghost" onClick={() => setActiveTool('overview')}>
            ← Të gjitha mjetet
          </button>
        )}
      </div>

      {/* 3 Kartat kryesore */}
      <div className="ai-cards-grid">
        <div
          className={`ai-tool-card ${activeTool === 'symptom' ? 'is-active' : ''}`}
          onClick={() => setActiveTool('symptom')}
        >
          <div className="ai-icon-box">🩺</div>
          <h3>Kontrolluesi i Simptomave</h3>
          <p>
            Përshkruaj simptomat dhe merre menjëherë nivelin e urgjencës, këshilla orientuese dhe shërbimin e rekomanduar.
          </p>
          <span className="ai-card-link">Hape kontrolluesin →</span>
        </div>

        <div
          className={`ai-tool-card ${activeTool === 'cost' ? 'is-active' : ''}`}
          onClick={() => setActiveTool('cost')}
        >
          <div className="ai-icon-box">🧮</div>
          <h3>Llogaritësi i Kostos</h3>
          <p>
            Merr një vlerësim të përafërt të çmimit dhe kohëzgjatjes sipas shërbimit, numrit të dhëmbëve dhe kompleksitetit.
          </p>
          <span className="ai-card-link">Llogarit koston →</span>
        </div>

        <div
          className={`ai-tool-card ${activeTool === 'chat' ? 'is-active' : ''}`}
          onClick={() => setActiveTool('chat')}
        >
          <div className="ai-icon-box">💬</div>
          <h3>Biseda DentaBot</h3>
          <p>
            Pyet rreth termineve, orareve, çmimeve dhe shërbimeve — përgjigje të shpejta 24/7 në Shqip.
          </p>
          <span className="ai-card-link">Fillo bisedën →</span>
        </div>
      </div>

      {/* Shiriti i privatësisë */}
      <div className="ai-privacy-strip">
        <strong>🔒 100% lokal &amp; i sigurt:</strong>
        <span>
          Të gjitha mjetet funksionojnë me logjikë të integruar brenda aplikacionit — të dhënat e tua nuk dërgohen në shërbime të jashtme.
        </span>
      </div>

      {/* Paneli i Kontrolluesit të Simptomave */}
      {activeTool === 'symptom' && (
        <section className="ai-panel">
          <div className="ai-panel-header">
            <div>
              <h2>Kontrolluesi i Simptomave</h2>
              <p>Këto udhëzime janë vetëm orientuese dhe nuk zëvendësojnë ekzaminimin stomatologjik.</p>
            </div>
            <span className={`ai-badge ${symptomAnalysis.urgencyTone}`}>{symptomAnalysis.urgencyBadge}</span>
          </div>

          <div className="ai-symptom-grid">
            {SYMPTOM_OPTIONS.map((sym) => {
              const checked = selectedSymptoms.includes(sym.id);
              return (
                <label key={sym.id} className={`ai-checkbox-card ${checked ? 'checked' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleSymptom(sym.id)} />
                  <span>{sym.label}</span>
                </label>
              );
            })}
          </div>

          <div className="ai-sliders-row">
            <div className="ai-field">
              <label>Niveli i dhimbjes: <strong>{painLevel} / 10</strong></label>
              <input
                type="range"
                min="0"
                max="10"
                value={painLevel}
                onChange={(e) => setPainLevel(Number(e.target.value))}
              />
            </div>

            <div className="ai-field">
              <label>Sa ditë ka nisur: <strong>{durationDays} ditë</strong></label>
              <input
                type="range"
                min="1"
                max="14"
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="ai-result-box">
            <div>
              <h4>Rekomandimi orientues</h4>
              <p>{symptomAnalysis.advice}</p>
              {symptomAnalysis.matchedService && (
                <small>
                  Shërbimi i sugjeruar: <strong>{symptomAnalysis.matchedService.name}</strong>
                </small>
              )}
            </div>
            <button
              type="button"
              className="ai-btn-primary"
              onClick={() => goToBooking(symptomAnalysis.matchedService)}
            >
              Rezervo Termin →
            </button>
          </div>
        </section>
      )}

      {/* Paneli i Llogaritësit të Kostos */}
      {activeTool === 'cost' && (
        <section className="ai-panel">
          <div className="ai-panel-header">
            <div>
              <h2>Llogaritësi i Kostos</h2>
              <p>Vlerësim orientues bazuar në çmimet e shërbimeve të klinikës.</p>
            </div>
          </div>

          <div className="ai-cost-form-grid">
            <div className="ai-field">
              <label>Shërbimi dentar</label>
              <select value={selectedServiceId} onChange={(e) => setSelectedServiceId(Number(e.target.value))}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({Number(s.price).toFixed(2)} €)
                  </option>
                ))}
              </select>
            </div>

            <div className="ai-field">
              <label>Numri i dhëmbëve / njësive</label>
              <input
                type="number"
                min="1"
                max="20"
                value={toothCount}
                onChange={(e) => setToothCount(Number(e.target.value))}
              />
            </div>

            <div className="ai-field">
              <label>Kompleksiteti i rastit</label>
              <select value={complexity} onChange={(e) => setComplexity(e.target.value)}>
                <option value="simple">I thjeshtë (-10%)</option>
                <option value="standard">Standard</option>
                <option value="complex">Kompleks (+25%)</option>
              </select>
            </div>

            <div className="ai-field ai-checkbox-inline">
              <label>
                <input type="checkbox" checked={hasCoverage} onChange={(e) => setHasCoverage(e.target.checked)} />
                <span>Pako / mbulim orientues (-15%)</span>
              </label>
            </div>
          </div>

          <div className="ai-result-box">
            <div>
              <h4>Vlerësimi i përafërt për: {costEstimate.serviceName}</h4>
              <div className="ai-price-highlight">
                {costEstimate.minEst} € – {costEstimate.maxEst} €
              </div>
              <small>Kohëzgjatja e përafërt: ~{costEstimate.totalMinutes} minuta</small>
            </div>
            <button
              type="button"
              className="ai-btn-primary"
              onClick={() => goToBooking(services.find((s) => Number(s.id) === Number(selectedServiceId)))}
            >
              Rezervo Këtë Shërbim →
            </button>
          </div>
        </section>
      )}

      {/* Paneli i Bisedës DentaBot */}
      {activeTool === 'chat' && (
        <section className="ai-panel">
          <div className="ai-panel-header">
            <div>
              <h2>Biseda DentaBot</h2>
              <p>Asistent virtual 24/7 për pyetje të shpejta rreth klinikës.</p>
            </div>
          </div>

          <div className="ai-quick-prompts">
            {QUICK_BOT_PROMPTS.map((q) => (
              <button key={q} type="button" className="ai-chip-btn" onClick={() => handleSendMessage(q)}>
                {q}
              </button>
            ))}
          </div>

          <div className="ai-chat-thread">
            {messages.map((m) => (
              <div key={m.id} className={`ai-msg ${m.sender === 'user' ? 'is-user' : 'is-bot'}`}>
                <div className="ai-msg-bubble">{m.text}</div>
                <span className="ai-msg-time">{m.time}</span>
              </div>
            ))}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <input
              type="text"
              placeholder="Shkruaj pyetjen tënde këtu..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="ai-btn-primary">
              Dërgo
            </button>
          </form>
        </section>
      )}
    </div>
  );
}