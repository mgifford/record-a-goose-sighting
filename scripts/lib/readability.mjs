/**
 * Readability measures for the reading-levels page.
 *
 * The Flesch–Kincaid grade formula is applied to counts of sentences, words
 * and syllables. Syllables are estimated with a simple English heuristic:
 * count groups of vowels, after removing a silent final "e" and the endings
 * "-es" and "-ed" where they usually add no syllable. Other tools count
 * syllables differently, so their grades can differ by a grade or so.
 *
 * See docs/READING-LEVELS.md.
 */

const WORD = /[A-Za-z][A-Za-z'’-]*/g

/**
 * Estimate the number of syllables in one English word.
 *
 * @param {string} word
 * @returns {number}
 */
export function countSyllables (word) {
  let letters = word.toLowerCase().replace(/[^a-z]/g, '')
  if (letters.length === 0) return 0
  if (letters.length <= 3) return 1

  letters = letters
    .replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '')

  const groups = letters.match(/[aeiouy]{1,2}/g)
  return Math.max(1, groups ? groups.length : 0)
}

/**
 * Split text into sentences. A sentence ends with a full stop, question mark
 * or exclamation mark followed by white space or the end of the text.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function sentences (text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => /[A-Za-z]/.test(sentence))
}

/**
 * @param {string} text
 * @returns {string[]}
 */
export function words (text) {
  return text.match(WORD) || []
}

/**
 * Measure a passage, given as one string or as a list of paragraphs.
 *
 * @param {string | string[]} passage
 * @returns {{
 *   sentences: number,
 *   words: number,
 *   syllables: number,
 *   wordsPerSentence: number,
 *   syllablesPerWord: number,
 *   polysyllablePercent: number,
 *   grade: number
 * }}
 */
export function measure (passage) {
  const text = Array.isArray(passage) ? passage.join('\n\n') : passage
  const sentenceCount = sentences(text).length
  const wordList = words(text)
  const syllableCounts = wordList.map(countSyllables)
  const syllableTotal = syllableCounts.reduce((sum, count) => sum + count, 0)

  if (sentenceCount === 0 || wordList.length === 0) {
    throw new Error('Cannot measure a passage with no sentences or words')
  }

  const wordsPerSentence = wordList.length / sentenceCount
  const syllablesPerWord = syllableTotal / wordList.length
  const grade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59

  return {
    sentences: sentenceCount,
    words: wordList.length,
    syllables: syllableTotal,
    wordsPerSentence: round(wordsPerSentence),
    syllablesPerWord: round(syllablesPerWord),
    polysyllablePercent: Math.round((syllableCounts.filter((count) => count >= 3).length / wordList.length) * 100),
    grade: round(grade)
  }
}

function round (value) {
  return Math.round(value * 10) / 10
}
