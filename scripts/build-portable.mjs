#!/usr/bin/env node
/**
 * Build the Windows portable package: one folder, no installer.
 * INKCOMPRESS.exe + inkcompress-cli.exe + ffmpeg/ffprobe (LGPL shared build) + licenses, zipped.
 *
 * Usage:  node scripts/build-portable.mjs --ffmpeg <ffmpeg bin folder> [--skip-build]
 *         ffmpeg: https://github.com/BtbN/FFmpeg-Builds/releases (win64-lgpl-shared); the bin folder
 *         holds ffmpeg.exe, ffprobe.exe and the DLLs.
 * Output: release/INKCOMPRESS-portable-win64/ and release/INKCOMPRESS-portable-win64.zip
 */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const shell = path.join(root, '.app', 'shell')
const tauriDir = path.join(shell, 'src-tauri')
const { values: a } = parseArgs({ options: { ffmpeg: { type: 'string' }, 'skip-build': { type: 'boolean', default: false } } })
if (!a.ffmpeg || !existsSync(path.join(a.ffmpeg, 'ffmpeg.exe')) || !existsSync(path.join(a.ffmpeg, 'ffprobe.exe'))) {
  console.error('--ffmpeg <folder containing ffmpeg.exe and ffprobe.exe> is required')
  process.exit(2)
}

const win = process.platform === 'win32'
if (!a['skip-build']) {
  console.log('Building the app (release)...')
  execFileSync(win ? 'pnpm.cmd' : 'pnpm', ['tauri', 'build', '--no-bundle'], { cwd: shell, stdio: 'inherit', shell: win })
  console.log('Building the CLI (release)...')
  execFileSync('cargo', ['build', '--release', '--bin', 'inkcompress-cli'], { cwd: tauriDir, stdio: 'inherit' })
}
const release = path.join(tauriDir, 'target', 'release')
const exe = path.join(release, 'inkcompress.exe')
const cli = path.join(release, 'inkcompress-cli.exe')
for (const f of [exe, cli]) if (!existsSync(f)) throw new Error(`missing ${f}`)

const out = path.join(root, 'release', 'INKCOMPRESS-portable-win64')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
cpSync(exe, path.join(out, 'INKCOMPRESS.exe'))
cpSync(cli, path.join(out, 'inkcompress-cli.exe'))
// ffmpeg next to the executables: compress::tool_path looks there first.
for (const f of readdirSync(a.ffmpeg)) {
  if (/^(ffmpeg|ffprobe)\.exe$|\.dll$/i.test(f)) cpSync(path.join(a.ffmpeg, f), path.join(out, f))
}
cpSync(path.join(root, 'LICENSE'), path.join(out, 'LICENSE.txt'))
if (existsSync(path.join(a.ffmpeg, 'FFMPEG-LICENSE.txt'))) cpSync(path.join(a.ffmpeg, 'FFMPEG-LICENSE.txt'), path.join(out, 'FFMPEG-LICENSE.txt'))
cpSync(path.join(root, 'THIRD-PARTY-NOTICES.md'), path.join(out, 'THIRD-PARTY-NOTICES.txt'))
writeFileSync(
  path.join(out, 'README.txt'),
  [
    'INKCOMPRESS',
    'Compress audio files to the INKREALM upload requirements.',
    'ย่อไฟล์เสียงให้ตรงเกณฑ์อัปโหลดของ INKREALM',
    '',
    'Desktop app / โปรแกรม',
    '  1. Open INKCOMPRESS.exe / เปิด INKCOMPRESS.exe',
    '  2. Drop audio files or folders / ลากไฟล์เสียงหรือโฟลเดอร์มาวาง',
    '  3. Press Compress / กดปุ่ม “ย่อ”',
    '  New files are saved in a folder named “ย่อแล้ว” next to each original.',
    '  ไฟล์ใหม่อยู่ในโฟลเดอร์ “ย่อแล้ว” ข้างไฟล์เดิม',
    '',
    'Command line / คำสั่ง',
    '  inkcompress-cli "D:\\Audiobook"',
    '  inkcompress-cli --help',
    '',
    'Keep the ffmpeg files in this folder. No installation is needed.',
    'ไม่ต้องติดตั้ง ห้ามย้ายไฟล์ ffmpeg ออกจากโฟลเดอร์นี้',
    '',
    'https://github.com/INKREALM-CO-LTD/inkcompress',
  ].join('\r\n'),
)

// Versionless name so releases/latest/download/INKCOMPRESS-portable-win64.zip always works.
const zip = path.join(root, 'release', 'INKCOMPRESS-portable-win64.zip')
rmSync(zip, { force: true })
execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${out}\\*' -DestinationPath '${zip}' -CompressionLevel Optimal`], { stdio: 'inherit' })
const mb = (p) => (statSync(p).size / 1024 / 1024).toFixed(1)
console.log(`${zip} (${mb(zip)} MB, ${readdirSync(out).length} files)`)
