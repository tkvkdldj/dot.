//이미지 url 변환
const BASE_URL = ""

function normalizeProfile(profileUri) {
  if (!profileUri) return null;

  return `${BASE_URL}/${profileUri}`;
}

module.exports = { normalizeProfile };