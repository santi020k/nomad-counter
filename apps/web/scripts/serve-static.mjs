import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { createStaticPreviewServer } from '@santi020k/site/verify'

// Serves the built site with its _headers file, so tests see the security policy that visitors get.
const root = fileURLToPath(new URL('../dist/', import.meta.url))
const port = Number.parseInt(process.env.PORT ?? '4398', 10)
const server = createStaticPreviewServer(root)

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`Built site ready at http://127.0.0.1:${String(port)}\n`)
})

const stop = () => {
  server.close(() => process.exit(0))
}

process.once('SIGINT', stop)
process.once('SIGTERM', stop)
