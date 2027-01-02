import nodemailer from 'nodemailer';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { ObjectId } from 'mongodb';

const safe = v => String(v ?? '').replace(/[^\x20-\x7E]/g, '?');

async function quotation(lead, items, notes) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const write = (t, x, y, size = 11, f = font) => page.drawText(safe(t), { x, y, size, font: f, color: rgb(0.15, 0.1, 0.08) });
  page.drawRectangle({ x: 0, y: 752, width: 595, height: 90, color: rgb(0.1, 0.07, 0.05) });
  page.drawText('davenix', { x: 40, y: 795, size: 28, font: bold, color: rgb(1, 1, 1) });
  page.drawText('WHERE IDEAS RISE', { x: 40, y: 775, size: 9, font, color: rgb(0.85, 0.75, 0.65) });
  write('QUOTATION', 40, 715, 18, bold);
  write(`Date: ${new Date().toLocaleDateString('en-IN')}`, 420, 715);
  write(`To: ${lead.name} (${lead.email})`, 40, 690);
  let y = 650;
  write('Item', 40, y, 11, bold); write('Qty', 340, y, 11, bold); write('Rate (Rs.)', 390, y, 11, bold); write('Amount', 490, y, 11, bold);
  let total = 0;
  for (const it of items) {
    y -= 24;
    const amount = it.qty * it.rate;
    total += amount;
    write(it.name.slice(0, 48), 40, y); write(it.qty, 340, y); write(it.rate, 390, y); write(amount, 490, y);
  }
  write(`Total: Rs. ${total}`, 390, y - 36, 14, bold);
  if (notes) write(notes.slice(0, 95), 40, y - 80);
  write('davenix.works@gmail.com  |  Instagram: @davenix2205', 40, 50, 10);
  return Buffer.from(await pdf.save());
}

export async function sendReply(db, b) {
  const leads = db.collection('leads');
  const _id = new ObjectId(String(b.id));
  const lead = await leads.findOne({ _id });
  const message = String(b.message || '').trim().slice(0, 3000);
  if (!lead || !message) throw new Error('Reply needs a message');
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 12)
    .map(i => ({ name: String(i.name || '').trim(), qty: Number(i.qty) || 0, rate: Number(i.rate) || 0 }))
    .filter(i => i.name && i.qty > 0);
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  const mail = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
  await mail.sendMail({
    from: `Davenix <${GMAIL_USER}>`,
    to: lead.email,
    subject: `Davenix: your ${lead.service || 'project'} enquiry`,
    text: `Hi ${lead.name},\n\n${message}\n\nRegards,\nTeam Davenix\nWhere Ideas Rise`,
    attachments: items.length ? [{ filename: 'Davenix-Quotation.pdf', content: await quotation(lead, items, String(b.notes || '')) }] : [],
  });
  await leads.updateOne({ _id }, { $set: { replied: true }, $push: { replies: { message, quoted: items.length > 0, at: new Date() } } });
}
