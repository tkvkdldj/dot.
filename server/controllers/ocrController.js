//OCR api 연결
const axios = require("axios");

exports.runOCR = async (req, res) => {
  try {
    const { base64 } = req.body;

    if (!base64) {
      return res.status(400).json({ ok: false, message: "base64 없음" });
    }

    const response = await axios.post(
      ``, //api 주소
      {
        requests: [
          {
            image: { content: base64 },
            features: [{ type: "TEXT_DETECTION" }],
          },
        ],
      },
      {
        params: {
          key: process.env.GOOGLE_VISION_API_KEY,
        },
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 20000,
      }
    );

    const text =
      response.data.responses?.[0]?.fullTextAnnotation?.text || "";

    res.json({ ok: true, text });
  } catch (err) {
    console.error("OCR server error:", err?.response?.data || err.message);
    res.status(500).json({ ok: false, message: "OCR 실패" });
  }
};