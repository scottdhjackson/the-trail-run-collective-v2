import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
})

export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
})

/**
 * Personal data (subscribers, sign-ups) is stored under IDs containing a dot, e.g.
 * "subscriber.<uuid>". Sanity never serves those to unauthenticated requests, so they
 * stay private even though the dataset itself is public. Read them with `writeClient`.
 */
export function privateDocId(type: string) {
  return `${type}.${crypto.randomUUID()}`
}
