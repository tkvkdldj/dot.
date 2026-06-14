//openai API 호출
const express = require('express');
const router = express.Router();
const OpenAI = require('openai');


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post('/proofread', async (req, res) => {
  try {
    const { content } = req.body;

    const chatResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', 
            content: `너는 사용자의 글을 수정해주는 인공지능 어시스턴트야. 문법과 표현을 다듬어줘.` },
        { role: 'user', content},
      ],
      max_tokens: 1000,
    });

    res.json({ result: chatResponse.choices[0].message.content });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ error: 'OpenAI 호출 실패' });
  }
});

module.exports = router;