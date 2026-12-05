import express from 'express'; import cors from 'cors'; import http from 'http';
import { Server } from 'socket.io'; import { createClient } from 'redis'; import mongoose from 'mongoose';
const { PORT = 5001, REDIS_URL = 'redis://localhost:6379', MONGO_URL = 'mongodb://localhost:27017/smartcity' } = process.env;

const CITIES = [
  ['blr', 'Bengaluru', 12.97, 77.59], ['nyc', 'New York', 40.71, -74.0], ['lon', 'London', 51.5, -0.12],
  ['tyo', 'Tokyo', 35.68, 139.69], ['dxb', 'Dubai', 25.2, 55.27], ['sin', 'Singapore', 1.35, 103.82],
  ['syd', 'Sydney', -33.87, 151.2], ['sao', 'São Paulo', -23.55, -46.63], ['cpt', 'Cape Town', -33.92, 18.42],
].map(([id, name, lat, lng]) => ({ id, name, lat, lng }));

// Redis cache with in-memory fallback (service still runs without Redis)
let redis = null; const mem = new Map(); let hits = 0, misses = 0;
try {
  const c = createClient({ url: REDIS_URL, socket: { reconnectStrategy: false } });
  c.on('error', () => {}); await c.connect(); redis = c; console.log('Redis connected');
} catch { console.log('Redis unavailable, using in-memory cache'); }
const setCache = (k, v, ttl = 15) => redis ? redis.set(k, JSON.stringify(v), { EX: ttl }) : mem.set(k, v);
const getCache = async k => { const v = redis ? JSON.parse((await redis.get(k)) || 'null') : mem.get(k) ?? null; v ? hits++ : misses++; return v; };

// MongoDB incident log (optional)
let Incident = null;
try {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 1500 });
  Incident = mongoose.model('Incident', new mongoose.Schema({ city: String, type: String, severity: String, message: String, at: { type: Date, default: Date.now } }));
  console.log('MongoDB connected');
} catch { console.log('MongoDB unavailable, incidents kept in memory only'); }
const recent = [];

// Live data simulation (swap tick() for real IoT / open-data feeds)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const walk = (v, step, a, b) => clamp(v + (Math.random() - 0.5) * step, a, b);
const state = Object.fromEntries(CITIES.map(c => [c.id, { ...c, traffic: 30 + Math.random() * 50, aqi: 40 + Math.random() * 120, energy: 40 + Math.random() * 50, temp: 12 + Math.random() * 22, transit: 60 + Math.random() * 35, history: [] }]));

async function tick() {
  const out = [];
  for (const c of Object.values(state)) {
    c.traffic = walk(c.traffic, 10, 5, 100); c.aqi = walk(c.aqi, 14, 10, 320);
    c.energy = walk(c.energy, 8, 15, 100); c.temp = walk(c.temp, 0.8, -5, 45); c.transit = walk(c.transit, 5, 35, 100);
    c.updatedAt = Date.now(); c.history = [...c.history.slice(-29), Math.round(c.traffic)];
    if (c.aqi > 200 && Math.random() < 0.3) await raise(c, 'air', 'critical', `Hazardous air quality (AQI ${Math.round(c.aqi)})`);
    else if (c.traffic > 90 && Math.random() < 0.3) await raise(c, 'traffic', 'warning', `Gridlock: congestion at ${Math.round(c.traffic)}%`);
    else if (c.energy > 95 && Math.random() < 0.3) await raise(c, 'energy', 'warning', 'Grid load near capacity');
    await setCache(`city:${c.id}`, c); out.push(c);
  }
  await setCache('cities:all', out); io.emit('cities', out);
}
async function raise(c, type, severity, message) {
  const inc = { city: c.name, type, severity, message, at: new Date() };
  recent.unshift(inc); recent.length = Math.min(recent.length, 50); io.emit('incident', inc);
  if (Incident) Incident.create(inc).catch(() => {});
}

const app = express(); app.use(cors());
const server = http.createServer(app); const io = new Server(server, { cors: { origin: '*' } });
app.get('/health', (_, res) => res.json({ ok: true, service: 'data-service', cache: redis ? 'redis' : 'memory', hits, misses }));
app.get('/cities', async (_, res) => { const d = await getCache('cities:all'); res.set('X-Cache', d ? 'HIT' : 'MISS').json(d || Object.values(state)); });
app.get('/cities/:id', async (req, res) => {
  const d = (await getCache(`city:${req.params.id}`)) || state[req.params.id];
  d ? res.json(d) : res.status(404).json({ error: 'City not found' });
});
app.get('/incidents', async (_, res) => res.json(Incident ? await Incident.find().sort({ at: -1 }).limit(50) : recent));
io.on('connection', async s => { s.emit('cities', (await getCache('cities:all')) || Object.values(state)); s.emit('incidents', recent); });
setInterval(tick, 2000); await tick();
server.listen(PORT, () => console.log(`Data service on :${PORT}`));
