const bcrypt = require('bcryptjs');
const User = require('../models/user');

exports.register = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password || password.length < 6)
    return res.status(400).json({ error: 'Username and a 6+ char password required' });
  if (await User.findByUsername(username))
    return res.status(409).json({ error: 'Username taken' });
  const user = await User.create(username, await bcrypt.hash(password, 10));
  req.session.userId = user.id;
  res.status(201).json({ username: user.username });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;
  const user = username && await User.findByUsername(username);
  if (!user || !(await bcrypt.compare(password || '', user.password_hash)))
    return res.status(401).json({ error: 'Invalid credentials' });
  req.session.userId = user.id;
  res.json({ username: user.username });
};

exports.logout = (req, res) => req.session.destroy(() => res.json({ ok: true }));