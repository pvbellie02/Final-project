const db = require('../db');
exports.all = (uid) =>
  db.query('SELECT * FROM entries WHERE user_id=$1 ORDER BY created_at DESC', [uid]).then(r => r.rows);
exports.create = (uid, { text, author, note }) =>
  db.query('INSERT INTO entries(user_id,text,author,note) VALUES($1,$2,$3,$4) RETURNING *',
    [uid, text, author || null, note || '']).then(r => r.rows[0]);
exports.update = (id, uid, { text, author, note }) =>
  db.query(
    'UPDATE entries SET text=$1, author=$2, note=$3 WHERE id=$4 AND user_id=$5 RETURNING *',
    [text, author || null, note || '', id, uid]
  ).then(r => r.rows[0]);
exports.remove = (id, uid) =>
  db.query('DELETE FROM entries WHERE id=$1 AND user_id=$2', [id, uid]).then(r => r.rowCount);