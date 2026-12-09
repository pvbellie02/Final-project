const Entry = require('../models/entry');

exports.list = async (req, res) => {
  const { q, tag, favorites } = req.query;
  res.json(await Entry.all(req.session.userId, { q, tag, favorites: favorites === 'true' }));
};

exports.create = async (req, res) => {
  if (!req.body.text?.trim()) return res.status(400).json({ error: 'text is required' });
  res.status(201).json(await Entry.create(req.session.userId, req.body));
};

exports.update = async (req, res) => {
   const { text, author, note, tag, favorite } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'text is required' });
    const row = await Entry.update(req.params.id, req.session.userId, { text, author, note, tag, favorite });
  if (!row) return res.status(404).json({ error: 'Entry not found' });
  res.json(row);
};

exports.remove = async (req, res) => {
  const n = await Entry.remove(req.params.id, req.session.userId);
  if (!n) return res.status(404).json({ error: 'Entry not found' });
  res.status(204).end();
};