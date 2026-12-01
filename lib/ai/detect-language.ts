/**
 * @file detect-language.ts
 * @description Detecta si un texto está en español o inglés (los idiomas del sitio) para fijar el idioma de la respuesta.
 */

// Import of types
import type { Locale } from "@/app/[locale]/i18n-routing";

/**
 * @name SPANISH_CHARACTERS
 * @description Caracteres que solo aparecen en español.
 */
const SPANISH_CHARACTERS = /[¿¡ñáéíóúü]/i;

/**
 * @name LANGUAGE_WORDS
 * @description Palabras frecuentes de cada idioma (sin las que comparten, como "no" o "a").
 */
const LANGUAGE_WORDS = {
  es: new Set([
    "que",
    "qué",
    "cual",
    "cuál",
    "cuales",
    "cuáles",
    "donde",
    "dónde",
    "como",
    "cómo",
    "cuando",
    "cuándo",
    "quien",
    "quién",
    "por",
    "para",
    "el",
    "la",
    "los",
    "las",
    "un",
    "una",
    "es",
    "son",
    "de",
    "del",
    "y",
    "en",
    "con",
    "sus",
    "su",
    "tiene",
    "trabaja",
    "hace",
    "sabe",
    "proyectos",
    "experiencia",
    "tecnologías",
    "empresa",
    "dime",
  ]),
  en: new Set([
    "what",
    "which",
    "where",
    "how",
    "when",
    "who",
    "why",
    "the",
    "is",
    "are",
    "does",
    "do",
    "has",
    "have",
    "his",
    "he",
    "of",
    "and",
    "in",
    "with",
    "for",
    "work",
    "works",
    "projects",
    "experience",
    "technologies",
    "company",
    "tell",
    "about",
    "built",
  ]),
} as const satisfies Record<Locale, ReadonlySet<string>>;

/**
 * @name LANGUAGE_NAMES
 * @description Nombre del idioma para la instrucción del modelo.
 */
export const LANGUAGE_NAMES = {
  es: "Spanish",
  en: "English",
} as const satisfies Record<Locale, string>;

/**
 * @name countWords
 * @description Cuántas palabras del texto pertenecen al conjunto.
 */
const countWords = (words: string[], vocabulary: ReadonlySet<string>): number =>
  words.filter((word) => vocabulary.has(word)).length;

/**
 * @name detectLanguage
 * @description Idioma del texto, o `null` si no hay señales suficientes (el modelo decide).
 * @param text Pregunta del usuario.
 */
export const detectLanguage = (text: string): Locale | null => {
  if (SPANISH_CHARACTERS.test(text)) return "es";

  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const spanishScore = countWords(words, LANGUAGE_WORDS.es);
  const englishScore = countWords(words, LANGUAGE_WORDS.en);

  if (spanishScore === englishScore) return null;
  return spanishScore > englishScore ? "es" : "en";
};
