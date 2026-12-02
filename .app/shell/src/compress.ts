/**
 * Wrappers for the Rust commands in src-tauri/src/commands/compress.rs.
 * The upload requirements are checked in Rust only (src-tauri/src/compress/mod.rs).
 */
import { invoke } from '@tauri-apps/api/core'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { open } from '@tauri-apps/plugin-dialog'

export type AudioInfo = {
  path: string
  name: string
  sizeBytes: number
  durationSeconds: number
  kbps: number
  sampleRate: number
  channels: number
  codec: string
  containerM4a: boolean
  fastStart: boolean
  problems: string[]
}
export type ProbeRow = { path: string; info: AudioInfo | null; error: string | null }
export type ProgressStatus = 'queued' | 'running' | 'done' | 'failed'
export type Progress = { path: string; status: ProgressStatus; percent: number; output: AudioInfo | null; error: string | null }

export const AUDIO_EXTENSIONS = ['m4a', 'mp4', 'aac', 'mp3', 'wav', 'flac', 'ogg', 'opus', 'wma', 'amr', '3gp', 'webm', 'mkv', 'mov']

export const compress = {
  tool: () => invoke<string>('compress_tool'),
  probe: (paths: string[]) => invoke<ProbeRow[]>('compress_probe', { paths }),
  /** outputDir null = an output folder named folderName next to each source file */
  start: (jobs: Array<{ path: string; durationSeconds: number }>, outputDir: string | null, kbps: number, folderName: string) => invoke<void>('compress_start', { jobs, outputDir, kbps, folderName }),
  cancel: () => invoke<void>('compress_cancel'),
  onProgress: (fn: (p: Progress) => void): Promise<UnlistenFn> => listen<Progress>('compress://progress', (e) => fn(e.payload)),
  onFinished: (fn: (cancelled: boolean) => void): Promise<UnlistenFn> => listen<boolean>('compress://finished', (e) => fn(e.payload)),
  pickFiles: async (title: string, filterName: string): Promise<string[]> => {
    const r = await open({ multiple: true, title, filters: [{ name: filterName, extensions: AUDIO_EXTENSIONS }] })
    return r == null ? [] : Array.isArray(r) ? r : [r]
  },
  /** multiple = pick source folders; single = pick the output folder */
  pickFolder: async (title: string, multiple = false): Promise<string[]> => {
    const r = await open({ directory: true, multiple, title })
    return r == null ? [] : Array.isArray(r) ? r : [r]
  },
}

export const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 * 1024 ? `${(bytes / 1024 ** 3).toFixed(2)} GB` : bytes >= 1024 * 1024 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

export const formatDuration = (s: number) => {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`
}

/** "92 kbps   44.1 kHz   stereo" */
export const describeSpec = (i: AudioInfo, t: { mono: string; stereo: string }) =>
  `${Math.round(i.kbps)} kbps   ${i.sampleRate >= 1000 ? `${(i.sampleRate / 1000).toFixed(i.sampleRate % 1000 ? 1 : 0)} kHz` : `${i.sampleRate} Hz`}   ${i.channels <= 1 ? t.mono : t.stereo}`

/** Fixed output bitrate: 48 kbps mono at 24 kHz stays under the 64 kbps limit. */
export const RECOMMENDED_KBPS = 48
