const db = require('../db');
exports.all = (uid, { q, tag, favorites } = {}) => {
  const where = ['user_id=$1'];
  const params = [uid];
  if (q) {
    params.push(`%${q}%`);
    where.push(`(text ILIKE $${params.length} OR author ILIKE $${params.length} OR note ILIKE $${params.length})`);
  }
  if (tag) {
    params.push(tag);
    where.push(`tag=$${params.length}`);
  }
  if (favorites) where.push('favorite=true');
  return db.query(
    `SELECT * FROM entries WHERE ${where.join(' AND ')} ORDER BY created_at DESC`, params
  ).then(r => r.rows);
};

exports.create = (uid, { text, author, note, tag }) =>
  db.query(
    'INSERT INTO entries(user_id,text,author,note,tag) VALUES($1,$2,$3,$4,$5) RETURNING *',
    [uid, text, author || null, note || '', tag || '']
  ).then(r => r.rows[0]);

exports.update = (id, uid, { text, author, note, tag, favorite }) =>
  db.query(
    'UPDATE entries SET text=$1, author=$2, note=$3, tag=$4, favorite=$5 WHERE id=$6 AND user_id=$7 RETURNING *',
    [text, author || null, note || '', tag || '', !!favorite, id, uid]
  ).then(r => r.rows[0]);
exports.remove = (id, uid) =>
  db.query('DELETE FROM entries WHERE id=$1 AND user_id=$2', [id, uid]).then(r => r.rowCount);