import en from './en.js';
import id from './id.js';

export const dictionaries = { en, id };

// Mengisi {nama} di dalam teks dengan nilai aslinya.
// Kalau count = 1 dan ada teks berakhiran ".one", teks itu yang dipakai (1 activity, 2 activities).
export function translate(language, key, values = {}) {
  const words = dictionaries[language] ?? en;
  const text = (values.count === 1 && words[`${key}.one`]) || words[key] || en[key] || key;
  return text.replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder);
}
