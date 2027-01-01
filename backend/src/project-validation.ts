import { promises as fs } from 'node:fs';

export async function validateProjectFolder(folderPath: string): Promise<{ valid: boolean; reason?: string }> {
  if (!folderPath.trim()) return { valid: false, reason: 'A project folder is required.' };
  try { const stat = await fs.stat(folderPath); return stat.isDirectory() ? { valid: true } : { valid: false, reason: 'The selected path is not a folder.' }; }
  catch { return { valid: false, reason: 'The project folder is unavailable.' }; }
}
