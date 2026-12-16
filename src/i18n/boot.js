// Runs before the app: sets the page language and direction and, in Arabic, turns every text module under
// src/data into Arabic in place, so pages and components read Arabic without changing them one by one.
import { isAr, lang } from './lang';
import { localize } from './translate';
import { prepareSlots } from './siteContent';

document.documentElement.lang = lang;
document.documentElement.dir = isAr ? 'rtl' : 'ltr';

// The editable website slots are found on the English texts, before anything changes them.
prepareSlots();

if (isAr) {
  // The text modules, and the site settings that hold the address, opening hours and footer texts.
  const modules = import.meta.glob(['../data/**/*.js', '../config/siteConfig.js'], { eager: true });
  for (const mod of Object.values(modules)) {
    for (const value of Object.values(mod)) localize(value);
  }
}
