/* Counts visits with Vercel Web Analytics: anonymous and without cookies. It does nothing offline or on a local preview. */
(() => {
  'use strict';
  const online = location.protocol === 'https:';
  let last = '';
  // The address stays the same inside a project, so an opened chapter is reported as a page of its own, such as /mad1/sqlalchemy.
  window.countView = name => {
    const path = `${location.pathname.replace(/\/(index\.html)?$/, '')}/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    if (!online || path === last) return;
    last = path;
    window.va('pageview', { path });
  };
  if (!online) return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  // Only the page is sent, never what stands after ? or # in the address.
  window.va('beforeSend', event => ({ ...event, url: event.url.split(/[?#]/)[0] }));
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.defer = true;
  document.head.append(script);
})();
