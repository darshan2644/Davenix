import { sendReply } from './_reply.js';
import crypto from 'node:crypto';
import { ObjectId } from 'mongodb';
import { db } from './_db.js';

const text = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const hmac = v => crypto.createHmac('sha256', process.env.ADMIN_SECRET).update(v).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(hmac(a)), Buffer.from(hmac(b)));
const sign = params => crypto.createHash('sha1').update(params + process.env.CLOUDINARY_API_SECRET).digest('hex');
const valid = token => { const [exp, sig] = String(token).split('.'); return Number(exp) > Date.now() && same(sig || '', hmac(exp)); };

export default async function handler(req, res) {
  const b = req.body || {};
  const { ADMIN_PASSWORD, ADMIN_SECRET, CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key } = process.env;
  if (req.method !== 'POST' || !ADMIN_PASSWORD || !ADMIN_SECRET) return res.status(400).json({ error: 'Admin is not set up' });
  try {
    const d = await db();
    if (b.action === 'login') {
      const fails = d.collection('fails');
      if (await fails.countDocuments({ at: { $gt: new Date(Date.now() - 900000) } }) >= 10) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes.' });
      if (!same(text(b.password), ADMIN_PASSWORD)) { await fails.insertOne({ at: new Date() }); return res.status(401).json({ error: 'Wrong password' }); }
      const exp = String(Date.now() + 43200000);
      return res.status(200).json({ token: `${exp}.${hmac(exp)}` });
    }
    if (!valid(b.token)) return res.status(401).json({ error: 'Please log in again' });

    const works = d.collection('works'), leads = d.collection('leads'), projects = d.collection('projects');
    const id = () => ({ _id: new ObjectId(String(b.id)) });
    if (b.action === 'list') {
      const get = c => c.find().sort({ createdAt: -1 }).limit(200).toArray();
      return res.status(200).json({ works: await get(works), leads: await get(leads), projects: await get(projects) });
    }
    if (b.action === 'sign') {
      const timestamp = Math.floor(Date.now() / 1000);
      return res.status(200).json({ cloud, key, timestamp, folder: 'davenix', signature: sign(`folder=davenix&timestamp=${timestamp}`) });
    }
    if (b.action === 'addWork') {
      if (!text(b.file, 500).startsWith(`https://res.cloudinary.com/${cloud}/`)) return res.status(400).json({ error: 'Bad file' });
      await works.insertOne({ title: text(b.title), category: text(b.category, 20), file: text(b.file, 500), publicId: text(b.publicId), type: b.type === 'video' ? 'video' : 'image', createdAt: new Date() });
    }
    if (b.action === 'deleteWork') {
      const w = await works.findOne(id());
      if (w) {
        const timestamp = Math.floor(Date.now() / 1000);
        await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${w.type}/destroy`, { method: 'POST', body: new URLSearchParams({ public_id: w.publicId, timestamp, api_key: key, signature: sign(`public_id=${w.publicId}&timestamp=${timestamp}`) }) });
        await works.deleteOne(id());
      }
    }
    if (b.action === 'saveProject') {
      const p = { progress: Math.min(100, Math.max(0, Number(b.progress) || 0)), title: text(b.title), client: text(b.client), status: text(b.status, 20), due: text(b.due, 10), notes: text(b.notes, 1000) };
      if (b.id) await projects.updateOne(id(), { $set: p });
      else await projects.insertOne({ ...p, createdAt: new Date() });
    }
    if (b.action === 'deleteProject') await projects.deleteOne(id());
    if (b.action === 'reply') await sendReply(d, b);
    if (b.action === 'deleteLead') await leads.deleteOne(id());
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({ error: 'Something went wrong' });
  }
}

