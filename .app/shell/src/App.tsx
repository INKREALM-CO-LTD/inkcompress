import { useEffect, useMemo, useRef, useState } from 'react'
import { getCurrentWebview } from '@tauri-apps/api/webview'
import { invoke } from '@tauri-apps/api/core'
import { message } from '@tauri-apps/plugin-dialog'
import { Codicon, cn } from './ui'
import { RECOMMENDED_KBPS, compress, describeSpec, formatDuration, formatSize, type AudioInfo, type ProgressStatus } from './compress'
import { errorText, problemText, useLang, type Dict, type Lang } from './i18n'

/**
 * One screen, three steps: add files or folders, see which files need compressing, compress.
 * New files go to an output folder next to each source file, or to a folder chosen for this run.
 * The output folder is not remembered between runs, so results of different batches never mix.
 */

type Row = {
  path: string
  name: string
  info: AudioInfo | null
  error: string | null
  status: 'checking' | 'ok' | 'needs' | ProgressStatus
  percent: number
  output: AudioInfo | null
}

/** 44 px controls; one filled primary button per screen */
const BTN = 'inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-[15px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus disabled:cursor-not-allowed disabled:opacity-40'
const BTN_PRIMARY = `${BTN} bg-brand text-brand-on hover:bg-brand/90`
const BTN_PLAIN = `${BTN} bg-raised text-fg hover:bg-sunken`

type ThemeMode = 'auto' | 'light' | 'dark'
const THEME_KEY = 'inkcompress.theme'

/** Theme: system, light or dark (saved) */
function useTheme(): [ThemeMode, (m: ThemeMode) => void] {
  const [mode, setMode] = useState<ThemeMode>(() => (localStorage.getItem(THEME_KEY) as ThemeMode) || 'auto')
  useEffect(() => {
    localStorage.setItem(THEME_KEY, mode)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => document.documentElement.classList.toggle('dark', mode === 'dark' || (mode === 'auto' && mq.matches))
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [mode])
  return [mode, setMode]
}

/** Text labels rather than icons */
const THEMES: Array<{ id: ThemeMode; key: 'themeAuto' | 'themeLight' | 'themeDark' }> = [
  { id: 'auto', key: 'themeAuto' },
  { id: 'light', key: 'themeLight' },
  { id: 'dark', key: 'themeDark' },
]
const LANGS: Array<{ id: Lang; label: string }> = [
  { id: 'th', label: 'ไทย' },
  { id: 'en', label: 'EN' },
]

export default function App() {
  const [theme, setTheme] = useTheme()
  const [lang, setLang, t] = useLang()
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [toolMissing, setToolMissing] = useState(false)
  /** null = output folder next to each source file */
  const [outputDir, setOutputDir] = useState<string | null>(null)
  const rowsRef = useRef(rows)
  rowsRef.current = rows
  // Used by scripts/e2e-portable.mjs to add files the same way a drop does.
  ;(window as unknown as { __inkAdd?: (p: string[]) => Promise<void> }).__inkAdd = (p) => addPaths(p)

  useEffect(() => {
    compress.tool().catch(() => setToolMissing(true))
    const offs = [
      compress.onProgress((p) =>
        setRows((rs) => rs.map((r) => (r.path === p.path ? { ...r, status: p.status, percent: p.percent, output: p.output ?? r.output, error: p.error } : r))),
      ),
      compress.onFinished(() => setBusy(false)),
      getCurrentWebview().onDragDropEvent((e) => {
        if (e.payload.type === 'enter' || e.payload.type === 'over') setDragging(true)
        else if (e.payload.type === 'leave') setDragging(false)
        else if (e.payload.type === 'drop') {
          setDragging(false)
          void addPaths(e.payload.paths)
        }
      }),
    ]
    return () => offs.forEach((p) => void p.then((off) => off()))
  }, [])

  async function addPaths(paths: string[]) {
    if (!paths.length) return
    const known = new Set(rowsRef.current.map((r) => r.path))
    const placeholders = paths
      .filter((p) => !known.has(p))
      .map<Row>((p) => ({ path: p, name: p.split(/[\\/]/).pop() ?? p, info: null, error: null, status: 'checking', percent: 0, output: null }))
    setRows((rs) => [...rs, ...placeholders])
    const probed = await compress.probe(paths)
    setRows((rs) => {
      // Folders expand to many files: replace the placeholder rows with the real results.
      const sent = new Set(paths)
      const kept = rs.filter((r) => !(sent.has(r.path) && r.status === 'checking'))
      const have = new Set(kept.map((r) => r.path))
      const fresh = probed
        .filter((p) => !have.has(p.path))
        .map<Row>((p) => ({
          path: p.path,
          name: p.info?.name ?? p.path.split(/[\\/]/).pop() ?? p.path,
          info: p.info,
          error: p.error,
          status: p.error ? 'failed' : p.info && p.info.problems.length === 0 ? 'ok' : 'needs',
          percent: 0,
          output: null,
        }))
      return [...kept, ...fresh]
    })
  }

  const todo = rows.filter((r) => (r.status === 'needs' || (r.status === 'failed' && r.info)) && r.info)
  const counts = useMemo(() => {
    const c = { needs: 0, ok: 0, done: 0, failed: 0, running: 0 }
    for (const r of rows) {
      if (r.status === 'needs') c.needs++
      else if (r.status === 'ok') c.ok++
      else if (r.status === 'done') c.done++
      else if (r.status === 'failed') c.failed++
      else if (r.status === 'running' || r.status === 'queued') c.running++
    }
    return c
  }, [rows])

  async function start() {
    if (!todo.length) return
    setBusy(true)
    try {
      await compress.start(
        todo.map((r) => ({ path: r.path, durationSeconds: r.info!.durationSeconds })),
        outputDir,
        RECOMMENDED_KBPS,
        t.outputFolderName,
      )
    } catch (e) {
      setBusy(false)
      void message(errorText(t, String(e)), { title: t.startFailed, kind: 'error' })
    }
  }

  const resultDir = outputDir ?? rows.find((r) => r.output)?.output?.path.replace(/[\\/][^\\/]+$/, '')
  const summary = [
    counts.needs && t.sumNeeds(counts.needs),
    counts.running && t.sumRunning(counts.running),
    counts.done && t.sumDone(counts.done),
    counts.ok && t.sumOk(counts.ok),
    counts.failed && t.sumFailed(counts.failed),
  ].filter(Boolean) as string[]

  return (
    <div className="flex h-screen flex-col bg-page">
      <main className={cn('mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-4 px-4 pb-4 pt-5 sm:px-6 sm:pt-6', rows.length === 0 && 'justify-center')}>
        <header className="flex flex-wrap items-center gap-3">
          <img src="/logo.png" alt="" className="h-11 w-11 rounded-control" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[22px] font-semibold leading-tight">{t.title}</h1>
            <p className="text-[14px] text-muted">{t.subtitle}</p>
          </div>
          <div role="radiogroup" aria-label={t.langLabel} className="flex rounded-control bg-raised p-1">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={lang === l.id}
                onClick={() => setLang(l.id)}
                className={cn('h-9 rounded-[9px] px-3 text-[14px] transition-colors', lang === l.id ? 'bg-card font-medium text-fg shadow-sm' : 'text-muted hover:text-fg')}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div role="radiogroup" aria-label={t.themeLabel} className="flex rounded-control bg-raised p-1">
            {THEMES.map((th_) => (
              <button
                key={th_.id}
                type="button"
                role="radio"
                aria-checked={theme === th_.id}
                onClick={() => setTheme(th_.id)}
                className={cn('h-9 rounded-[9px] px-3 text-[14px] transition-colors', theme === th_.id ? 'bg-card font-medium text-fg shadow-sm' : 'text-muted hover:text-fg')}
              >
                {t[th_.key]}
              </button>
            ))}
          </div>
        </header>

        {toolMissing && (
          <div className="flex items-center gap-2 rounded-card bg-bad-soft px-4 py-3 text-[14px] text-bad-text">
            <Codicon name="error" size={16} /> {t.toolMissing}
          </div>
        )}

        {/* 1. Drop zone */}
        <button
          type="button"
          onClick={() => void compress.pickFiles(t.pickFilesTitle, t.audioFiles).then(addPaths)}
          className={cn(
            'flex shrink-0 flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed bg-card px-6 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus',
            // Fixed height (does not stretch with the window); shrinks once files are listed.
            rows.length ? 'h-28' : 'h-56',
            dragging ? 'border-brand bg-brand/5' : 'border-divider hover:border-control',
          )}
        >
          <Codicon name="cloud-upload" size={rows.length ? 26 : 40} className="text-muted" />
          <span className="text-[17px] font-medium">{t.dropTitle}</span>
          <span className="text-[14px] text-muted">{t.dropHint}</span>
        </button>

        <div className="-mt-2 flex shrink-0 justify-center">
          <button type="button" className={BTN_PLAIN} disabled={busy} onClick={() => void compress.pickFolder(t.pickFoldersTitle, true).then(addPaths)}>
            <Codicon name="folder-opened" /> {t.pickFolders}
          </button>
        </div>

        {/* Output folder: the only setting */}
        <div className="shrink-0 rounded-card bg-card">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] text-muted">{t.outputLabel}</div>
            <div className="truncate text-[15px]" title={outputDir ?? undefined}>
              {outputDir ?? t.outputDefault(t.outputFolderName)}
            </div>
          </div>
          {outputDir && (
            <button type="button" className={BTN_PLAIN} disabled={busy} onClick={() => setOutputDir(null)}>
              {t.useBeside}
            </button>
          )}
          <button type="button" className={BTN_PLAIN} disabled={busy} onClick={() => void compress.pickFolder(t.pickOutputTitle).then((p) => p[0] && setOutputDir(p[0]))}>
            {t.change}
          </button>
        </div>
        </div>

        {/* 2. File list */}
        {rows.length > 0 && (
          <section className="min-h-0 flex-1 overflow-auto rounded-card bg-card">
            {rows.map((r, i) => (
              <FileRow key={r.path} row={r} last={i === rows.length - 1} t={t} />
            ))}
          </section>
        )}
      </main>

      {/* 3. Summary and actions */}
      <footer className="shrink-0 border-t border-divider bg-card">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-3 px-6 py-3">
          <div className="min-w-0 flex-1 truncate text-[14px] text-muted">{rows.length === 0 ? t.noFiles : summary.join('   ')}</div>
          {rows.length > 0 && !busy && (
            <button type="button" className={BTN_PLAIN} onClick={() => setRows([])}>
              {t.clear}
            </button>
          )}
          {resultDir && !busy && (
            <button type="button" className={BTN_PLAIN} onClick={() => void invoke('open_folder', { path: resultDir })}>
              {t.openFolder}
            </button>
          )}
          {busy ? (
            <button type="button" className={BTN_PLAIN} onClick={() => void compress.cancel()}>
              {t.stop}
            </button>
          ) : (
            <button type="button" className={BTN_PRIMARY} disabled={todo.length === 0} onClick={() => void start()}>
              {t.compressN(todo.length)}
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}

function FileRow({ row: r, last, t }: { row: Row; last: boolean; t: Dict }) {
  const saved = r.output && r.info ? Math.max(0, Math.round((1 - r.output.sizeBytes / r.info.sizeBytes) * 100)) : null
  const outputFails = r.status === 'done' && r.output && r.output.problems.length > 0
  return (
    <div className="relative flex min-h-[60px] items-center gap-3 px-4 py-3">
      {r.status === 'running' && <div className="absolute inset-y-0 left-0 bg-brand/10 transition-[width]" style={{ width: `${r.percent}%` }} />}
      <StatusIcon status={r.status} failedOutput={!!outputFails} />
      <div className="relative min-w-0 flex-1">
        <div className="truncate text-[15px]" title={r.path}>
          {r.name}
        </div>
        <div className="truncate text-[13px] text-muted">
          {r.status === 'checking' && t.checking}
          {r.info && !r.output && `${describeSpec(r.info, t)}   ${formatSize(r.info.sizeBytes)}   ${formatDuration(r.info.durationSeconds)}`}
          {r.output && `${describeSpec(r.output, t)}   ${formatSize(r.output.sizeBytes)}${saved ? `   ${t.smaller(saved)}` : ''}`}
        </div>
        {r.status === 'needs' && r.info && <div className="text-[13px] text-warn-text">{r.info.problems.map((p) => problemText(t, p)).join('   ')}</div>}
        {r.status === 'failed' && <div className="text-[13px] text-bad-text">{errorText(t, r.error)}</div>}
        {outputFails && <div className="text-[13px] text-bad-text">{t.stillFails} {r.output!.problems.map((p) => problemText(t, p)).join('   ')}</div>}
      </div>
      <div className="relative shrink-0 text-right text-[14px]">
        <StatusLabel row={r} failedOutput={!!outputFails} t={t} />
      </div>
      {/* Inset divider */}
      {!last && <div className="absolute bottom-0 left-12 right-0 h-px bg-divider" />}
    </div>
  )
}

function StatusIcon({ status, failedOutput }: { status: Row['status']; failedOutput: boolean }) {
  const cls = 'relative shrink-0'
  if (status === 'checking' || status === 'running') return <Codicon name="loading" spin size={18} className={`${cls} text-muted`} />
  if (failedOutput || status === 'failed') return <Codicon name="error" size={18} className={`${cls} text-bad-text`} />
  if (status === 'ok' || status === 'done') return <Codicon name="pass-filled" size={18} className={`${cls} text-ok-text`} />
  if (status === 'queued') return <Codicon name="clock" size={18} className={`${cls} text-muted`} />
  return <Codicon name="warning" size={18} className={`${cls} text-warn-text`} />
}

/** Status chip */
const CHIP = 'inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium tabular-nums'
const CHIP_TONE = {
  muted: `${CHIP} bg-raised text-muted`,
  ok: `${CHIP} bg-ok-soft text-ok-text`,
  warn: `${CHIP} bg-warn-soft text-warn-text`,
  bad: `${CHIP} bg-bad-soft text-bad-text`,
  brand: `${CHIP} bg-brand/15 text-brand-text`,
}

function StatusLabel({ row: r, failedOutput, t }: { row: Row; failedOutput: boolean; t: Dict }) {
  switch (r.status) {
    case 'checking':
      return <span className={CHIP_TONE.muted}>{t.chip.checking}</span>
    case 'ok':
      return <span className={CHIP_TONE.ok}>{t.chip.ok}</span>
    case 'needs':
      return <span className={CHIP_TONE.warn}>{t.chip.needs}</span>
    case 'queued':
      return <span className={CHIP_TONE.muted}>{t.chip.queued}</span>
    case 'running':
      return <span className={CHIP_TONE.brand}>{Math.floor(r.percent)}%</span>
    case 'done':
      return failedOutput ? <span className={CHIP_TONE.bad}>{t.chip.doneBad}</span> : <span className={CHIP_TONE.ok}>{t.chip.done}</span>
    case 'failed':
      return <span className={CHIP_TONE.bad}>{t.chip.failed}</span>
  }
}
