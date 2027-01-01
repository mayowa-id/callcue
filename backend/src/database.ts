import initSqlJs, { type Database } from 'sql.js';
import path from 'node:path'; import { promises as fs } from 'node:fs'; import { app } from 'electron';
let databasePromise: Promise<Database> | undefined;
const databasePath=()=>path.join(app.getPath('userData'),'callcue.sqlite');
const wasmPath=()=>app.isPackaged?path.join(process.resourcesPath,'sql-wasm.wasm'):path.join(process.cwd(),'node_modules','sql.js','dist','sql-wasm.wasm');
export async function getDatabase():Promise<Database>{if(!databasePromise)databasePromise=(async()=>{const SQL=await initSqlJs({locateFile:()=>wasmPath()});let db:Database;try{db=new SQL.Database(new Uint8Array(await fs.readFile(databasePath())))}catch{db=new SQL.Database()}db.run('CREATE TABLE IF NOT EXISTS question_history (id TEXT PRIMARY KEY, question TEXT NOT NULL, answer TEXT NOT NULL, source_path TEXT, created_at TEXT NOT NULL);');db.run('CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, folder_path TEXT UNIQUE NOT NULL, indexed_at TEXT, file_count INTEGER NOT NULL DEFAULT 0, passage_count INTEGER NOT NULL DEFAULT 0);');return db})();return databasePromise;}
export async function persistDatabase(){const db=await getDatabase();await fs.mkdir(app.getPath('userData'),{recursive:true});await fs.writeFile(databasePath(),Buffer.from(db.export()));}
export async function closeDatabase(){if(databasePromise){const db=await databasePromise;await persistDatabase();db.close();databasePromise=undefined;}}
