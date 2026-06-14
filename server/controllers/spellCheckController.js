//맞춤법 검사
const NodeCache = require('node-cache');
const crypto = require('crypto');
const { checkSpelling } = require('../services/hanspellService');

const cache = new NodeCache({ stdTTL: 60 * 60, checkperiod: 120 });

const MAX_CHARS = 2000;

function sha256(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

async function spellcheckHandler(req, res) {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ error: 'no text provided' });
    if (text.length > MAX_CHARS) return res.status(413).json({ error: 'text too long' });

    const key = sha256(text);
    const cached = cache.get(key);
    if (cached) {
      console.log(`[spellcheck] cache hit ${key}`);
      return res.json({ source: 'cache', result: cached });
    }

    const result = await checkSpelling(text);
    if (!result) {
      return res.status(503).json({ error: 'spellcheck service unavailable' });
    }

    cache.set(key, result);
    console.log(`[spellcheck] live ${key} source:${result.source}`);
    return res.json({ source: result.source, result: result.data });
  } catch (err) {
    console.error('[spellcheck] error', err);
    return res.status(500).json({ error: 'internal server error' });
  }
}

module.exports = {
  spellcheckHandler,
};