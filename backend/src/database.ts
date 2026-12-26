import { MikroORM } from '@mikro-orm/sqlite';
import path from 'node:path';
import { app } from 'electron';
import { QuestionHistory } from './entities/question-history';

let ormPromise: ReturnType<typeof MikroORM.init> | undefined;

export function getDatabase() {
  if (!ormPromise) {
    ormPromise = MikroORM.init({
      entities: [QuestionHistory],
      dbName: path.join(app.getPath('userData'), 'callcue.sqlite'),
      allowGlobalContext: false,
    }).then(async orm => { await orm.schema.updateSchema(); return orm; });
  }
  return ormPromise;
}

export async function closeDatabase() {
  if (ormPromise) {
    const orm = await ormPromise;
    await orm.close(true);
    ormPromise = undefined;
  }
}
