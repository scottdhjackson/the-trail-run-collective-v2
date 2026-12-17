'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'

type BookingContextValue = { openBooking: () => void } | null

const BookingContext = createContext<BookingContextValue>(null)

/** Returns `openBooking` when this event takes bookings through the Eight Mile panel, otherwise null */
export function useBooking() {
  return useContext(BookingContext)
}

const WIDGET_SRC = 'https://timing.eightmile.run/entry-widget.js'

/** The plain entry page link: the widget adds `?embed=1` itself when it frames it */
function toEntryUrl(embedUrl: string) {
  try {
    const url = new URL(embedUrl)
    url.searchParams.delete('embed')
    return url.toString()
  } catch {
    return embedUrl
  }
}

/**
 * Wraps the event page and wires the Book buttons to Eight Mile's own entry widget,
 * which slides out their booking form in a panel. Book buttons call
 * `useBooking().openBooking()`; visiting the page with `?book=1` opens it straight away.
 *
 * The widget listens for clicks on links marked `data-eightmile-entry`, so opening the
 * panel is a click on our (visually hidden) entry link. If their script fails to load,
 * that click simply opens the full Eight Mile entry page instead.
 */
export function BookingProvider({
  embedUrl,
  eventTitle,
  children,
}: {
  embedUrl?: string
  eventTitle: string
  children: React.ReactNode
}) {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const [widgetReady, setWidgetReady] = useState(false)
  const [openOnReady, setOpenOnReady] = useState(false)
  const entryUrl = useMemo(() => (embedUrl ? toEntryUrl(embedUrl) : undefined), [embedUrl])

  const openBooking = useCallback(() => linkRef.current?.click(), [])

  // Deep link from the homepage "Book" buttons (/book/[slug] → ?book=1)
  useEffect(() => {
    if (!entryUrl) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('book') === '1') {
      setOpenOnReady(true)
      params.delete('book')
      const query = params.toString()
      history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`)
    }
  }, [entryUrl])

  useEffect(() => {
    if (openOnReady && widgetReady) {
      setOpenOnReady(false)
      openBooking()
    }
  }, [openOnReady, widgetReady, openBooking])

  if (!entryUrl) return <>{children}</>

  return (
    <BookingContext.Provider value={{ openBooking }}>
      {children}

      <a ref={linkRef} href={entryUrl} data-eightmile-entry className="sr-only" tabIndex={-1} aria-hidden="true">
        Enter {eventTitle}
      </a>
      <Script src={WIDGET_SRC} strategy="afterInteractive" onReady={() => setWidgetReady(true)} />
    </BookingContext.Provider>
  )
}
