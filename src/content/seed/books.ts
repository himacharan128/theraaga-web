/**
 * The books a visitor can request a copy of, on /books.
 *
 * Every fact here is the client's: the titles and notes match the Gurus page
 * (`teaching.ts`), and the Telugu edition's title and subtitle are copied
 * from its cover as supplied by the owner on 2026-12-31. Nothing is added
 * that the covers or the client do not state: no year, page count or
 * description for the Telugu edition.
 *
 * There is NO price field, on purpose. Prices are banned on this site
 * (`npm run test:no-prices`), and an unused field is an invitation to render
 * one. The cost of a book and of delivery is a WhatsApp conversation.
 *
 * `id` travels in the visitor's saved selection (localStorage), so changing
 * one only empties that book from selections already made.
 */

import type { StaticImageData } from 'next/image'
import bhasuriCover from '@/assets/books/bhasuri.jpg'
import bhasuriTeluguCover from '@/assets/books/bhasuri-telugu.jpg'
import swararagaCover from '@/assets/books/swararaga-kadambam.jpg'

export interface Book {
  id: string
  title: string
  /** Tells two editions of one title apart, in the request and the message. */
  edition: string
  /** The title as printed on a Telugu cover, shown with `lang="te"`. */
  nativeTitle?: string
  nativeSubtitle?: string
  note: string
  cover: StaticImageData
}

export const books: Book[] = [
  {
    id: 'swararaga-kadambam',
    title: 'Swararaga Kadambam',
    edition: 'Telugu',
    note: 'By Dr. Suryanarayana Polaki. In Telugu.',
    cover: swararagaCover,
  },
  {
    id: 'bhasuri-english',
    title: 'Bhasuri',
    edition: 'English',
    note: 'By Dr. Suryanarayana Polaki. A beginner’s guide in English, 2015.',
    cover: bhasuriCover,
  },
  {
    id: 'bhasuri-telugu',
    title: 'Bhasuri',
    edition: 'Telugu',
    nativeTitle: 'భాసురి',
    nativeSubtitle: 'తరతరాల సంగీత సృజనాత్మక పరంపర',
    note: 'By Dr. Suryanarayana Polaki. In Telugu.',
    cover: bhasuriTeluguCover,
  },
]
