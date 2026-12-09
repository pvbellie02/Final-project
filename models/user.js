const db = require('../db');
exports.findByUsername = (u) =>
  db.query('SELECT * FROM users WHERE username=$1', [u]).then(r => r.rows[0]);
exports.create = (u, hash) =>
  db.query('INSERT INTO users(username,password_hash) VALUES($1,$2) RETURNING id,username', [u, hash])
    .then(r => r.rows[0]);