import { verify } from 'node:crypto';
import { list, get, put } from '@vercel/blob';

const publicKey = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEABYmu9lXXEusZ2gSAQElZVmPR+Ktxeg6U5v9uRpHv/qQ=
-----END PUBLIC KEY-----`;

function readInvite(token) {
  try {
    if (typeof token !== 'string' || token.length > 800 || !/^[\w-]+\.[\w-]+$/.test(token)) return;
    const [payload, signature] = token.split('.');
    if (!verify(null, Buffer.from(payload), publicKey, Buffer.from(signature, 'base64url'))) return;
    const invite = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (invite.expires > Date.now() && /^[\da-f-]{36}$/.test(invite.id)) return invite;
  } catch { return; }
}

async function readPublicReview({ pathname }) {
  const file = await get(pathname, { access: 'private' });
  if (!file?.stream) return null;
  const review = await new Response(file.stream).json();
  if (review.publish !== true) return null;
  const { name, project, rating, text } = review;
  return { name, project, rating, text };
}

async function listPublicReviews() {
  const displayLimit = 6;
  const reviews = [];
  const seenCursors = new Set();
  let cursor;

  // Private submissions count toward Blob's page size, but not the display limit.
  while (true) {
    const page = await list({ prefix: 'reviews/', limit: 12, cursor });
    const batch = await Promise.all(page.blobs.map(readPublicReview));
    reviews.push(...batch.filter(Boolean));
    if (reviews.length >= displayLimit || !page.hasMore) break;
    if (typeof page.cursor !== 'string' || !page.cursor || seenCursors.has(page.cursor)) {
      throw new Error('Invalid review pagination cursor');
    }
    cursor = page.cursor;
    seenCursors.add(cursor);
  }
  return reviews.slice(0, displayLimit);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    if (req.method === 'GET') {
      const reviews = await listPublicReviews();
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120');
      return res.json(reviews);
    }
    if (req.method !== 'POST') return res.status(405).end();
    const body = req.body || {};
    const invite = readInvite(body.token);
    if (!invite) return res.status(403).end();
    const path = 'reviews/' + (9999999999999 - invite.expires) + '-' + invite.id + '.json';
    const used = async () => (await list({ prefix: path, limit: 1 })).blobs.length > 0;
    if (await used()) return res.status(409).end();
    if (body.action === 'check') return res.json({ project: invite.project });
    const { rating, publish } = body;
    const name = typeof body.name === 'string' && body.name.trim();
    const text = typeof body.text === 'string' && body.text.trim();
    if (!name || name.length > 60 || !text || text.length > 500 ||
        !Number.isInteger(rating) || rating < 1 || rating > 5 || typeof publish !== 'boolean') {
      return res.status(400).end();
    }
    const review = { name, project: invite.project, rating, text, publish, created: new Date().toISOString() };
    try {
      await put(path, JSON.stringify(review), {
        access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json',
      });
    } catch (error) {
      if (await used()) return res.status(409).end();
      throw error;
    }
    return res.status(201).json({ success: true });
  } catch (error) {
    console.error('Review storage error', error.name);
    return res.status(503).end();
  }
}

