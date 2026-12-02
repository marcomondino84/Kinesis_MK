import fs from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const DATA_FILE_PATH = path.resolve(process.cwd(), 'data', 'kinesis-data.json')

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/**
 * Middleware local para guardar y leer los datos de Kinesis MK en un archivo JSON real
 * en la PC, evitando depender solo del localStorage de cada navegador o URL.
 */
function localDataPersistencePlugin(): Plugin {
  const handleDataRoute = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void
  ) => {
    const urlPath = req.url?.split('?')[0]
    if (urlPath !== '/api/data') {
      next()
      return
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      try {
        const raw = await fs.readFile(DATA_FILE_PATH, 'utf8')
        const parsed = JSON.parse(raw)
        res.statusCode = 200
        res.end(JSON.stringify({ exists: true, data: parsed }))
      } catch (err) {
        const isNotFound = (err as NodeJS.ErrnoException)?.code === 'ENOENT'
        if (isNotFound) {
          res.statusCode = 200
          res.end(JSON.stringify({ exists: false, data: null }))
        } else {
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'No se pudo leer el archivo local de datos.' }))
        }
      }
      return
    }

    if (req.method === 'POST') {
      try {
        const bodyText = await readRequestBody(req)
        const parsed = JSON.parse(bodyText) as { profile?: unknown; equipment?: unknown }
        if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.equipment) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Formato de datos inválido.' }))
          return
        }
        await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true })
        await fs.writeFile(DATA_FILE_PATH, JSON.stringify(parsed, null, 2), 'utf8')
        res.statusCode = 200
        res.end(JSON.stringify({ ok: true }))
      } catch {
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'No se pudo guardar el archivo local de datos.' }))
      }
      return
    }

    res.statusCode = 405
    res.end(JSON.stringify({ error: 'Método no permitido.' }))
  }

  return {
    name: 'kinesis-local-data-persistence',
    configureServer(server) {
      server.middlewares.use(handleDataRoute)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleDataRoute)
    },
  }
}

const isGitHubPages = process.env.GITHUB_PAGES === 'true'
const basePath = isGitHubPages ? '/Kinesis_MK/' : '/'

// Configuración de Vite con React, Tailwind CSS v4 y soporte PWA para Kinesis MK
export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    localDataPersistencePlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Kinesis MK',
        short_name: 'Kinesis MK',
        description: 'Calistenia asiática adaptada a tu casa con inteligencia artificial',
        theme_color: '#0a0a0a',
        background_color: '#0a0a0a',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'es',
        start_url: basePath,
        scope: basePath,
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
})
