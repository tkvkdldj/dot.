//사전 api 호출용 
const express = require('express');
const axios = require('axios');
const { XMLParser } = require('fast-xml-parser') //view에서 xml로 받고 json으로 파싱하기 위함
const router = express.Router();

const UA = { 'User-Agent': 'Mozilla/5.0' };

router.get('/search', async (req, res) => {

    const { query } = req.query;

    try {
        const response = await axios.get('', {
            params: {
                key: process.env.DICTIONARY_API_KEY,
                q: query,
                req_type: 'json',
            }
        });

        const items = response.data?.channel?.item;
        // 단일 결과일 때 배열로 통일
        const itemArray = Array.isArray(items) ? items : (items ? [items] : []);

        const simplified = itemArray.map(i => ({
            supNo: i.sup_no,
            word: i.word,
            targetCode: i.target_code,
            definition: i.sense?.definition,
            pos: i.pos,
            type: i.sense?.type,
        }));

        res.json({ total: itemArray.length, items: simplified });
    } catch (error) {
        console.error('API Error : ', error);
        res.status(500).send('사전 API search 호출 실패');
    }
});

// XML 고정 -> 서버에서 json 변환
router.get('/detail', async (req, res) => {

    const { target } = req.query;
    if (!/^\d+$/.test(target || '')) {
        return res.status(400).json({ error: 'target(target_code) must be digits' });
    }

    try {
        const response = await axios.get('', {
            params: {
                key: process.env.DICTIONARY_API_KEY,
                method: 'target_code',
                req_type: 'xml',
                q: target,
            },
            headers: { ...UA, Accept: 'application/xml' },
            responseType: 'text',
            timeout: 8000,
            validateStatus: s => s < 500,
        });

        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: '',
            parseTagValue: false,
        });

        const obj = parser.parse(response.data);
        const item = obj?.channel?.item?.word_info;

        if (!item) {
            return res.status(404).json({ error: 'No word info found' });
        }

        // pos_info가 배열이든 객체든 배열로 통일
        const posArray = Array.isArray(item.pos_info)
            ? item.pos_info
            : item.pos_info
                ? [item.pos_info]
                : [];


        // pos_info 내부 가공
        const processedPosInfo = posArray.map(p => {
            const comm = p.comm_pattern_info;
            // comm_pattern_info가 배열 또는 단일 객체일 수 있음
            const commArray = Array.isArray(comm) ? comm : comm ? [comm] : [];

            // 각 comm_pattern_info 안의 sense_info 정리
            const senses = commArray.flatMap(c => {
                const s = c.sense_info;
                if (!s) return [];
                const senseArray = Array.isArray(s) ? s : [s];
                return senseArray.map(si => ({
                    definition: si.definition || si.definition_original || '',
                    example_info: si.example_info
                        ? Array.isArray(si.example_info)
                            ? si.example_info
                            : [si.example_info]
                        : [],
                }));
            });

            return {
                pos: p.pos,
                senses,
            };
        });

        // 최종 데이터 구조
        const simplified = {
            word: item.word,
            pronunciation: item.pronunciation_info?.pronunciation || null,
            pos_info: processedPosInfo,
        };

        return res.status(200).json(simplified);


    } catch (error) {
        console.error('API Error : ', error);
        res.status(500).send('사전 API detail 호출 실패');
    }
});

module.exports = router;