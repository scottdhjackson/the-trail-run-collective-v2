import { client } from '@/sanity/lib/client'
import { NAVIGATION_QUERY, SITE_SETTINGS_QUERY } from '@/sanity/lib/queries'
import { cleanNavItems } from '@/lib/navigation'
import { Header } from './Header'

export async function HeaderWithSettings() {
  const [settings, navigation] = await Promise.all([
    client.fetch(SITE_SETTINGS_QUERY),
    client.fetch(NAVIGATION_QUERY).catch(() => null),
  ])
  return <Header logoUrl={settings?.logoUrl} logoWidth={settings?.logoWidth} items={cleanNavItems(navigation?.items)} />
}
