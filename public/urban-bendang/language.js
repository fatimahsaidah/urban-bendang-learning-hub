(() => {
  const language = document.cookie.split('; ').includes('ubi_language=en') ? 'en' : 'ms';
  window.bendangLanguage = language;
  window.bendangText = (ms, en) => language === 'en' ? en : ms;
  window.setBendangLanguage = (next) => {
    if (next !== 'ms' && next !== 'en') return;
    document.cookie = 'ubi_language=' + next + '; Path=/; Max-Age=31536000; SameSite=Lax' +
      (location.protocol === 'https:' ? '; Secure' : '');
  };
  document.documentElement.lang = language;
})();
