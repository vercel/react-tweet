export interface BirdwatchEntity {
  /**
   * Start of the entity in the text, counted in code points.
   */
  fromIndex: number
  /**
   * End of the entity in the text (exclusive), counted in code points.
   */
  toIndex: number
  ref?: {
    url?: {
      url: string
      urlType: string
    }
  }
}

export interface BirdwatchText {
  text: string
  entities?: BirdwatchEntity[]
}

/**
 * The Community Note shown on a tweet. Community Notes was formerly called Birdwatch.
 */
export interface BirdwatchPivot {
  /**
   * Link to the note.
   */
  destinationUrl: string
  /**
   * E.g "Readers added context they thought people might want to know".
   */
  title: string
  /**
   * E.g "Readers added context".
   */
  shorttitle: string
  /**
   * The text of the note.
   */
  subtitle?: BirdwatchText
  /**
   * Explains what Community Notes are.
   */
  footer?: BirdwatchText
  noteId: string
}
