(function () {
  window.OCR = {
    isAvailable: function () { return typeof Tesseract !== 'undefined'; },

    recognize: async function (file, onProgress) {
      if (!this.isAvailable()) throw new Error('Tesseract non caricato.');
      const result = await Tesseract.recognize(file, 'ita', {
        logger: function (m) {
          if (onProgress && m && typeof m.progress === 'number') {
            onProgress(Math.round(m.progress * 100));
          }
        }
      });
      return (result && result.data && result.data.text) ? result.data.text : '';
    }
  };
})();
