import { randomUUID } from 'node:crypto';
import { getDatabase, persistDatabase } from './database';

export interface StoredProject { id: string; name: string; folderPath: string; indexedAt: string | null; fileCount: number; passageCount: number }

function rowsToProjects(rows: unknown[][]): StoredProject[] { return rows.map(([id,name,folderPath,indexedAt,fileCount,passageCount]) => ({ id: String(id), name: String(name), folderPath: String(folderPath), indexedAt: indexedAt === null ? null : String(indexedAt), fileCount: Number(fileCount), passageCount: Number(passageCount) })); }
export async function listProjects(): Promise<StoredProject[]> { const result=(await getDatabase()).exec('SELECT id,name,folder_path,indexed_at,file_count,passage_count FROM projects ORDER BY name'); return result.length ? rowsToProjects(result[0].values) : []; }
export async function saveProject(input: { name: string; folderPath: string; fileCount: number; passageCount: number }): Promise<StoredProject> { const db=await getDatabase(); const existing=db.exec('SELECT id FROM projects WHERE folder_path = ?', [input.folderPath]); const id=existing.length ? String(existing[0].values[0][0]) : randomUUID(); db.run('INSERT OR REPLACE INTO projects (id,name,folder_path,indexed_at,file_count,passage_count) VALUES (?,?,?,?,?,?)', [id,input.name,input.folderPath,new Date().toISOString(),input.fileCount,input.passageCount]); await persistDatabase(); return (await listProjects()).find(project=>project.id===id)!; }
