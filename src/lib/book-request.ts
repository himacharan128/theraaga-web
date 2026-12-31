/**
 * A book request, from the shelf on /books to a WhatsApp message.
 *
 * There is no checkout and no payment. The visitor picks books and
 * quantities, chooses to collect at the school or to have them delivered, and
 * the site writes a WhatsApp message to the school's number for them to send.
 * The school sees it as an ordinary WhatsApp chat, with a notification, and
 * replies there with availability and the cost.
 *
 * NOTHING HERE IS STORED ON THE SERVER. The delivery details are an adult's
 * name, number and address, and they leave the browser only inside the
 * message the visitor chooses to send from their own WhatsApp. The only thing
 * kept on the device is the selection itself (book ids and counts), so a
 * visitor who leaves and comes back finds their books still chosen.
 *
 * This file is pure and safe in client code: no secrets, no I/O beyond the
 * caller's own localStorage.
 */

export const MAX_COPIES = 20
export const SELECTION_KEY = 'raaga:book-request'

/** Book id to number of copies. A book with zero copies is not in the map. */
export type Selection = Record<string, number>

export type Fulfilment = 'collect' | 'delivery'

export type DeliveryDetails = {
  name: string
  phone: string
  address: string
  city: string
  pincode: string
  note: string
}

export type DeliveryErrors = Partial<Record<keyof DeliveryDetails, string>>

export function clampCopies(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(MAX_COPIES, Math.trunc(n)))
}

/**
 * Reads a saved selection, keeping only known books and sane counts. The
 * stored value is the visitor's own, but it is still input: anything
 * malformed is dropped rather than trusted.
 */
export function parseSelection(raw: string | null, knownIds: readonly string[]): Selection {
  if (!raw) return {}
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return {}
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
  const out: Selection = {}
  for (const id of knownIds) {
    const n = clampCopies(Number((data as Record<string, unknown>)[id]))
    if (n > 0) out[id] = n
  }
  return out
}

export function totalCopies(selection: Selection): number {
  return Object.values(selection).reduce((sum, n) => sum + n, 0)
}

export function copiesLabel(n: number): string {
  return `${n} ${n === 1 ? 'copy' : 'copies'}`
}

/** Strips the spaces and dashes people type into numbers, and a leading +91. */
export function normalisePhone(v: string): string {
  return v.replace(/[\s-]/g, '').replace(/^(?:\+?91)(?=\d{10}$)/, '')
}

/** The same rules as the enquiry form, so the two never disagree on a name or number. */
export function validateDelivery(d: DeliveryDetails): DeliveryErrors {
  const errors: DeliveryErrors = {}
  const name = d.name.trim()
  if (name.length < 2) errors.name = 'Please enter your name.'
  else if (name.length > 60) errors.name = 'That name is a little too long.'
  else if (!/^[\p{L}\s.'-]+$/u.test(name)) errors.name = 'Letters, spaces and full stops only.'

  if (!/^[6-9]\d{9}$/.test(normalisePhone(d.phone))) {
    errors.phone = 'Please enter a 10-digit Indian mobile number.'
  }

  const address = d.address.trim()
  if (address.length < 10) errors.address = 'Please enter the full address: house, street and area.'
  else if (address.length > 300) errors.address = 'Please keep the address under 300 characters.'

  const city = d.city.trim()
  if (city.length < 2) errors.city = 'Please enter the city.'
  else if (city.length > 60) errors.city = 'That city name is a little too long.'

  if (!/^[1-9]\d{5}$/.test(d.pincode.trim())) errors.pincode = 'Please enter the 6-digit PIN code.'

  if (d.note.trim().length > 300) errors.note = 'Please keep the note under 300 characters.'
  return errors
}

type BookLine = { id: string; title: string; edition: string }

/** The collect address, as the visitor will read it back in their own chat. */
export type CollectPoint = { name: string; address: string; mapsUrl: string }

/**
 * The message the visitor sends. Plain text a person would write: it is what
 * the school reads in WhatsApp, so it carries no codes or references.
 */
export function composeRequestMessage({
  books,
  selection,
  fulfilment,
  delivery,
  collect,
}: {
  books: readonly BookLine[]
  selection: Selection
  fulfilment: Fulfilment
  delivery?: DeliveryDetails
  collect: CollectPoint
}): string {
  const lines = books
    .filter((b) => (selection[b.id] ?? 0) > 0)
    .map((b) => `• ${b.title} (${b.edition}): ${copiesLabel(selection[b.id])}`)

  const parts = ['Hello RAAGA, I would like to request these books:', '', ...lines, '']

  if (fulfilment === 'collect') {
    parts.push(`I will collect them from ${collect.name}.`)
  } else if (delivery) {
    const note = delivery.note.trim()
    parts.push(
      'Please deliver them to:',
      `Name: ${delivery.name.trim()}`,
      `Phone: +91 ${normalisePhone(delivery.phone)}`,
      `Address: ${delivery.address.trim().replace(/\s*\n\s*/g, ', ')}`,
      `City: ${delivery.city.trim()}`,
      `PIN code: ${delivery.pincode.trim()}`,
    )
    if (note) parts.push(`Note: ${note}`)
  }

  parts.push('', 'Please let me know the cost and when they will be ready.')
  return parts.join('\n')
}
