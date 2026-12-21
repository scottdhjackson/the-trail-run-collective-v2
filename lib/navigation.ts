export type NavLink = { _key?: string; _type?: 'navLink'; label: string; link: string }
export type NavGroup = { _key?: string; _type: 'navGroup'; label: string; links?: NavLink[] }
export type NavItem = {
  _key?: string
  label: string
  link?: string
  outlined?: boolean
  dropdown?: (NavGroup | NavLink)[]
}

/** Used until the Navigation document is filled in (and if Sanity can't be reached) */
export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'Events', link: '/#events' },
  { label: 'Join', link: '/#join' },
  { label: 'Contact', link: '/#contact' },
  { label: 'FAQs', link: '/faq' },
  { label: 'Volunteer', link: '/volunteer' },
  { label: 'Official Merch Partner', link: 'https://www.summitcrazy.co.uk/the-trail-run-collective', outlined: true },
]

export const isExternalLink = (link: string) => /^https?:\/\//i.test(link)

/** Drops empty groups, links with no address, and items that end up with nowhere to go */
export function cleanNavItems(items: NavItem[] | undefined | null): NavItem[] {
  if (!items?.length) return DEFAULT_NAV_ITEMS
  return items
    .map((item): NavItem & { dropdown: (NavGroup | NavLink)[] } => {
      const dropdown = (item.dropdown ?? [])
        .map((entry): NavGroup | NavLink | null => {
          if (entry._type === 'navGroup') {
            const links = (entry.links ?? []).filter((l) => l?.label && l?.link)
            return links.length ? { ...entry, links } : null
          }
          return entry?.label && (entry as NavLink).link ? entry : null
        })
        .filter((e): e is NavGroup | NavLink => e !== null)
      return { ...item, dropdown }
    })
    .filter((item) => item.label && (item.link || item.dropdown.length))
}
