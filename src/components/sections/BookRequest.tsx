'use client'

import { useState, type ReactNode } from 'react'
import type { Book } from '@/content/seed/books'
import { Section } from '@/components/layout/Section'
import { ChipGroup } from '@/components/sections/ChipGroup'
import { CopiesControl } from '@/components/ui/CopiesControl'
import { AddressLine } from '@/components/ui/AddressLine'
import { WhatsAppIcon } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import {
  composeRequestMessage,
  totalCopies,
  validateDelivery,
  type DeliveryDetails,
  type DeliveryErrors,
  type Fulfilment,
  type Selection,
} from '@/lib/book-request'
import { whatsappHref } from '@/lib/whatsapp'

/** Where a collected copy is picked up: the Jubilee Hills centre, from `site`. */
export type CollectInfo = {
  name: string
  streetAddress: string
  locality: string
  mapsUrl: string
  hours: string
}

const FULFILMENT = [
  { value: 'collect', label: 'Collect from RAAGA, Jubilee Hills' },
  { value: 'delivery', label: 'Deliver to my address' },
] as const

const EMPTY: DeliveryDetails = { name: '', phone: '', address: '', city: '', pincode: '', note: '' }

/**
 * The request: what was chosen, collect or delivery, then one button that
 * opens WhatsApp with the message written. Nothing typed here is sent to or
 * stored on the website; see `lib/book-request.ts`.
 *
 * With nothing chosen the section is a finished sentence pointing back to
 * the shelf, never an empty list or a zero.
 */
export function BookRequest({
  books,
  selection,
  setCopies,
  clear,
  collect,
}: {
  books: Book[]
  selection: Selection
  setCopies: (id: string, n: number) => void
  clear: () => void
  collect: CollectInfo
}) {
  const [fulfilment, setFulfilment] = useState<Fulfilment | ''>('')
  const [details, setDetails] = useState<DeliveryDetails>(EMPTY)
  const [errors, setErrors] = useState<DeliveryErrors>({})
  const [fulfilmentError, setFulfilmentError] = useState('')
  const [sentHref, setSentHref] = useState<string | null>(null)

  const chosen = books.filter((b) => (selection[b.id] ?? 0) > 0)
  const total = totalCopies(selection)

  const set = (key: keyof DeliveryDetails) => (v: string) => {
    setDetails((d) => ({ ...d, [key]: v }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function send() {
    if (!fulfilment) {
      setFulfilmentError('Please choose collect or delivery.')
      return
    }
    if (fulfilment === 'delivery') {
      const found = validateDelivery(details)
      setErrors(found)
      const first = Object.keys(found)[0]
      if (first) {
        document.getElementById(`book-${first}`)?.focus()
        return
      }
    }
    const message = composeRequestMessage({
      books,
      selection,
      fulfilment,
      delivery: fulfilment === 'delivery' ? details : undefined,
      collect: {
        name: collect.name,
        address: `${collect.streetAddress}, ${collect.locality}`,
        mapsUrl: collect.mapsUrl,
      },
    })
    const href = whatsappHref(message)
    track('whatsapp_click', { cta_location: `books_${fulfilment}` })
    window.open(href, '_blank', 'noopener,noreferrer')
    setSentHref(href)
  }

  function startOver() {
    clear()
    setDetails(EMPTY)
    setFulfilment('')
    setSentHref(null)
  }

  return (
    <Section
      id="request"
      tone="paper"
      layout="rail"
      eyebrow="Your request"
      title={total > 0 ? 'Collect it, or have it delivered.' : 'Choose a book to begin.'}
      lede={
        <p>
          There is no payment on this website. Your request comes to us on WhatsApp, and we reply
          there with availability and the cost.
        </p>
      }
    >
      {total === 0 ? (
        <p className="t-standfirst max-w-[40ch] text-fg-2">
          Tap <span className="italic">Request a copy</span> under any book above, and it will
          appear here.{' '}
          <a href="#shelf" className="link">
            Back to the books
          </a>
        </p>
      ) : sentHref ? (
        <div className="grid max-w-xl gap-5" role="status">
          <p className="t-title text-fg">WhatsApp should now be open with your request written.</p>
          <p className="t-small text-fg-2">
            Press send in WhatsApp and it reaches us. We reply on the same chat. If WhatsApp did not
            open,{' '}
            <a href={sentHref} target="_blank" rel="noopener noreferrer" className="link">
              open it again
            </a>
            .
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-secondary min-h-12" onClick={() => setSentHref(null)}>
              Change the request
            </button>
            <button type="button" className="link-arrow min-h-12" onClick={startOver}>
              Start a new request
            </button>
          </div>
        </div>
      ) : (
        <div className="grid max-w-xl gap-10">
          <ul className="border-t border-line">
            {chosen.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line py-4">
                <p className="t-body text-fg">
                  <span className="italic">{b.title}</span>{' '}
                  <span className="t-small text-fg-3">({b.edition})</span>
                </p>
                <CopiesControl
                  label={`${b.title} (${b.edition})`}
                  copies={selection[b.id]}
                  onChange={(n) => setCopies(b.id, n)}
                />
              </li>
            ))}
          </ul>

          <ChipGroup
            name="fulfilment"
            legend="How would you like to receive them?"
            options={FULFILMENT}
            value={fulfilment}
            onChange={(v) => {
              setFulfilment(v as Fulfilment)
              setFulfilmentError('')
            }}
            error={fulfilmentError}
          />

          {fulfilment === 'collect' && (
            <div className="border-l-2 border-mark pl-5">
              <p className="t-label text-fg-3">Collect from</p>
              <p className="t-title mt-2 text-fg">{collect.name}</p>
              <p className="t-small mt-1 text-fg-2">
                <AddressLine text={`${collect.streetAddress}, ${collect.locality}`} />
              </p>
              <p className="t-small mt-1 text-fg-3">Open {collect.hours}.</p>
              <a href={collect.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3 inline-flex min-h-12 items-center">
                Get directions
              </a>
              <p className="t-small mt-2 text-fg-2">We will message you when your copies are ready.</p>
            </div>
          )}

          {fulfilment === 'delivery' && (
            <fieldset className="grid gap-6">
              <legend className="field-label mb-1">Delivery details</legend>
              <Field id="name" label="Your name" error={errors.name}>
                <input id="book-name" type="text" autoComplete="name" autoCapitalize="words" value={details.name} onChange={(e) => set('name')(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-book-name' : undefined} className="field" />
              </Field>
              <Field id="phone" label="Phone number" error={errors.phone} hint="For the courier, if they need to reach you.">
                <div className="field-group">
                  <span className="field-prefix">+91</span>
                  <input id="book-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={details.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone} aria-describedby="err-book-phone" className="field-bare" />
                </div>
              </Field>
              <Field id="address" label="Address" error={errors.address} hint="House or flat, street, area and a landmark.">
                <textarea id="book-address" rows={3} autoComplete="street-address" value={details.address} onChange={(e) => set('address')(e.target.value)} aria-invalid={!!errors.address} aria-describedby="err-book-address" className="field resize-y" />
              </Field>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="city" label="City" error={errors.city}>
                  <input id="book-city" type="text" autoComplete="address-level2" value={details.city} onChange={(e) => set('city')(e.target.value)} aria-invalid={!!errors.city} aria-describedby={errors.city ? 'err-book-city' : undefined} className="field" />
                </Field>
                <Field id="pincode" label="PIN code" error={errors.pincode}>
                  <input id="book-pincode" type="text" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={details.pincode} onChange={(e) => set('pincode')(e.target.value)} aria-invalid={!!errors.pincode} aria-describedby={errors.pincode ? 'err-book-pincode' : undefined} className="field" />
                </Field>
              </div>
              <Field id="note" label="Note" optional error={errors.note}>
                <input id="book-note" type="text" value={details.note} onChange={(e) => set('note')(e.target.value)} aria-invalid={!!errors.note} aria-describedby={errors.note ? 'err-book-note' : undefined} className="field" />
              </Field>
            </fieldset>
          )}

          <div className="grid gap-4 border-t border-line pt-8">
            <button type="button" className="btn btn-primary min-h-12 gap-2 justify-self-start" onClick={send}>
              <WhatsAppIcon />
              Send request on WhatsApp
            </button>
            <p className="t-small max-w-[52ch] text-fg-3">
              Nothing you enter here is stored on our website. It reaches us only in the WhatsApp
              message you send.
            </p>
          </div>
        </div>
      )}
    </Section>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  optional = false,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={`book-${id}`} className="field-label">
        {label}
        {optional && <span className="optional"> (optional)</span>}
      </label>
      {children}
      {(error || hint) && (
        <p id={`err-book-${id}`} role={error ? 'alert' : undefined} className={error ? 'field-error' : 'field-hint'}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
