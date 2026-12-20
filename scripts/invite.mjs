import { randomUUID, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const project = (process.argv.slice(2).join(' ') || await prompt.question('Completed service (public label, e.g. Video editing): ')).trim();
prompt.close();
if (!project || project.length > 60) throw new Error('Use a service name of 1 to 60 characters.');
const key = readFileSync(join(homedir(), '.hvs-review-key.pem'));
const payload = Buffer.from(JSON.stringify({
  project, id: randomUUID(), expires: Date.now() + 30 * 86400000,
})).toString('base64url');
const signature = sign(null, Buffer.from(payload), key).toString('base64url');
console.log('https://hvsportfolio.site/#feedback?invite=' + payload + '.' + signature);

