import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // qrandom.io — real quantum (vacuum fluctuations). Keyless
      '/qrng': {
        target: 'https://qrandom.io',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/qrng/, ''),
      },
      // lfdr QRNG (OTH Regensburg) — real quantum, ID Quantique hardware. Keyless
      '/lfdr': {
        target: 'https://lfdr.de',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/lfdr/, ''),
      },
      // NIST randomness beacon — signed government beacon (Interoperable 2.0). Keyless.
      '/nist': {
        target: 'https://beacon.nist.gov',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/nist/, ''),
      },
      // Brazilian INMETRO beacon — signed beacon (Interoperable 2.0). Keyless
      '/inmetro': {
        target: 'https://beacon.inmetro.gov.br',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/inmetro/, ''),
      },
      // ANU Quantum Numbers — real quantum (vacuum). Needs a free API key:
      '/anu': {
        target: 'https://api.quantumnumbers.anu.edu.au',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/anu/, ''),
        headers: process.env.ANU_API_KEY ? { 'x-api-key': process.env.ANU_API_KEY } : {},
      },
      // CURBy — CU Boulder / NIST randomness beacon (keyless)
      '/curby': {
        target: 'https://api.entwine.me',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/curby/, ''),
      },
    },
  },
})
