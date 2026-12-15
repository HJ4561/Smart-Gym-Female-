// Button that switches the whole site between English and Arabic (the page reloads in the other language).
import { MdTranslate } from 'react-icons/md';
import { isAr, setLang } from '../../i18n/lang';
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

export default function LangSwitch({ className }) {
  return (
    <button
      type="button"
      onClick={() => setLang(isAr ? 'en' : 'ar')}
      lang={isAr ? 'en' : 'ar'}
      aria-label={isAr ? tr('Switch to English') : 'التبديل إلى العربية'}
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-bold text-charcoal shadow-card transition-colors hover:bg-gold-soft',
        className,
      )}
    >
      <MdTranslate aria-hidden="true" className="size-4 text-gold-dark" />
      {isAr ? 'English' : 'العربية'}
    </button>
  );
}
