import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const tone = (k, v) => k === 'aqi' ? (v > 150 ? 'bad' : v > 100 ? 'warn' : 'ok') : k === 'transit' ? (v < 55 ? 'bad' : v < 70 ? 'warn' : 'ok') : (v > 85 ? 'bad' : v > 65 ? 'warn' : 'ok');

function Globe({ cities, selected, onPick }) {
  const ref = useRef(); const rot = useRef(0); const data = useRef(cities); data.current = cities;
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'); let raf, hits = []; const dpr = devicePixelRatio;
    const draw = () => {
      const W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const R = Math.min(W, H) * 0.42, cx = W / 2, cy = H / 2; rot.current += 0.0035; ctx.clearRect(0, 0, W, H);
      const proj = (lat, lng) => { const φ = lat * Math.PI / 180, λ = lng * Math.PI / 180 + rot.current; return { x: cx + R * Math.cos(φ) * Math.sin(λ), y: cy - R * Math.sin(φ), z: Math.cos(φ) * Math.cos(λ) }; };
      const g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R); g.addColorStop(0, '#1d4766'); g.addColorStop(1, '#0a1624');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,200,220,.14)'; ctx.lineWidth = dpr;
      for (let lat = -60; lat <= 60; lat += 30) { ctx.beginPath(); for (let l = -180; l <= 180; l += 6) { const p = proj(lat, l); p.z > 0 ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke(); }
      for (let l = -180; l < 180; l += 30) { ctx.beginPath(); for (let la = -90; la <= 90; la += 6) { const p = proj(la, l); p.z > 0 ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke(); }
      hits = [];
      data.current.forEach(c => {
        const p = proj(c.lat, c.lng); if (p.z < 0.05) return;
        const col = { ok: '#3fd0c9', warn: '#f2b33d', bad: '#ff6b5e' }[tone('aqi', c.aqi)], pulse = (Date.now() / 700 + c.lng) % 3;
        ctx.strokeStyle = col; ctx.globalAlpha = 1 - pulse / 3; ctx.beginPath(); ctx.arc(p.x, p.y, (6 + pulse * 7) * dpr, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, (c.id === selected ? 7 : 4.5) * dpr, 0, 7); ctx.fill();
        ctx.fillStyle = '#e6eef5'; ctx.font = `${12 * dpr}px IBM Plex Sans`; ctx.fillText(c.name, p.x + 10 * dpr, p.y + 4 * dpr);
        hits.push({ id: c.id, x: p.x / dpr, y: p.y / dpr });
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const click = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; const h = hits.find(h => Math.hypot(h.x - x, h.y - y) < 14); if (h) onPick(h.id); };
    cv.addEventListener('click', click); return () => { cancelAnimationFrame(raf); cv.removeEventListener('click', click); };
  }, [selected]);
  return <div className="globewrap"><canvas ref={ref} className="globe" aria-label="Rotating globe of monitored cities" /></div>;
}

const Spark = ({ pts = [] }) => { const m = Math.max(...pts, 1); return <svg viewBox="0 0 90 24" className="spark"><polyline fill="none" strokeWidth="1.5" points={pts.map((v, i) => `${i * 3},${24 - v / m * 22}`).join(' ')} /></svg>; };
const Metric = ({ label, k, v, unit }) => <div className={`metric ${tone(k, v)}`}><span>{label}</span><b>{Math.round(v)}{unit}</b><i style={{ width: `${Math.min(100, k === 'aqi' ? v / 3.2 : v)}%` }} /></div>;

function Chat() {
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Ask about any city, or compare air, traffic, energy and transit.' }]);
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const logRef = useRef();
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy]);
  const send = async q => {
    q = (q ?? text).trim(); if (!q) return; setText(''); setMsgs(m => [...m, { from: 'me', text: q }]); setBusy(true);
    try {
      const r = await fetch('/api/chat/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: q }) });
      const d = await r.json().catch(() => ({}));
      const reply = typeof d.reply === 'string' && d.reply.trim() ? d.reply : `The chat service answered with no text (HTTP ${r.status}). Check the chat-service terminal for errors.`;
      setMsgs(m => [...m, { from: 'bot', text: reply }]);
    } catch { setMsgs(m => [...m, { from: 'bot', text: 'Chat service is not reachable. Check that the gateway (:4000) and chat-service (:5002) are running.' }]); }
    setBusy(false);
  };
  return (<section className="panel chat"><h2>City assistant</h2>
    <div className="log" ref={logRef}>{msgs.map((m, i) => <p key={i} className={m.from}>{String(m.text ?? '')}</p>)}{busy && <p className="bot">Checking live data…</p>}</div>
    <div className="chips">{['Worst air quality?', 'Heaviest traffic?', 'How is Tokyo?'].map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
    <div className="row"><input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Ask about a city" aria-label="Message" /><button onClick={() => send()}>Send</button></div></section>);
}

export default function App() {
  const [cities, setCities] = useState([]); const [incidents, setIncidents] = useState([]); const [sel, setSel] = useState('blr'); const [live, setLive] = useState(false); const [health, setHealth] = useState({});
  useEffect(() => {
    const s = io({ transports: ['websocket'] });
    s.on('connect', () => setLive(true)); s.on('disconnect', () => setLive(false));
    s.on('cities', d => Array.isArray(d) && setCities(d)); s.on('incidents', d => Array.isArray(d) && setIncidents(d)); s.on('incident', i => setIncidents(p => [i, ...p].slice(0, 30)));
    const h = () => fetch('/api/data/health').then(r => r.json()).then(setHealth).catch(() => {}); h(); const t = setInterval(h, 5000);
    return () => { s.close(); clearInterval(t); };
  }, []);
  const c = cities.find(x => x.id === sel) || cities[0];
  const avg = k => cities.length ? cities.reduce((a, x) => a + x[k], 0) / cities.length : 0;
  return (<div className="app">
    <header><div><h1>Global AI Smart City Platform</h1><p>{cities.length} cities streaming live · cache: {health.cache || '…'} · {health.hits ?? 0} hits / {health.misses ?? 0} misses</p></div>
      <span className={`pill ${live ? 'on' : ''}`}>{live ? 'Live' : 'Reconnecting'}</span></header>
    <main>
      <section className="panel hero"><Globe cities={cities} selected={sel} onPick={setSel} />
        <div className="avg"><Metric label="Avg traffic" k="traffic" v={avg('traffic')} unit="%" /><Metric label="Avg AQI" k="aqi" v={avg('aqi')} unit="" /><Metric label="Avg grid load" k="energy" v={avg('energy')} unit="%" /></div></section>
      {c && <section className="panel detail"><h2>{c.name}</h2><div className="grid">
        <Metric label="Traffic" k="traffic" v={c.traffic} unit="%" /><Metric label="Air quality" k="aqi" v={c.aqi} unit="" />
        <Metric label="Grid load" k="energy" v={c.energy} unit="%" /><Metric label="Transit on time" k="transit" v={c.transit} unit="%" /></div>
        <p className="temp">{Number(c.temp ?? 0).toFixed(1)}°C</p></section>}
      <section className="panel table"><h2>All cities</h2><table><thead><tr><th>City</th><th>Traffic</th><th>AQI</th><th>Grid</th><th>Trend</th></tr></thead>
        <tbody>{cities.map(x => <tr key={x.id} className={x.id === sel ? 'sel' : ''} onClick={() => setSel(x.id)}><td>{x.name}</td>
          <td className={tone('traffic', x.traffic)}>{Math.round(x.traffic)}%</td><td className={tone('aqi', x.aqi)}>{Math.round(x.aqi)}</td><td className={tone('energy', x.energy)}>{Math.round(x.energy)}%</td><td><Spark pts={Array.isArray(x.history) ? x.history : []} /></td></tr>)}</tbody></table></section>
      <section className="panel alerts"><h2>Incidents</h2>{incidents.length === 0 && <p className="muted">No incidents yet. They appear here the moment a city crosses a threshold.</p>}
        <ul>{incidents.map((i, n) => <li key={n} className={i.severity}><b>{i.city}</b> {i.message}<time>{new Date(i.at).toLocaleTimeString()}</time></li>)}</ul></section>
      <Chat />
    </main></div>);
}
