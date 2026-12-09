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

async function loadEntries() {
  const entries = await api('/entries');
  const list = $('list');
  list.innerHTML = '';
  $('empty').hidden = entries.length > 0;

  for (const e of entries) {
    const li = document.createElement('li');
    li.className = 'card entry';

    const field = (labelText, el) => {
      const wrap = document.createElement('div');
      const lab = document.createElement('label');
      lab.textContent = labelText;
      lab.append(el);
      wrap.append(lab);
      return wrap;
    };

    const text = document.createElement('textarea');
    text.rows = 2;
    text.value = e.text;
    const author = document.createElement('input');
    author.value = e.author || '';
    const note = document.createElement('input');
    note.value = e.note || '';

    const grid = document.createElement('div');
    grid.className = 'grid';
    grid.append(field('Author', author), field('My note', note));

    const save = document.createElement('button');
    save.className = 'btn secondary';
    save.textContent = 'Save changes';
    save.onclick = async () => {
      try {
        await api(`/entries/${e.id}`, 'PUT', { text: text.value, author: author.value, note: note.value });
        say('Changes saved', 'ok');
      } catch (x) { say(x.message); }
    };

    const del = document.createElement('button');
    del.className = 'btn danger';
    del.textContent = 'Delete';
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

    li.append(field('Quote', text), grid, save, del, when);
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
    await api('/entries', 'POST', { text: $('text').value, author: $('author').value, note: $('note').value });
    $('text').value = $('author').value = $('note').value = '';
    await loadEntries();
  } catch (e) { say(e.message); }
};

// If a session cookie already exists, skip the login screen
api('/entries').then(() => { showApp(true); loadEntries(); }).catch(() => showApp(false));