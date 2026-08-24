const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const app = express();
const port = Number(process.env.PORT || 3000);
const db = new Database(path.join(__dirname, 'focus-log.db'));
db.pragma('journal_mode = WAL');
db.exec(`CREATE TABLE IF NOT EXISTS focus_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task TEXT NOT NULL CHECK(length(trim(task)) > 0),
  minutes INTEGER NOT NULL CHECK(minutes > 0 AND minutes <= 1440),
  energy TEXT NOT NULL CHECK(energy IN ('Low', 'Steady', 'High')),
  logged_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/logs', (_req, res) => {
  res.json(db.prepare('SELECT * FROM focus_logs ORDER BY logged_at DESC, id DESC').all());
});
app.post('/api/logs', (req, res) => {
  const { task, minutes, energy } = req.body;
  const parsedMinutes = Number(minutes);
  if (!task?.trim() || !Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 1440 || !['Low', 'Steady', 'High'].includes(energy)) {
    return res.status(400).json({ error: 'Enter a task, whole minutes from 1–1440, and a valid energy level.' });
  }
  const result = db.prepare('INSERT INTO focus_logs (task, minutes, energy) VALUES (?, ?, ?)').run(task.trim(), parsedMinutes, energy);
  res.status(201).json(db.prepare('SELECT * FROM focus_logs WHERE id = ?').get(result.lastInsertRowid));
});
app.put('/api/logs/:id', (req, res) => {
  const { task, minutes, energy } = req.body;
  const parsedMinutes = Number(minutes);
  if (!task?.trim() || !Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 1440 || !['Low', 'Steady', 'High'].includes(energy)) {
    return res.status(400).json({ error: 'Enter a task, whole minutes from 1–1440, and a valid energy level.' });
  }
  const result = db.prepare('UPDATE focus_logs SET task = ?, minutes = ?, energy = ? WHERE id = ?').run(task.trim(), parsedMinutes, energy, req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Focus log not found.' });
  res.json(db.prepare('SELECT * FROM focus_logs WHERE id = ?').get(req.params.id));
});
app.delete('/api/logs/:id', (req, res) => {
  const result = db.prepare('DELETE FROM focus_logs WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Focus log not found.' });
  res.status(204).end();
});

app.listen(port, () => console.log(`Focus Log API listening on port ${port}`));
