import { t as tr } from '../i18n/translate';
// Remember pending and finished loads so the same file is never added to the page twice.
const loads = new Map();

// Add a tag to the document head and resolve when the browser has finished loading it.
function load(key, createTag) {
  // Reuse the earlier promise when the file was requested before.
  if (loads.has(key)) return loads.get(key);
  const promise = new Promise((resolve, reject) => {
    const tag = createTag();
    tag.addEventListener('load', () => resolve());
    tag.addEventListener('error', () => {
      // Forget the failed load so a later attempt can try again.
      loads.delete(key);
      tag.remove();
      reject(new Error(tr(`Could not load ${key}`)));
    });
    document.head.appendChild(tag);
  });
  loads.set(key, promise);
  return promise;
}

// Load a JavaScript file once.
export function loadScript(src) {
  return load(src, () => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    return script;
  });
}

// Load a stylesheet once.
export function loadStylesheet(href) {
  return load(href, () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    return link;
  });
}
