import { describe, expect, it } from 'vitest';
import { validateProjectFolder } from './project-validation';

describe('project profile validation', () => {
  it('rejects an empty path', async () => expect((await validateProjectFolder('')).valid).toBe(false));
  it('rejects a missing folder', async () => expect((await validateProjectFolder('C:/callcue-folder-that-does-not-exist')).valid).toBe(false));
});
