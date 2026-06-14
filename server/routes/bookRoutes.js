//API 호출용 라우터 생성
const express = require('express');
const axios = require('axios');
const router = express.Router();

function cleanAuthorName(raw = '') {
  return String(raw).replace(/\s*\(.*?\)\s*$/, '').trim();
}

function normalizeCoverUrl(url) {
  if (!url) return null;
  return url.replace('/coversum/', '/cover500/');
}

//도서 검색 API
router.get('/search', async (req, res) => {
  const { q } = req.query;

  try {
    const { data } = await axios.get('', {
      params: {
        ttbkey: process.env.ALADIN_TTBKEY,
        Query: q,
        QueryType: 'Title',
        SearchTarget: 'Book',
        Start: 1,
        MaxResults: 20,
        Output: 'JS',
        Version: 20131101,
      }
    });

    const items = Array.isArray(data?.item) ? data.item : [];
    
    // 필요한 필드만 정규화해서 반환
    const payload = items.map(item => ({
      isbn13: item.isbn13,
      title: item.title,
      author: cleanAuthorName(item.author),
      cover: normalizeCoverUrl(item.cover),
      publisher : item.publisher,
    }));

    return res.json({ ok: true, data: payload });

  } catch (error) {
    console.error('API Error: ', error);
    res.status(500).send('도서 API 호출 실패');
  }
});



//도서 상품 조회 API
router.get('/detail', async (req, res) => {
  const { isbn13 } = req.query;
  if (!isbn13) return res.status(400).json({ ok: false, error: 'isbn13 is required' });

  try {
    const { data } = await axios.get('', {
      params: {
        ttbkey: process.env.ALADIN_TTBKEY,
        itemIdType: 'ISBN13',
        ItemId: isbn13,
        Output: 'JS',
        Version: '20131101',
      },
      timeout: 7000,
      validateStatus: s => s >= 200 && s < 500,
    });

    const items = Array.isArray(data?.item) ? data.item : [];
    if (items.length === 0) {
      return res.status(404).json({ ok: false, error: 'Book not found' });
    }

    const it = items[0];

    // 필요한 필드만 정규화해서 반환
    const payload = {
      isbn13: it.isbn13 ?? null,
      title: it.title ?? null,
      author: cleanAuthorName(it.author),
      cover: normalizeCoverUrl(it.cover),
      description: it.description ?? null,
      categoryName: it.categoryName ?? null,
      publisher: it.publisher ?? null,
      itemPage: it.subInfo.itemPage ?? null,
    };

    return res.json({ ok: true, data: payload });
  } catch (err) {
    console.error('Detail API Error:', err?.message || err);
    return res.status(500).json({ ok: false, error: 'detail lookup failed' });
  }
});



module.exports = router;