/**
 * UI text in Thai and English. Defaults to the system language; the choice is saved in localStorage.
 * Problem and error codes from Rust (src-tauri/src/compress) are translated here.
 */
import { useEffect, useState } from 'react'

export type Lang = 'th' | 'en'
const LANG_KEY = 'inkcompress.lang'

const th = {
  title: 'ย่อไฟล์เสียง',
  subtitle: 'ให้อัปขึ้น INKREALM ได้ทันที',
  themeLabel: 'ธีม',
  themeAuto: 'อัตโนมัติ',
  themeLight: 'สว่าง',
  themeDark: 'มืด',
  langLabel: 'ภาษา',
  toolMissing: 'ไม่พบตัวแปลงเสียง ติดตั้งโปรแกรมใหม่อีกครั้ง',
  dropTitle: 'ลากไฟล์เสียงมาวางตรงนี้',
  dropHint: 'หรือกดเพื่อเลือกไฟล์ ลากได้หลายไฟล์และหลายโฟลเดอร์ รวมโฟลเดอร์ย่อย',
  pickFolders: 'เลือกโฟลเดอร์',
  pickFoldersTitle: 'เลือกโฟลเดอร์ที่มีไฟล์เสียง (เลือกได้หลายโฟลเดอร์)',
  pickFilesTitle: 'เลือกไฟล์เสียง',
  audioFiles: 'ไฟล์เสียง',
  outputLabel: 'เก็บไฟล์ใหม่ที่',
  outputDefault: (folder: string) => `โฟลเดอร์ “${folder}” ข้างไฟล์เดิม`,
  outputFolderName: 'ย่อแล้ว',
  useBeside: 'ใช้ข้างไฟล์เดิม',
  change: 'เปลี่ยน',
  pickOutputTitle: 'เลือกที่เก็บไฟล์ใหม่',
  noFiles: 'ยังไม่มีไฟล์',
  sumNeeds: (n: number) => `ต้องย่อ ${n}`,
  sumRunning: (n: number) => `กำลังย่อ ${n}`,
  sumDone: (n: number) => `เสร็จ ${n}`,
  sumOk: (n: number) => `ผ่านอยู่แล้ว ${n}`,
  sumFailed: (n: number) => `ไม่สำเร็จ ${n}`,
  clear: 'ล้าง',
  openFolder: 'เปิดโฟลเดอร์',
  stop: 'หยุด',
  compressN: (n: number) => (n ? `ย่อ ${n} ไฟล์` : 'ย่อไฟล์'),
  startFailed: 'เริ่มย่อไม่ได้',
  checking: 'กำลังตรวจไฟล์',
  smaller: (p: number) => `เล็กลง ${p}%`,
  stillFails: 'ยังไม่ผ่าน',
  mono: 'โมโน',
  stereo: 'สเตอริโอ',
  chip: { checking: 'ตรวจอยู่', ok: 'อัปได้เลย', needs: 'ต้องย่อ', queued: 'รอคิว', done: 'เสร็จ อัปได้แล้ว', doneBad: 'ตรวจไม่ผ่าน', failed: 'ไม่สำเร็จ' },
  problem: {
    container: (v: string) => `ไม่ใช่ไฟล์ M4A (.${v})`,
    codec: (v: string) => `ไม่ใช่ AAC-LC (${v})`,
    bitrate: (v: string) => `บิตเรต ${v} kbps (เกิน 64)`,
    sample_rate: (v: string) => `sample rate ${v} Hz (เกิน 32000)`,
    stereo: (v: string) => `สเตอริโอ ${v} ช่อง (ต้องโมโน)`,
    faststart: () => 'ไม่ใช่ Fast Start (moov อยู่ท้ายไฟล์)',
  },
  error: {
    E_READ: 'อ่านไฟล์เสียงไม่ได้',
    E_OPEN: 'เปิดไฟล์ไม่ได้',
    E_TOOL: 'ไม่พบตัวแปลงเสียง',
    E_NOAUDIO: 'ไฟล์นี้ไม่มีเสียง',
    E_DIR: 'สร้างโฟลเดอร์ผลลัพธ์ไม่ได้',
    E_SAVE: 'บันทึกไฟล์ไม่ได้',
    E_CANCEL: 'หยุดแล้ว',
    E_FAIL: 'ย่อไม่สำเร็จ',
    E_EMPTY: 'ไม่มีไฟล์ที่ต้องย่อ',
  },
}

export type Dict = typeof th

const en: Dict = {
  title: 'Compress audio',
  subtitle: 'Ready to upload to INKREALM',
  themeLabel: 'Theme',
  themeAuto: 'Auto',
  themeLight: 'Light',
  themeDark: 'Dark',
  langLabel: 'Language',
  toolMissing: 'Audio converter not found. Please reinstall the app.',
  dropTitle: 'Drop audio files here',
  dropHint: 'or click to choose files. Many files and folders, including subfolders.',
  pickFolders: 'Choose folders',
  pickFoldersTitle: 'Choose folders with audio files (multiple allowed)',
  pickFilesTitle: 'Choose audio files',
  audioFiles: 'Audio files',
  outputLabel: 'Save new files to',
  outputDefault: (folder: string) => `A “${folder}” folder next to the originals`,
  outputFolderName: 'Compressed',
  useBeside: 'Next to originals',
  change: 'Change',
  pickOutputTitle: 'Choose where to save new files',
  noFiles: 'No files yet',
  sumNeeds: (n: number) => `To compress ${n}`,
  sumRunning: (n: number) => `Compressing ${n}`,
  sumDone: (n: number) => `Done ${n}`,
  sumOk: (n: number) => `Already OK ${n}`,
  sumFailed: (n: number) => `Failed ${n}`,
  clear: 'Clear',
  openFolder: 'Open folder',
  stop: 'Stop',
  compressN: (n: number) => (n ? `Compress ${n} file${n === 1 ? '' : 's'}` : 'Compress'),
  startFailed: 'Could not start',
  checking: 'Checking file',
  smaller: (p: number) => `${p}% smaller`,
  stillFails: 'Still fails',
  mono: 'mono',
  stereo: 'stereo',
  chip: { checking: 'Checking', ok: 'Ready', needs: 'Needs compressing', queued: 'Queued', done: 'Done, ready', doneBad: 'Check failed', failed: 'Failed' },
  problem: {
    container: (v: string) => `Not an M4A file (.${v})`,
    codec: (v: string) => `Not AAC-LC (${v})`,
    bitrate: (v: string) => `Bitrate ${v} kbps (over 64)`,
    sample_rate: (v: string) => `Sample rate ${v} Hz (over 32000)`,
    stereo: (v: string) => `Stereo, ${v} channels (must be mono)`,
    faststart: () => 'Not Fast Start (moov at the end)',
  },
  error: {
    E_READ: 'Could not read the audio file',
    E_OPEN: 'Could not open the file',
    E_TOOL: 'Audio converter not found',
    E_NOAUDIO: 'This file has no audio',
    E_DIR: 'Could not create the output folder',
    E_SAVE: 'Could not save the file',
    E_CANCEL: 'Stopped',
    E_FAIL: 'Compression failed',
    E_EMPTY: 'Nothing to compress',
  },
}

const DICTS: Record<Lang, Dict> = { th, en }

function initialLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY)
  if (saved === 'th' || saved === 'en') return saved
  return (navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en'
}

export function useLang(): [Lang, (l: Lang) => void, Dict] {
  const [lang, setLang] = useState<Lang>(initialLang)
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang)
    document.documentElement.lang = lang
  }, [lang])
  return [lang, setLang, DICTS[lang]]
}

/** "bitrate:92" -> text in the current language */
export function problemText(t: Dict, code: string): string {
  const i = code.indexOf(':')
  const kind = (i < 0 ? code : code.slice(0, i)) as keyof Dict['problem']
  const value = i < 0 ? '' : code.slice(i + 1)
  const fn = t.problem[kind]
  return fn ? fn(value) : code
}

/** "E_FAIL:<detail>" -> "<label>: <detail>" */
export function errorText(t: Dict, raw: string | null): string {
  if (!raw) return ''
  const m = /^(E_[A-Z]+):?(.*)$/s.exec(raw)
  if (!m) return raw
  const label = t.error[m[1] as keyof Dict['error']] ?? m[1]
  const detail = m[2].trim()
  return detail ? `${label}: ${detail}` : label
}
