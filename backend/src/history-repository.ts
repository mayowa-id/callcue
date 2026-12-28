import { randomUUID } from 'node:crypto';
import { getDatabase } from './database';
export interface StoredHistory { id: string; question: string; answer: string; sourcePath: string | null; createdAt: string }
export async function listHistory(): Promise<StoredHistory[]> { return getDatabase().prepare('SELECT id, question, answer, source_path AS sourcePath, created_at AS createdAt FROM question_history ORDER BY created_at DESC LIMIT 20').all() as StoredHistory[]; }
export async function addHistory(input: { question: string; answer: string; sourcePath?: string | null }) { const question=input.question.trim(); const answer=input.answer.trim(); if(!question||!answer)return; const db=getDatabase(); db.prepare('INSERT INTO question_history (id, question, answer, source_path, created_at) VALUES (?, ?, ?, ?, ?)').run(randomUUID(),question,answer,input.sourcePath??null,new Date().toISOString()); db.prepare('DELETE FROM question_history WHERE id NOT IN (SELECT id FROM question_history ORDER BY created_at DESC LIMIT 20)').run(); }
export async function clearHistory() { getDatabase().prepare('DELETE FROM question_history').run(); }
