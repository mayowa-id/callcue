import type { CueResult } from '../../shared/types';

export interface ContextPassage { text: string; sourcePath: string; terms: string[] }
const stopWords = new Set(['the', 'and', 'for', 'with', 'what', 'does', 'this', 'that', 'are', 'how', 'where', 'which', 'use', 'about']);
function normalizeTerm(term: string): string {
  if (term.endsWith('ies') && term.length > 4) return `${term.slice(0, -3)}y`;
  if (term.endsWith('ing') && term.length > 5) return term.slice(0, -3);
  if (term.endsWith('ed') && term.length > 4) return term.slice(0, -2);
  if (term.endsWith('s') && !term.endsWith('ss') && term.length > 3) return term.slice(0, -1);
  return term;
}

export function tokenize(value: string): string[] {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(term => term.length > 2 && !stopWords.has(term)).map(normalizeTerm);
}

export function searchContext(question: string, passages: ContextPassage[]): CueResult {
  const queryTerms = tokenize(question);
  if (!queryTerms.length) return { answer: 'Ask a question about the indexed project.', sourcePath: null, matchedText: null, score: 0, matchedTerms: [], confidence: 'none' };
  let best: (ContextPassage & { score: number }) | undefined;
  for (const passage of passages) {
    const hits = queryTerms.filter(term => passage.terms.includes(term)).length;
    const phraseBonus = passage.text.toLowerCase().includes(question.toLowerCase()) ? 3 : 0;
    const score = hits + phraseBonus;
    if (!best || score > best.score) best = { ...passage, score };
  }
  if (!best || best.score < 1) return { answer: 'No relevant project context was found.', sourcePath: null, matchedText: null, score: 0, matchedTerms: [], confidence: 'none' };
  const matchedTerms = queryTerms.filter(term => best!.terms.includes(term));
  return { answer: best.text, sourcePath: best.sourcePath, matchedText: best.text, score: best.score, matchedTerms, confidence: best.score >= 2 ? 'strong' : 'possible' };
}
