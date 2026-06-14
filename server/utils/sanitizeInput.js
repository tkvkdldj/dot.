const sanitizeHtml = require('sanitize-html');

const sanitizeInput = (input) => {
  if (typeof input === "string") {
    return sanitizeHtml(input, {
      allowedTags: [],
      allowedAttributes: {},
    });
  }

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeInput(item));
  }

  if (typeof input === "object" && input !== null) {
    const cleanObj = {};
    for (const key in input) {
      cleanObj[key] = sanitizeInput(input[key]);
    }
    return cleanObj;
  }

  return input;
};

module.exports = sanitizeInput;