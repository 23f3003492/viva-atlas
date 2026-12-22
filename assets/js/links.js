/* Online, addresses are short: /mad1 instead of /mad1/index.html. Opened as a file on a computer, the full links are needed. */
if (location.protocol !== 'file:') {
  const short = url => url.replace(/\/(index\.html)?$/, '') || '/';
  document.querySelectorAll('a[href$="index.html"]').forEach(link => { link.href = short(link.href); });
  const tidy = () => {
    const path = short(location.pathname);
    if (path !== location.pathname) try { history.replaceState(history.state, '', path + location.search + location.hash); } catch {}
  };
  tidy();
  window.addEventListener('popstate', tidy);
}
