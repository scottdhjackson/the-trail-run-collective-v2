'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Menu, X } from 'lucide-react'
import { DEFAULT_NAV_ITEMS, isExternalLink, type NavItem } from '@/lib/navigation'

interface HeaderProps {
  logoUrl?: string
  logoWidth?: number
  items?: NavItem[]
}

const ITEM_CLASS = 'text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-60'
const OUTLINED_CLASS = 'border border-current px-3 py-1.5'

/** Internal pages use Next links; on-page anchors use plain links; other websites open in a new tab */
function NavAnchor({
  link,
  className,
  onClick,
  children,
}: {
  link: string
  className?: string
  onClick?: () => void
  children: React.ReactNode
}) {
  if (isExternalLink(link)) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        {children}
      </a>
    )
  }
  if (link.includes('#') || !link.startsWith('/')) {
    return (
      <a href={link} className={className} onClick={onClick}>
        {children}
      </a>
    )
  }
  return (
    <Link href={link} className={className} onClick={onClick}>
      {children}
    </Link>
  )
}

/** The links inside a dropdown: headings (e.g. a year) with links underneath, and/or single links */
function DropdownLinks({ item, onNavigate, variant }: { item: NavItem; onNavigate: () => void; variant: 'desktop' | 'mobile' }) {
  const desktop = variant === 'desktop'
  return (
    <div className={desktop ? 'flex flex-col gap-4' : 'flex flex-col gap-4 pl-4 border-l border-white/15'}>
      {item.link && (
        <NavAnchor link={item.link} onClick={onNavigate} className={`${ITEM_CLASS} block`}>
          All {item.label}
        </NavAnchor>
      )}
      {item.dropdown?.map((entry, i) =>
        entry._type === 'navGroup' ? (
          <div key={entry._key ?? i}>
            <p className="text-[10px] font-semibold tracking-[0.25em] uppercase opacity-50 mb-2.5">{entry.label}</p>
            <ul className="flex flex-col gap-2.5">
              {entry.links?.map((l, j) => (
                <li key={l._key ?? j}>
                  <NavAnchor link={l.link} onClick={onNavigate} className={`${ITEM_CLASS} block`}>
                    {l.label}
                  </NavAnchor>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <NavAnchor key={entry._key ?? i} link={entry.link} onClick={onNavigate} className={`${ITEM_CLASS} block`}>
            {entry.label}
          </NavAnchor>
        )
      )}
    </div>
  )
}

/** Desktop dropdown: opens on hover (mouse) or click/tap, closes on Escape or clicking elsewhere */
function DesktopDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // A mouse click straight after hovering shouldn't snap the menu shut again
  const hoverOpened = useRef(false)
  const panelId = useId()

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
  }
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) hoverOpened.current = false
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => cancelClose, [])

  const isMouse = (e: React.PointerEvent) => e.pointerType === 'mouse'

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => {
        if (!isMouse(e)) return
        cancelClose()
        if (!open) hoverOpened.current = true
        setOpen(true)
      }}
      onPointerLeave={(e) => {
        if (!isMouse(e)) return
        cancelClose()
        closeTimer.current = setTimeout(() => setOpen(false), 150)
      }}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (hoverOpened.current) {
            hoverOpened.current = false
            setOpen(true)
          } else {
            setOpen((o) => !o)
          }
        }}
        className={`${ITEM_CLASS} flex items-center gap-1.5 ${item.outlined ? OUTLINED_CLASS : ''}`}
      >
        {item.label}
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute left-1/2 -translate-x-1/2 top-full pt-4"
      >
        <div
          className="min-w-[220px] rounded-xl px-6 py-5 shadow-2xl border border-white/10 animate-in fade-in-0 zoom-in-95 duration-150"
          style={{ backgroundColor: '#0C0F1E', color: '#ffffff' }}
        >
          <DropdownLinks item={item} onNavigate={close} variant="desktop" />
        </div>
      </div>
    </div>
  )
}

/** Mobile menu row: plain link, or an expandable section for dropdowns */
function MobileItem({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()

  if (!item.dropdown?.length) {
    return (
      <NavAnchor
        link={item.link!}
        onClick={onNavigate}
        className={`${ITEM_CLASS} ${item.outlined ? `${OUTLINED_CLASS} self-start` : ''}`}
      >
        {item.label}
      </NavAnchor>
    )
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((e) => !e)}
        className={`${ITEM_CLASS} flex items-center justify-between gap-2 text-left ${item.outlined ? `${OUTLINED_CLASS} self-start` : ''}`}
      >
        {item.label}
        <ChevronDown size={16} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id={panelId} hidden={!expanded} className="pt-4">
        <DropdownLinks item={item} onNavigate={onNavigate} variant="mobile" />
      </div>
    </div>
  )
}

export function Header({ logoUrl, logoWidth, items = DEFAULT_NAV_ITEMS }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header
      className="fixed top-0 w-full z-50 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--nav-bg)', color: 'var(--nav-text)' }}
    >
      <div className="container mx-auto px-6 h-16 md:h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0" onClick={closeMenu}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl || '/images/logo.svg'}
            alt="The Trail Run Collective"
            style={{ width: logoWidth || 160, filter: 'invert(1)' }}
            className="h-10 md:h-16 w-auto"
          />
        </Link>

        {/* Desktop Navigation — right of the logo on small laptops, centred on wider screens */}
        <nav className="hidden lg:flex items-center gap-5 ml-auto xl:ml-0 xl:gap-8 2xl:gap-10 xl:absolute xl:left-1/2 xl:-translate-x-1/2">
          {items.map((item, i) =>
            item.dropdown?.length ? (
              <DesktopDropdown key={item._key ?? i} item={item} />
            ) : (
              <NavAnchor
                key={item._key ?? i}
                link={item.link!}
                className={`${ITEM_CLASS} whitespace-nowrap ${item.outlined ? OUTLINED_CLASS : ''}`}
              >
                {item.label}
              </NavAnchor>
            )
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          className="lg:hidden p-2 hover:opacity-60 transition-opacity"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto" style={{ backgroundColor: 'var(--nav-bg)' }}>
          <nav className="container mx-auto px-6 py-6 flex flex-col gap-5">
            {items.map((item, i) => (
              <MobileItem key={item._key ?? i} item={item} onNavigate={closeMenu} />
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
