import siteSettings from './siteSettings'
import page from './page'
import event from './event'
import distance from './distance'
import entry from './entry'
import subscriber from './subscriber'
import runClubSubscriber from './runClubSubscriber'
import enquiry from './enquiry'
import faq from './faq'
import kitList from './kitList'
import volunteer from './volunteer'
import navigation, { navGroup, navLink } from './navigation'

export const schemaTypes = [
  siteSettings,
  navigation,
  navGroup,
  navLink,
  page,
  event,
  distance,
  entry,
  subscriber,
  runClubSubscriber,
  enquiry,
  faq,
  kitList,
  volunteer,
]
