'use client'

import type { ReactNode } from 'react'
import type { EnrichedQuotedTweet } from '../../utils.js'
import s from './quoted-tweet-container.module.css'

type Props = { tweet: EnrichedQuotedTweet; children: ReactNode }

export const QuotedTweetContainer = ({ tweet, children }: Props) => (
  <div
    className={s.root}
    onClick={(e) => {
      // Let links open by themselves, e.g the ones in a Community Note
      if ((e.target as Element).closest('a')) return
      e.preventDefault()
      window.open(tweet.url, '_blank')
    }}
  >
    <article className={s.article}>{children}</article>
  </div>
)
