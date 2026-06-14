//맞춤법 검사
const hanspell = require('hanspell');

function spellCheckPNU(text, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    let got = null;
    const onResult = (r) => { got = r; };
    const onEnd = () => resolve(got);
    const onError = (e) => reject(e);

    try {
      hanspell.spellCheckByPNU(text, timeoutMs, onResult, onEnd, onError);
    } catch (err) {
      reject(err);
    }
  });
}

function spellCheckDAUM(text, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    let got = null;
    const onResult = (r) => { got = r; };
    const onEnd = () => resolve(got);
    const onError = (e) => reject(e);

    try {
      hanspell.spellCheckByDAUM(text, timeoutMs, onResult, onEnd, onError);
    } catch (err) {
      reject(err);
    }
  });
}


async function checkSpelling(text) {
  try {
    const pnu = await spellCheckPNU(text, 6000);
    if (pnu) return { source: 'pnu', data: pnu };
  } catch (e) {
    // 실패해도 아래 DAUM으로 폴백
  }

  try {
    const daum = await spellCheckDAUM(text, 6000);
    if (daum) return { source: 'daum', data: daum };
  } catch (e) {
    // 둘 다 실패하면 null 반환
  }

  return null;
}

module.exports = {
  checkSpelling,
};
