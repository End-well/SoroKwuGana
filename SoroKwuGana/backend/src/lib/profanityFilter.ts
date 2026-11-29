const HARMFUL_WORDS: string[] = ['fuck','shit','bitch','asshole','bastard','cunt','dick','cock','pussy','whore','slut','nigger','nigga','faggot','retard','kill yourself','kys','bomb threat'];
const _escaped = HARMFUL_WORDS.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*'));
const HARMFUL_REGEX = new RegExp(`\\b(${_escaped.join('|')})\\b`, 'gi');
export interface FilterResult { clean: boolean; flaggedWords: string[]; sanitised: string; }
export function filterContent(text: string): FilterResult {
  const matches = text.match(HARMFUL_REGEX) ?? [];
  const flaggedWords = [...new Set(matches.map(m => m.toLowerCase()))];
  let sanitised = text;
  if (flaggedWords.length > 0) {
    flaggedWords.forEach(word => {
      const wordRegex = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      sanitised = sanitised.replace(wordRegex, m => '*'.repeat(m.length));
    });
  }
  return { clean: flaggedWords.length === 0, flaggedWords, sanitised };
}
