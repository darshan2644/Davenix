import { db } from './_db.js';
export default async function handler(req, res) {
  try {
    const list = await (await db()).collection('works').find({}, { projection: { _id: 0, title: 1, category: 1, file: 1 } }).sort({ createdAt: -1 }).toArray();
    res.status(200).json(list);
  } catch {
    res.status(500).json([]);
  }
}
