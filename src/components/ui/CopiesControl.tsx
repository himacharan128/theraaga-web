'use client'

import { MAX_COPIES, copiesLabel } from '@/lib/book-request'

/**
 * "Request a copy" until a copy is chosen, then minus, the count and plus.
 * Each button is a 48px target; the count is announced as it changes.
 */
export function CopiesControl({
  label,
  copies,
  onChange,
}: {
  label: string
  copies: number
  onChange: (n: number) => void
}) {
  if (copies === 0) {
    return (
      <button type="button" className="btn btn-secondary min-h-12" onClick={() => onChange(1)}>
        Request a copy
      </button>
    )
  }
  return (
    <div className="inline-flex min-h-12 items-stretch overflow-hidden rounded-[var(--radius-sm)] border border-line-strong bg-[var(--color-elevated)]">
      <button
        type="button"
        className="w-12 font-ui text-xl text-[var(--btn-ink)] hover:bg-[color-mix(in_srgb,var(--fg)_6%,transparent)]"
        aria-label={copies === 1 ? `Remove ${label}` : `One fewer copy of ${label}`}
        onClick={() => onChange(copies - 1)}
      >
        −
      </button>
      <span
        className="flex min-w-[6.5rem] items-center justify-center border-x border-line px-3 font-ui text-[length:var(--fs-small)] text-fg"
        aria-live="polite"
      >
        {copiesLabel(copies)}
      </span>
      <button
        type="button"
        className="w-12 font-ui text-xl text-[var(--btn-ink)] hover:bg-[color-mix(in_srgb,var(--fg)_6%,transparent)] disabled:opacity-40"
        aria-label={`One more copy of ${label}`}
        disabled={copies >= MAX_COPIES}
        onClick={() => onChange(copies + 1)}
      >
        +
      </button>
    </div>
  )
}
