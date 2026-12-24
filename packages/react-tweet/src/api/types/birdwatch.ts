export interface BirdwatchEntity {
  fromIndex: number
  toIndex: number
  ref: {
    url: {
      url: string
      urlType: string
    }
  }
}

export interface BirdwatchText {
  text: string
  entities: BirdwatchEntity[]
}

/**
 * A Community Note. Community Notes was formerly called Birdwatch.
 */
export interface BirdwatchPivot {
  noteId: string
  destinationUrl: string
  title: string
  shorttitle: string
  /**
   * The text of the note.
   */
  subtitle: BirdwatchText
  /**
   * Explains what Community Notes are.
   */
  footer: BirdwatchText
}
