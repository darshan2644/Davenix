import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import path from 'node:path';

const Project = mongoose.model('Project', new mongoose.Schema({
  title: String, summary: String, tags: [String], link: String, color: String,
}, { timestamps: true }));

const Message = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true }));

const samples = [
  { _id: '1', title: 'Sample: online store', summary: 'Replace with a real project and what it achieved.', tags: ['React', 'Node'], color: '#c9b8ff' },
  { _id: '2', title: 'Sample: booking app', summary: 'Describe the problem and what you built.', tags: ['MongoDB', 'Express'], color: '#ffc4a8' },
  { _id: '3', title: 'Sample: dashboard', summary: 'Say who uses it and what it saves them.', tags: ['React', 'Charts'], color: '#b5ead7' },
];

const app = express();
app.use(express.json({ limit: '10kb' }));

app.get('/api/projects', async (req, res) => {
  try {
    const list = await Project.find().sort('-createdAt').lean();
    res.json(list.length ? list : samples);
  } catch {
    res.status(500).json({ error: 'Projects could not be loaded.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body ?? {};
    await Message.create({ name, email, message });
    res.status(201).json({ ok: true });
  } catch (e) {
    const invalid = e.name === 'ValidationError';
    res.status(invalid ? 400 : 500).json({ error: invalid ? 'Check your name, email and message.' : 'Message not sent. Try again.' });
  }
});

const dist = path.join(import.meta.dirname, '../client/dist');
app.use(express.static(dist));

await mongoose.connect(process.env.MONGO_URI);
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
