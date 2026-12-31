import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { BookShelf } from '@/components/sections/BookShelf'
import { BreadcrumbSchema } from '@/components/seo/BreadcrumbSchema'
import { getBooks, getSite } from '@/data/content'
import { defaultOgImages } from '@/lib/og-image'

export const metadata: Metadata = {
  title: 'Books by Dr. Suryanarayana Polaki',
  description:
    'Request a copy of Bhasuri, in English or Telugu, or Swararaga Kadambam, by Dr. Suryanarayana Polaki. Collect it from RAAGA in Jubilee Hills, Hyderabad, or have it delivered.',
  alternates: { canonical: '/books' },
  openGraph: {
    title: 'Books by Dr. Suryanarayana Polaki',
    description:
      'Bhasuri, in English and Telugu, and Swararaga Kadambam. Request a copy from RAAGA.',
    url: 'https://theraaga.in/books',
    images: defaultOgImages,
  },
}

/**
 * Books: the Gurus' books, with a way to ask for a copy.
 *
 * Deliberately not a shop. There are no prices (a standing client rule, see
 * `npm run test:no-prices`), no checkout and no payment. The visitor chooses
 * books and copies, says whether they will collect or want delivery, and the
 * page writes the WhatsApp message for them to send. The school sees an
 * ordinary WhatsApp chat and replies with availability and the cost.
 *
 * No Product or Offer structured data, for the same reason: an Offer without
 * a price is invalid, and with one it breaks the rule.
 */
export default async function BooksPage() {
  const [books, site] = await Promise.all([getBooks(), getSite()])

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', href: '/' },
          { name: 'Books', href: '/books' },
        ]}
      />
      <PageHero
        variant="statement"
        eyebrow="Books · From our Gurus"
        title="Books by Dr. Suryanarayana Polaki."
        lede={
          <p>
            Choose the books and how many copies. Collect them at our Jubilee Hills centre, or have
            them delivered to you.
          </p>
        }
      />
      <BookShelf
        books={books}
        collect={{
          name: `${site.shortName}, ${site.locality}`,
          streetAddress: site.streetAddress ?? '',
          locality: `${site.locality}, ${site.city} ${site.postalCode ?? ''}`.trim(),
          mapsUrl: site.mapsUrl ?? '',
          hours: site.hours.label,
        }}
      />
    </>
  )
}
