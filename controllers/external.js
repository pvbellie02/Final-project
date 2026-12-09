async function fromZenQuotes() {
  const r = await fetch('https://zenquotes.io/api/random', { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('ZenQuotes failed');
  const [q] = await r.json();
  if (!q || !q.q || /too many requests/i.test(q.q)) throw new Error('ZenQuotes rate limited');
  return { text: q.q, author: q.a };
}

async function fromDummyJson() {
  const r = await fetch('https://dummyjson.com/quotes/random', { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('DummyJSON failed');
  const q = await r.json();
  return { text: q.quote, author: q.author };
}

exports.randomQuote = async (req, res) => {
  for (const source of [fromZenQuotes, fromDummyJson]) {
    try {
      return res.json(await source());
    } catch (err) {
      console.error(err.message);
    }
  }
  res.status(502).json({ error: 'Quote services are unavailable right now' });
};