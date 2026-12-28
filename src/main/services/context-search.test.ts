import { describe, expect, it } from 'vitest';
import { searchContext, tokenize } from './context-search';

const passages = [{ text: 'PostgreSQL is the primary relational database.', sourcePath: 'architecture.md', terms: tokenize('PostgreSQL is the primary relational database.') }, { text: 'Idempotency keys prevent duplicate transaction processing.', sourcePath: 'payments.md', terms: tokenize('Idempotency keys prevent duplicate transaction processing.') }];

describe('context search', () => {
  it('returns the strongest matching source', () => expect(searchContext('Which database is used?', passages).sourcePath).toBe('architecture.md'));
  it('matches the assessment questions with natural word inflections', () => {
    expect(searchContext('How are duplicate transactions prevented?', passages).sourcePath).toBe('payments.md');
    expect(searchContext('Which database does the application use?', passages).sourcePath).toBe('architecture.md');
  });
  it('returns a no-match result for unrelated questions', () => expect(searchContext('Who is the project manager?', passages).sourcePath).toBeNull());
  it('handles empty questions without throwing', () => expect(searchContext('  ', passages).score).toBe(0));
});
