(() => {
  const originalParse = JSON.parse;
  JSON.parse = function (text, reviver) {
    if (typeof text === "string") {
      text = text.replace(/[\x00-\x1f]/g, " ");
    }
    return originalParse.call(this, text, reviver);
  };
})();
