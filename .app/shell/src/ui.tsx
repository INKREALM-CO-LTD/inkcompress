/** Icon (@vscode/codicons) and className helper */
import type { CSSProperties } from 'react'

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

export function Codicon({ name, size = 16, spin = false, className }: { name: string; size?: number; spin?: boolean; className?: string }) {
  const style: CSSProperties = { fontSize: size, lineHeight: `${size}px`, width: size, height: size }
  return <span role="img" aria-hidden className={cn('codicon inline-flex shrink-0 items-center justify-center', `codicon-${name}`, spin && 'codicon-modifier-spin', className)} style={style} />
}
