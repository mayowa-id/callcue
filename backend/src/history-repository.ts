import { randomUUID } from 'node:crypto';
import { getDatabase } from './database';
import { QuestionHistory } from './entities/question-history';

export async function listHistory(): Promise<QuestionHistory[]> {
  const orm = await getDatabase();
  return orm.em.fork().find(QuestionHistory, {}, { orderBy: { createdAt: 'DESC' }, limit: 20 });
}

export async function addHistory(input: { question: string; answer: string; sourcePath?: string | null }) {
  const orm = await getDatabase();
  const em = orm.em.fork();
  em.create(QuestionHistory, { id: randomUUID(), ...input, sourcePath: input.sourcePath ?? undefined });
  await em.flush();
  const old = await em.find(QuestionHistory, {}, { orderBy: { createdAt: 'DESC' }, offset: 20 });
  if (old.length) { em.remove(old); await em.flush(); }
}

export async function clearHistory() {
  const orm = await getDatabase();
  const em = orm.em.fork();
  await em.nativeDelete(QuestionHistory, {});
}
