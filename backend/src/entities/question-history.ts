import { Entity, PrimaryKey, Property } from '@mikro-orm/core';

@Entity({ tableName: 'question_history' })
export class QuestionHistory {
  @PrimaryKey()
  id!: string;

  @Property()
  question!: string;

  @Property({ type: 'text' })
  answer!: string;

  @Property({ nullable: true })
  sourcePath?: string;

  @Property()
  createdAt: Date = new Date();
}
