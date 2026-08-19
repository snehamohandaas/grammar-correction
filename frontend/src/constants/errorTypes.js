/**
 * ERRANT error-type codes mapped to human-readable descriptions.
 *
 * Codes follow the ERRANT taxonomy: a prefix of M (missing), U (unnecessary)
 * or R (replacement), followed by the part of speech.
 * See https://github.com/chrisjbryant/errant
 */
export const ERROR_TYPE_LABELS = {
  // Replacement errors
  "R:DET": "Determiner Error (e.g., a, an, the)",
  "R:NOUN": "Noun Form Error",
  "R:VERB": "General Verb Error",
  "R:VERB:SVA": "Subject-Verb Agreement Error",
  "R:VERB:TENSE": "Verb Tense Error",
  "R:VERB:FORM": "Verb Form Error",
  "R:ADJ": "Adjective Form Error",
  "R:ADV": "Adverb Form Error",
  "R:PREP": "Preposition Error",
  "R:SPELL": "Spelling Error",
  "R:ORTH": "Orthography / Capitalization Error",
  "R:MORPH": "Word Morphology Error",
  "R:WO": "Wrong Word Order",
  "R:OTHER": "General Grammar Error",

  // Missing errors
  "M:DET": "Missing Determiner (e.g., a, an, the)",
  "M:PREP": "Missing Preposition",
  "M:VERB": "Missing Verb",
  "M:NOUN": "Missing Noun",
  "M:ADJ": "Missing Adjective",
  "M:ADV": "Missing Adverb",
  "M:OTHER": "Missing Word (Other)",

  // Unnecessary errors
  "U:DET": "Unnecessary Determiner (e.g., a, an, the)",
  "U:VERB": "Unnecessary Verb",
  "U:NOUN": "Unnecessary Noun",
  "U:PREP": "Unnecessary Preposition",
  "U:ADJ": "Unnecessary Adjective",
  "U:ADV": "Unnecessary Adverb",
  "U:OTHER": "Unnecessary Word (Other)",
};

/** Return a readable label for an ERRANT code, falling back to the raw code. */
export function describeErrorType(code) {
  return ERROR_TYPE_LABELS[code] || code;
}
