export default {
  rules: {
    'no-console': { create() { return {}; } },
    'options-object': { create() { return {}; } },
    'no-deprecated-api': { create() { return {}; } }
  },
  processors: {
    html: {
      preprocess(text) { return [text]; },
      postprocess(messages) { return messages[0]; },
      supportsAutofix: true
    }
  }
};
