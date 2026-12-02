#!/usr/bin/env node
/**
 * End-to-end test of the Windows portable build: start INKCOMPRESS.exe, add a folder tree of audio files,
 * press Compress, wait, then verify every output with the bundled ffprobe and take the README screenshots.
 *
 * Usage:  node scripts/e2e-portable.mjs --in <folder with audio files> [--exe <INKCOMPRESS.exe>] [--shots docs]
 *         Input files are copied to a temporary folder first; the originals are never touched.
 * Needs:  the portable build (scripts/build-portable.mjs) and playwright-core (dev dependency).
 *         The app opens a WebView2 debug port only when INKCOMPRESS_E2E_PORT is set.
 */
import { execFileSync, spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, statSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { values: a } = parseArgs({
  options: {
    in: { type: 'string' },
    exe: { type: 'string', default: path.join(root, 'release', 'INKCOMPRESS-portable-win64', 'INKCOMPRESS.exe') },
    shots: { type: 'string', default: path.join(root, 'docs') },
    port: { type: 'string', default: '9333' },
  },
})
if (!a.in || !existsSync(a.in)) throw new Error('--in <folder with audio files> is required')

const work = mkdtempSync(path.join(os.tmpdir(), 'inkcompress-e2e-'))
const files = readdirSync(a.in).filter((f) => /\.(m4a|mp3|wav|flac|ogg|opus|aac)$/i.test(f))
// Spread files over nested folders to test recursive folder scanning.
const sub = (i) => (i % 3 === 0 ? '' : i % 3 === 1 ? 'ภาค 1' : path.join('ภาค 2', 'ตอนท้าย'))
files.forEach((f, i) => {
  mkdirSync(path.join(work, sub(i)), { recursive: true })
  cpSync(path.join(a.in, f), path.join(work, sub(i), f))
})
const checks = []
const check = (name, ok, detail = '') => {
  checks.push({ name, ok: !!ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}
const setSize = (page, width, height) =>
  page.evaluate(([w, h]) => window.__TAURI_INTERNALS__.invoke('plugin:window|set_size', { label: 'main', value: { Logical: { width: w, height: h } } }), [width, height])

const env = { ...process.env, INKCOMPRESS_E2E_PORT: a.port }
delete env.ELECTRON_RUN_AS_NODE
const app = spawn(a.exe, [], { env, stdio: 'ignore', detached: false })
let browser
try {
  for (let i = 0; i < 60 && !browser; i++) {
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${a.port}`).catch(() => null)
    if (!browser) await new Promise((r) => setTimeout(r, 500))
  }
  if (!browser) throw new Error('could not attach to WebView2')
  const page = browser.contexts()[0].pages()[0]
  // Thai first (the selectors below use the Thai UI); English is checked at the end.
  await page.evaluate(() => localStorage.setItem('inkcompress.lang', 'th'))
  await page.reload()
  await page.waitForSelector('text=ลากไฟล์เสียงมาวางตรงนี้', { timeout: 20000 })
  check('app starts and shows the drop zone', true)
  // Screenshots use the default window size from tauri.conf.json, not a size remembered from an earlier run.
  await setSize(page, 760, 640)
  await page.waitForTimeout(400)
  mkdirSync(a.shots, { recursive: true })
  await page.screenshot({ path: path.join(a.shots, 'screenshot-empty.png') })

  const t0 = Date.now()
  await page.evaluate((dir) => window.__inkAdd([dir]), work)
  await page.waitForFunction((n) => document.querySelectorAll('section > div').length >= n && !document.body.innerText.includes('ตรวจอยู่'), files.length, { timeout: 60000 })
  const probeMs = Date.now() - t0
  // Status chips are spans whose whole text is the label (the footer summary is not counted).
  const needs = await page.locator('span', { hasText: /^ต้องย่อ$/ }).count()
  check(`folder with ${files.length} files is scanned`, true, `${probeMs} ms, ${needs} need compressing`)

  const btn = page.getByRole('button', { name: /^ย่อ \d+ ไฟล์$/ })
  check('compress button shows the file count', await btn.isEnabled(), await btn.innerText())
  const t1 = Date.now()
  await btn.click()
  // Finished = no queued or percentage chip left, and at least one final chip.
  await page.waitForFunction(
    () => {
      const chips = [...document.querySelectorAll('span')].map((e) => e.textContent?.trim() ?? '')
      return !chips.some((t) => t === 'รอคิว' || /^\d+%$/.test(t)) && chips.some((t) => t === 'เสร็จ อัปได้แล้ว' || t === 'ไม่สำเร็จ' || t === 'ตรวจไม่ผ่าน')
    },
    null,
    { timeout: 600000 },
  )
  const compressMs = Date.now() - t1
  const done = await page.locator('span', { hasText: /^เสร็จ อัปได้แล้ว$/ }).count()
  check(`all files compressed (${done}/${needs})`, done === needs, `${(compressMs / 1000).toFixed(1)} s`)
  await page.screenshot({ path: path.join(a.shots, 'screenshot.png') })
  await page.getByRole('radio', { name: 'มืด' }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(a.shots, 'screenshot-dark.png') })
  await page.getByRole('radio', { name: 'สว่าง' }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(a.shots, 'screenshot-light.png') })
  await page.getByRole('radio', { name: 'อัตโนมัติ' }).click()
  await page.getByRole('radio', { name: 'EN' }).click()
  await page.waitForTimeout(300)
  check('English UI', (await page.locator('span', { hasText: /^Done, ready$/ }).count()) === needs)
  await page.screenshot({ path: path.join(a.shots, 'screenshot-en.png') })
  await page.getByRole('radio', { name: 'ไทย' }).click()
  // Smallest window allowed by tauri.conf.json: nothing may overflow horizontally.
  await setSize(page, 600, 520)
  await page.waitForTimeout(500)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check('no horizontal overflow at 600x520', overflow <= 0, `${overflow}px`)
  await page.screenshot({ path: path.join(a.shots, 'screenshot-small.png') })

  // Verify outputs with ffprobe, independently of the app code.
  const outDirs = [...new Set(files.map((f, i) => path.join(work, sub(i), 'ย่อแล้ว')))]
  const outPaths = outDirs.flatMap((d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.m4a')).map((f) => path.join(d, f)) : []))
  check(`outputs are next to their sources (${outDirs.length} folders)`, outPaths.length === needs, `${outPaths.length} files`)
  const ffprobe = path.join(path.dirname(a.exe), 'ffprobe.exe')
  let allPass = true
  for (const p of outPaths) {
    const j = JSON.parse(execFileSync(ffprobe, ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,profile,sample_rate,channels:format=duration', '-of', 'json', p]))
    const s = j.streams[0]
    const kbps = (statSync(p).size * 8) / Number(j.format.duration) / 1000
    const ok = s.codec_name === 'aac' && s.profile === 'LC' && Number(s.sample_rate) <= 32000 && s.channels === 1 && kbps <= 64
    if (!ok) allPass = false
    console.log(`      ${path.relative(work, p)}: ${s.codec_name} ${s.profile} ${s.sample_rate} Hz ${s.channels} ch ${kbps.toFixed(1)} kbps${ok ? '' : '  <- FAIL'}`)
  }
  check('ffprobe: AAC-LC, <= 32 kHz, mono, <= 64 kbps for every output', allPass && outPaths.length > 0)
  check('original files are untouched', files.every((f, i) => existsSync(path.join(work, sub(i), f))))
  console.log(`\n${checks.filter((c) => c.ok).length}/${checks.length} passed, scan ${probeMs} ms, compress ${(compressMs / 1000).toFixed(1)} s`)
} finally {
  await browser?.close().catch(() => {})
  app.kill()
}
process.exit(checks.every((c) => c.ok) ? 0 : 1)
