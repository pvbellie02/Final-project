const $ = (id) => document.getElementById(id);

async function api(path, method = 'GET', body) {
    const res = await fetch('/api' + path, {
        method,
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return null;
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

let msgTimer;
function say(m = '', type = 'error') {
    const el = $('msg');
    el.textContent = m;
    el.className = 'msg ' + type;
    clearTimeout(msgTimer);
    if (m) msgTimer = setTimeout(() => { el.textContent = ''; }, 4000);
}

function showApp(loggedIn) {
    $('auth').hidden = loggedIn;
    $('app').hidden = !loggedIn;
    $('logout').hidden = !loggedIn;
}

let currentEntries = [];
let editing = null;

function buildQuery() {
  const p = new URLSearchParams();
  if ($('search').value.trim()) p.set('q', $('search').value.trim());
  if ($('filterTag').value) p.set('tag', $('filterTag').value);
  if ($('favOnly').checked) p.set('favorites', 'true');
  const s = p.toString();
  return s ? '?' + s : '';
}

async function toggleFavorite(e) {
  try {
    await api(`/entries/${e.id}`, 'PUT', { ...e, favorite: !e.favorite });
    say(e.favorite ? 'Removed from favorites' : 'Added to favorites', 'ok');
    await loadEntries();
  } catch (x) { say(x.message); }
}

function openEdit(e) {
  editing = e;
  $('editMsg').textContent = '';
  $('editText').value = e.text;
  $('editAuthor').value = e.author || '';
  $('editTag').value = e.tag || '';
  $('editNote').value = e.note || '';
  $('editDialog').showModal();
}

async function loadEntries() {
  currentEntries = await api('/entries' + buildQuery());
  const list = $('list');
  list.innerHTML = '';
  $('empty').hidden = currentEntries.length > 0;

  for (const e of currentEntries) {
    const who = e.author || 'Unknown';
    const li = document.createElement('li');
    li.className = 'card quote-card';

    const top = document.createElement('div');
    top.className = 'card-top';
    const q = document.createElement('blockquote');
    q.textContent = `“${e.text}”`;
    const star = document.createElement('button');
    star.className = 'star' + (e.favorite ? ' on' : '');
    star.textContent = e.favorite ? '★' : '☆';
    star.setAttribute('aria-label', e.favorite ? 'Remove from favorites' : 'Add to favorites');
    star.setAttribute('aria-pressed', String(e.favorite));
    star.onclick = () => toggleFavorite(e);
    top.append(q, star);

    const by = document.createElement('p');
    by.className = 'by';
    by.textContent = '— ' + who;
    li.append(top, by);

    if (e.tag) {
      const pill = document.createElement('span');
      pill.className = 'pill';
      pill.textContent = e.tag;
      li.append(pill);
    }
    if (e.note) {
      const n = document.createElement('p');
      n.className = 'note-text';
      n.textContent = e.note;
      li.append(n);
    }

    const edit = document.createElement('button');
    edit.className = 'btn secondary small';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', `Edit quote by ${who}`);
    edit.onclick = () => openEdit(e);

    const del = document.createElement('button');
    del.className = 'btn danger small';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', `Delete quote by ${who}`);
    del.onclick = async () => {
      try {
        await api(`/entries/${e.id}`, 'DELETE');
        say('Entry deleted', 'ok');
        loadEntries();
      } catch (x) { say(x.message); }
    };

    const when = document.createElement('p');
    when.className = 'when';
    when.textContent = 'Saved ' + new Date(e.created_at).toLocaleString();

    li.append(edit, del, when);
    list.append(li);
  }
}

async function authenticate(kind) {
    try {
        say();
        await api(`/auth/${kind}`, 'POST', { username: $('username').value, password: $('password').value });
        showApp(true);
        await loadEntries();
    } catch (e) { say(e.message); }
}

$('login').onclick = () => authenticate('login');
$('register').onclick = () => authenticate('register');
$('logout').onclick = async () => { await api('/auth/logout', 'POST'); showApp(false); say(); };

$('fetchQuote').onclick = async () => {
    const btn = $('fetchQuote');
    btn.disabled = true;
    btn.textContent = 'Fetching…';
    try {
        const q = await api('/external/quote');
        $('text').value = q.text;
        $('author').value = q.author;
        say('New quote loaded', 'ok');
    } catch (e) {
        say(e.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Get a random quote';
    }
};

$('save').onclick = async () => {
  try {
    await api('/entries', 'POST', {
      text: $('text').value, author: $('author').value, tag: $('tag').value, note: $('note').value,
    });
    $('text').value = $('author').value = $('note').value = '';
    $('tag').value = '';
    say('Quote saved', 'ok');
    await loadEntries();
  } catch (e) { say(e.message); }
};

// If a session cookie already exists, skip the login screen
api('/entries').then(() => { showApp(true); loadEntries(); }).catch(() => showApp(false));

$('editCancel').onclick = () => $('editDialog').close();

$('editSave').onclick = async () => {
  $('editMsg').textContent = '';
  try {
    await api(`/entries/${editing.id}`, 'PUT', {
      text: $('editText').value,
      author: $('editAuthor').value,
      tag: $('editTag').value,
      note: $('editNote').value,
      favorite: editing.favorite,
    });
    $('editDialog').close();
    say('Changes saved', 'ok');
    await loadEntries();
  } catch (x) { $('editMsg').textContent = x.message; }
};

let searchTimer;
const reload = () => loadEntries().catch(e => say(e.message));
$('search').oninput = () => { clearTimeout(searchTimer); searchTimer = setTimeout(reload, 250); };
$('filterTag').onchange = reload;
$('favOnly').onchange = reload;