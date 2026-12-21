import { groq } from 'next-sanity'

export const SITE_SETTINGS_QUERY = groq`*[_type == "siteSettings"][0]{
  brandName,
  tagline,
  contactEmail,
  socialLinks,
  seoTitle,
  seoDescription,
  "logoUrl": logo.asset->url,
  logoWidth,
  heroBannerMediaType,
  "heroBannerImageUrl": heroBannerImage.asset->url,
  "heroBannerVideoDesktopUrl": heroBannerVideoDesktop.asset->url,
  "heroBannerVideoMobileUrl": heroBannerVideoMobile.asset->url,
  heroEyebrow,
  heroHeadingLine1,
  heroHeadingLine2,
  "aboutImages": aboutBackgroundImage[].asset->url,
  colours {
    navBackground,
    navText,
    bannerOverlay,
    footerBackground,
    footerText,
  },
  typography {
    fontPreset,
  }
}`

export const PAGE_BY_SLUG_QUERY = groq`*[_type == "page" && slug.current == $slug][0]{
  title,
  body,
  excerpt,
  ctaLabel,
  ctaUrl,
  seoTitle,
  seoDescription,
}`

export const PAGES_SLUGS_QUERY = groq`*[_type == "page"]{
  "slug": slug.current,
}`

export const EVENTS_QUERY = groq`*[_type == "event" && isPublished == true] | order(date asc) {
  _id,
  title,
  slug,
  shortDescription,
  longDescription,
  location,
  date,
  cardImage,
  comingSoon,
  "bookingLink": select(bookingProvider == "eightmile" => null, bookingLink),
  "bookingEmbedUrl": select(bookingProvider == "sientries" => null, bookingEmbedUrl),
  "heroImageUrl": heroImage.asset->url,
  distances[] {
    label,
    stripePriceId,
    isOpen,
    sortOrder,
    price
  }
}`

export const EVENT_BY_SLUG_QUERY = groq`*[_type == "event" && slug.current == $slug][0]{
  _id,
  title,
  slug,
  shortDescription,
  longDescription,
  seoTitle,
  seoDescription,
  location,
  date,
  venueName,
  town,
  county,
  postcode,
  googleMapsLink,
  what3words,
  mapPin,
  "locationImageUrl": locationImage.asset->url,
  "heroImageUrl": heroImage.asset->url,
  cardImage,
  "bookingLink": select(bookingProvider == "eightmile" => null, bookingLink),
  "bookingEmbedUrl": select(bookingProvider == "sientries" => null, bookingEmbedUrl),
  registrationOpens,
  registrationCloses,
  startTime,
  difficultyDescription,
  showPartnerPromo,
  partnerName,
  "partnerLogoUrl": partnerLogo.asset->url,
  partnerDescription,
  partnerLink,
  whatYouGet,
  showPhotoGallery,
  "galleryImages": galleryImages[].asset->url,
  galleryLink,
  showReviews,
  reviews[] {
    name,
    quote,
    rating
  },
  showGettingThere,
  gettingThereByCar,
  gettingThereByTrainStation,
  gettingThereByTrainRoute,
  gettingThereByTrainTime,
  gettingThereByTaxiCompany,
  gettingThereByTaxiPhone,
  kitList->{
    _id,
    title,
    slug,
    requiredEquipment[] {
      _key,
      item
    }
  },
  showKitListInline,
  loopCutoffs[] {
    _key,
    timePerLoop,
    cutoff
  },
  loopCutoffsNote,
  distances[] {
    _key,
    label,
    stripePriceId,
    isOpen,
    sortOrder,
    distanceValue,
    distanceUnit,
    elevationGain,
    elevationUnit,
    price,
    description,
    "gpxFileUrl": gpxFile.asset->url,
    "routeMapImageUrl": routeMapImage.asset->url
  }
}`

export const FAQS_QUERY = groq`*[_type == "faq" && isPublished == true] | order(sortOrder asc, _createdAt asc) {
  _id,
  question,
  answer,
  category,
  sortOrder
}`

export const FAQS_BY_CATEGORY_QUERY = groq`*[_type == "faq" && isPublished == true && category == $category] | order(sortOrder asc, _createdAt asc) {
  _id,
  question,
  answer,
  category,
  sortOrder
}`

export const KIT_LIST_BY_SLUG_QUERY = groq`*[_type == "kitList" && slug.current == $slug && isPublished == true][0]{
  _id,
  title,
  slug,
  requiredEquipment[] {
    _key,
    item
  },
  importantNotes[] {
    _key,
    note
  },
  footerText
}`

export const NAVIGATION_QUERY = groq`*[_type == "navigation" && _id == "navigation"][0]{
  items[]{
    _key,
    label,
    link,
    outlined,
    dropdown[]{
      _key,
      _type,
      label,
      link,
      links[]{ _key, label, link }
    }
  }
}`
