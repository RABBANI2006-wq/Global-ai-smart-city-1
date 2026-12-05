import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
const g = process.env.GATEWAY || 'http://localhost:4000';
export default defineConfig({ plugins: [react()], server: { proxy: { '/api': g, '/socket.io': { target: g, ws: true } } } });
