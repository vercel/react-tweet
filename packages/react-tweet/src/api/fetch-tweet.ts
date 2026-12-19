import type { Tweet } from './types/index.js'

const SYNDICATION_URL = 'https://cdn.syndication.twimg.com'
const EMBED_ORIGIN = 'https://platform.twitter.com'

export class TwitterApiError extends Error {
  status: number
  data: any

  constructor({
    message,
    status,
    data,
  }: {
    message: string
    status: number
    data: any
  }) {
    super(message)
    this.name = 'TwitterApiError'
    this.status = status
    this.data = data
  }
}

const TWEET_ID = /^[0-9]+$/

function getToken(id: string) {
  return ((Number(id) / 1e15) * Math.PI)
    .toString(6 ** 2)
    .replace(/(0+|\.)/g, '')
}

/**
 * Extra params the syndication API requires, derived from the tweet id.
 */
function getSignature(id: string) {
  let seed = 9
  for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 9 ** 9)
  seed ^= seed >>> 9
  const rand = () => {
    let h = (seed += 0x6d2b79f5)
    h = Math.imul(h ^ (h >>> 15), h | 1)
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61)
    return ((h ^ (h >>> 14)) >>> 0) / 2 ** 32
  }
  const byte = () => Math.floor(rand() * 256)
  const range = (lo: number, hi: number) =>
    Number(((byte() * (hi - lo)) / 255 + lo).toFixed(2))

  const params: Record<string, string> = {}
  for (let i = 0; i < range(4, 10); i++) {
    const name = rand().toString(36).slice(2, 8)
    const digits =
      String(Number(id) * byte())
        .slice(-range(7, 15))
        .split('e')[0] || '-1'
    const reversed = [...digits].reverse().join('').replace(/0/g, '')
    params[name] = (Number(reversed) * Math.PI).toString(36).replace('.', '8')
  }
  return params
}

/**
 * Fetches a tweet from the Twitter syndication API.
 */
export async function fetchTweet(
  id: string,
  fetchOptions?: RequestInit
): Promise<{ data?: Tweet; tombstone?: true; notFound?: true }> {
  if (id.length > 40 || !TWEET_ID.test(id)) {
    throw new Error(`Invalid tweet id: ${id}`)
  }

  const url = new URL(`${SYNDICATION_URL}/tweet-result`)

  url.searchParams.set('id', id)
  url.searchParams.set('lang', 'en')
  url.searchParams.set(
    'features',
    [
      'tfw_timeline_list:',
      'tfw_follower_count_sunset:true',
      'tfw_tweet_edit_backend:on',
      'tfw_refsrc_session:on',
      'tfw_fosnr_soft_interventions_enabled:on',
      'tfw_show_birdwatch_pivots_enabled:on',
      'tfw_show_business_verified_badge:on',
      'tfw_duplicate_scribes_to_settings:on',
      'tfw_use_profile_image_shape_enabled:on',
      'tfw_show_blue_verified_badge:on',
      'tfw_legacy_timeline_sunset:true',
      'tfw_show_gov_verified_badge:on',
      'tfw_show_business_affiliate_badge:on',
      'tfw_tweet_edit_frontend:on',
    ].join(';')
  )
  url.searchParams.set('token', getToken(id))
  for (const [name, value] of Object.entries(getSignature(id))) {
    url.searchParams.set(name, value)
  }

  const headers = new Headers(fetchOptions?.headers)
  if (!headers.has('origin')) headers.set('origin', EMBED_ORIGIN)

  const res = await fetch(url.toString(), { ...fetchOptions, headers })
  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : undefined

  if (res.ok) {
    if (data?.__typename === 'TweetTombstone') {
      return { tombstone: true }
    }
    if (data && Object.keys(data).length === 0) {
      return { notFound: true }
    }
    return { data }
  }
  if (res.status === 404) {
    return { notFound: true }
  }

  throw new TwitterApiError({
    message:
      typeof data?.error === 'string'
        ? data.error
        : `Failed to fetch tweet at "${url}" with "${res.status}".`,
    status: res.status,
    data,
  })
}
