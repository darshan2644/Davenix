import nodemailer from 'nodemailer';
import { MongoClient } from 'mongodb';

const services = ['Edits', 'Motion', 'PPT', 'Cards', 'Designs'];
let client;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Not allowed' });
  const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const body = req.body || {};
  if (body.website) return res.status(200).json({ ok: true }); // spam bot trap

  const lead = {
    name: clean(body.name, 80),
    email: clean(body.email, 120),
    phone: clean(body.phone, 20),
    service: services.includes(body.service) ? body.service : '',
    message: clean(body.message, 1500),
    createdAt: new Date(),
  };
  if (!lead.name || !/^\S+@\S+\.\S+$/.test(lead.email) || !lead.message) {
    return res.status(400).json({ error: 'Check name, email and story' });
  }
  try {
    client ||= new MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    await client.db('davenix').collection('leads').insertOne(lead);
    try {
      const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
      const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
      await transport.sendMail({
        from: `Davenix Website <${GMAIL_USER}>`,
        to: 'davenix.works@gmail.com',
        replyTo: lead.email,
        subject: `New enquiry: ${lead.service} from ${lead.name}`,
        text: `Name: ${lead.name}\nEmail: ${lead.email}\nPhone: ${lead.phone || '-'}\nService: ${lead.service}\n\n${lead.message}`,
      });
    } catch (mailError) {
      console.error('Email failed:', mailError.message);
    }
    return res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    client = undefined;
    return res.status(500).json({ error: 'Could not save. Try again.' });
  }
}

