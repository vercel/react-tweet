import clsx from 'clsx'
import type { BirdwatchPivot, BirdwatchText } from '../api/index.js'
import { TweetLink } from './tweet-link.js'
import s from './tweet-community-note.module.css'

type Props = {
  note: BirdwatchPivot
  quoted?: boolean
}

export const TweetCommunityNote = ({ note, quoted }: Props) => (
  <>
    <div className={clsx(s.root, quoted ? s.quoted : s.bordered)}>
      <a
        href={note.destinationUrl}
        className={s.header}
        target="_blank"
        rel="noopener noreferrer nofollow"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className={s.icon}>
          <g>
            <path d="M5.5 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm18.25 13.91c-.18-2.01-.78-3.72-1.81-4.96C20.89 10.7 19.45 10 17.75 10c-.35 0-.68.03-1.01.09-.18.54-.45 1.05-.8 1.49.74.46 1.41 1.05 1.99 1.76 1.05 1.3 1.71 2.91 2.06 4.66h3.85l-.09-1.09zM18.5 9c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zM6.07 13.34c.58-.71 1.25-1.3 1.99-1.76-.35-.44-.62-.95-.8-1.49-.33-.06-.66-.09-1.01-.09-1.7 0-3.14.7-4.19 1.95C1.032 13.19.433 14.9.254 16.91L.157 18H4.01c.35-1.75 1.01-3.36 2.06-4.66zM15 8.5c0-1.66-1.34-3-3-3s-3 1.34-3 3 1.34 3 3 3 3-1.34 3-3zm-7.37 6.1c-1.07 1.32-1.69 3.15-1.88 5.31L5.66 21h12.68l-.09-1.09c-.19-2.16-.81-3.99-1.88-5.31-1.08-1.35-2.59-2.1-4.37-2.1s-3.28.75-4.37 2.1z"></path>
          </g>
        </svg>
        <span className={s.title}>{note.shorttitle}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={s.arrow}>
          <g>
            <path d="M12.957 4.54L20.414 12l-7.457 7.46-1.414-1.42L16.586 13H3v-2h13.586l-5.043-5.04 1.414-1.42z"></path>
          </g>
        </svg>
      </a>
      {note.subtitle && (
        <p className={s.body} dir="auto">
          <NoteText {...note.subtitle} />
        </p>
      )}
    </div>
    {!quoted && note.footer && (
      <p className={s.footer}>
        <NoteText {...note.footer} />
      </p>
    )}
  </>
)

function NoteText({ text, entities = [] }: BirdwatchText) {
  // The indices count code points, which is also how `Array.from` splits a string
  const chars = Array.from(text)
  let end = 0

  return (
    <>
      {entities.map(({ fromIndex, toIndex, ref }) => {
        const before = chars.slice(end, fromIndex).join('')
        const content = chars.slice(fromIndex, toIndex).join('')
        end = toIndex

        return (
          <span key={fromIndex}>
            {before}
            {ref?.url ? (
              <TweetLink href={ref.url.url}>{content}</TweetLink>
            ) : (
              content
            )}
          </span>
        )
      })}
      {chars.slice(end).join('')}
    </>
  )
}
