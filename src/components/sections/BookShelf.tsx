'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Book } from '@/content/seed/books'
import { Section } from '@/components/layout/Section'
import { BookRequest, type CollectInfo } from '@/components/sections/BookRequest'
import { CopiesControl } from '@/components/ui/CopiesControl'
import {
  SELECTION_KEY,
  clampCopies,
  copiesLabel,
  parseSelection,
  totalCopies,
  type Selection,
} from '@/lib/book-request'

/**
 * The books, and the visitor's request for copies of them.
 *
 * Shaped as a bookshop counter rather than a web store: each book has a
 * "Request a copy" button that becomes a quantity control, and the request
 * itself sits on the same page, directly below the shelf, rather than in a
 * cart drawer. There are no prices (a standing client rule) and no payment:
 * the request ends as a WhatsApp message to the school.
 *
 * The selection lives in localStorage, read through `useSyncExternalStore`
 * so the server render and the first client render agree (nothing chosen)
 * and the saved choice appears straight after, without a hydration mismatch.
 */

const CHANGE_EVENT = 'raaga:book-request'

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(SELECTION_KEY)
  } catch {
    return null
  }
}

function writeSelection(next: Selection) {
  try {
    if (Object.keys(next).length === 0) window.localStorage.removeItem(SELECTION_KEY)
    else window.localStorage.setItem(SELECTION_KEY, JSON.stringify(next))
  } catch {
    // Private mode or storage full: the selection simply is not remembered.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function BookShelf({ books, collect }: { books: Book[]; collect: CollectInfo }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null)
  const ids = useMemo(() => books.map((b) => b.id), [books])
  const selection = useMemo(() => parseSelection(raw, ids), [raw, ids])
  const total = totalCopies(selection)

  const setCopies = useCallback(
    (id: string, n: number) => {
      const next = { ...parseSelection(readRaw(), ids) }
      const copies = clampCopies(n)
      if (copies > 0) next[id] = copies
      else delete next[id]
      writeSelection(next)
    },
    [ids],
  )
  const clear = useCallback(() => writeSelection({}), [])

  // The dock below shows only while the request section is off screen, so it
  // never sits on top of the thing it points to.
  const [requestInView, setRequestInView] = useState(false)
  useEffect(() => {
    const el = document.getElementById('request')
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setRequestInView(entry.isIntersecting), {
      rootMargin: '0px 0px -30% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const showDock = total > 0 && !requestInView

  return (
    <>
      <Section id="shelf" tone="sand" eyebrow="The books" title="Request a copy.">
        <ul className="grid gap-x-[clamp(2rem,5vw,4rem)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <li key={book.id} className="flex flex-col">
              <div className="flex h-[13.75rem] items-end">
                <div className="plate inline-block p-1.5">
                  <Image
                    src={book.cover}
                    alt={`Cover of ${book.title}, ${book.edition} edition`}
                    sizes="150px"
                    placeholder="blur"
                    className="h-auto w-[8.625rem]"
                  />
                </div>
              </div>
              <h3 className="t-title mt-6 text-fg">
                <span className="italic">{book.title}</span>{' '}
                <span className="t-small not-italic text-fg-3">({book.edition})</span>
              </h3>
              {book.nativeTitle && (
                <p lang="te" className="t-small mt-1 text-fg-2">
                  {book.nativeTitle}
                  {book.nativeSubtitle ? `: ${book.nativeSubtitle}` : ''}
                </p>
              )}
              <p className="t-small mt-1 max-w-[30ch] text-fg-3">{book.note}</p>
              <div className="mt-5">
                <CopiesControl
                  label={`${book.title} (${book.edition})`}
                  copies={selection[book.id] ?? 0}
                  onChange={(n) => setCopies(book.id, n)}
                />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <BookRequest
        books={books}
        selection={selection}
        setCopies={setCopies}
        clear={clear}
        collect={collect}
      />

      <div
        aria-hidden={!showDock}
        inert={!showDock}
        data-show={showDock ? 'true' : 'false'}
        className="phone-dock tone-night fixed inset-x-0 bottom-0 z-40 border-t border-line px-[var(--gutter)] pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <p className="t-small text-fg" aria-live="polite">
            {total > 0 ? `${copiesLabel(total)} chosen` : ''}
          </p>
          <a href="#request" className="btn btn-primary min-h-12">
            Review and send
          </a>
        </div>
      </div>
    </>
  )
}
