// Clock in / clock out — on every staff start page (admin, coach, front desk, shop, nutrition). Once the
// admin has set the gym's location, the browser's location is sent so the server can check they're at
// the gym. The owner sees everyone's hours on the owner dashboard.
import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from '../shared/ConfirmDialog';
import { clockInOut, currentPosition, getClockStatus } from '../../api/owner.api';
import { isAr } from '../../i18n/lang';
import { t as tr } from '../../i18n/translate';

const tl = (text, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => String(out).split(`{${k}}`).join(v), tr(text));
const hm = (m) => (m >= 60 ? tl('{0} h {1} min', { 0: Math.floor(m / 60), 1: m % 60 }) : tl('{0} min', { 0: m || 0 }));
const when = (iso) => new Date(iso).toLocaleString(isAr ? 'ar-SA-u-nu-latn' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });

export default function ClockCard() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ tone: '', text: '' });
  const [asking, setAsking] = useState(false);       // clock out asks first
  const load = useCallback(() => { getClockStatus().then(setS).catch((e) => setMsg({ tone: 'error', text: e?.message || '' })); }, []);
  useEffect(() => { load(); }, [load]);

  const press = async (sure = false) => {
    const action = s?.on_shift ? 'out' : 'in';
    if (action === 'out' && !sure) { setAsking(true); return; }
    setAsking(false);
    setBusy(true); setMsg({ tone: '', text: '' });
    try {
      const where = s?.location_required ? await currentPosition() : {};
      setS(await clockInOut(action, where));
      setMsg({ tone: 'ok', text: action === 'in' ? tr('Clocked in. Have a good shift!') : tr('Clocked out. See you next time.') });
    } catch (e) {
      setMsg({ tone: 'error', text: tr(e?.message || 'Something went wrong. Please try again.') });
    } finally { setBusy(false); }
  };

  if (!s) return null;   // not loaded (or the server can't say yet): stay out of the way
  return (
    <section aria-label={tr('Clock in / clock out')}
      className={`rounded-xl bg-white shadow-card border-l-[3px] p-3 flex flex-col sm:flex-row sm:items-center gap-3 ${s.on_shift ? 'border-emerald-500' : 'border-gold/60'}`}>
      <div className="flex-1 min-w-0">
        <p className="text-charcoal font-bold text-sm">{s.on_shift ? tr('On shift') : tr('Not clocked in')}
          {s.location_required && <span className="ms-2 text-[10px] uppercase tracking-wider text-gold-dark bg-cream rounded px-1.5 py-0.5">{tr('At the gym')}</span>}</p>
        <p className="text-xs text-muted">
          {s.on_shift ? tl('Since {0}', { 0: when(s.since) }) : s.shift_start ? tl('Your shift: {0}–{1}', { 0: s.shift_start, 1: s.shift_end || '—' }) : tr('Tap to start your shift.')}
          {' · '}{tr('Today')}: <b className="text-charcoal">{hm(s.today_minutes)}</b> · {tr('This month')}: <b className="text-charcoal">{hm(s.month_minutes)}</b>
        </p>
        {msg.text && <p className={`text-xs mt-1 ${msg.tone === 'error' ? 'text-red-700' : 'text-emerald-700'}`} role="status">{msg.text}</p>}
      </div>
      <ConfirmDialog open={asking} title={tr('Clock out')} question={tr('Clock out and end your shift?')}
        confirmLabel={tr('Clock out')} cancelLabel={tr('Go back')} busy={busy} onConfirm={() => press(true)} onCancel={() => setAsking(false)} />
      <button type="button" onClick={() => press()} disabled={busy}
        className={`h-9 px-4 rounded-lg text-xs font-bold disabled:opacity-60 ${s.on_shift ? 'bg-charcoal text-white' : 'bg-gold text-charcoal'}`}>
        {busy ? tr('Saving…') : s.on_shift ? tr('Clock out') : tr('Clock in')}
      </button>
    </section>
  );
}
