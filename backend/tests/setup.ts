import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'dotenv';

// Validate the file itself, even if the shell already has a DATABASE_URL.
const env = parse(readFileSync(resolve(__dirname, '../.env.test')));
if (env.DATABASE_URL !== 'file:./test.db') {
  throw new Error('Tests require DATABASE_URL="file:./test.db" in .env.test');
}
process.env.DATABASE_URL = env.DATABASE_URL;
process.env.JWT_SECRET = randomBytes(32).toString('hex');
