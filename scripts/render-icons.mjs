// Renders public/icon.svg to the PNG sizes the manifest uses, with headless Chrome.
// Usage: npm run icons   (set CHROME_PATH if Chrome is not in a standard location)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const svg = readFileSync(join(root, 'public/icon.svg'), 'utf8')
const sizes = [16, 32, 48, 128]

const candidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
]
const chrome = candidates.find((path) => path && existsSync(path))
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.')

const work = mkdtempSync(join(tmpdir(), 'ppo-icons-'))
try {
  for (const size of sizes) {
    const html = join(work, `icon-${size}.html`)
    writeFileSync(
      html,
      `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
    )
    execFileSync(
      chrome,
      [
        '--headless',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--default-background-color=00000000',
        `--window-size=${size},${size}`,
        `--user-data-dir=${join(work, 'profile')}`,
        `--screenshot=${join(root, `public/icons/icon-${size}.png`)}`,
        `file://${html}`,
      ],
      { stdio: 'ignore' },
    )
    console.log(`public/icons/icon-${size}.png`)
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
