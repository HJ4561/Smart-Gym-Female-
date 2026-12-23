// Admin → Staff: where the gym is, so staff can only clock in and out there. "Use my location" while
// standing in the gym is the easy way to set it.
import { useEffect, useState } from 'react';
import { currentPosition, getClockLocation, setClockLocation } from '../../api/owner.api';
import { t as tr } from '../../i18n/translate';

const tl = (text, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => String(out).split(`{${k}}`).join(v), tr(text));
const btn = 'h-8 px-3.5 rounded-lg text-xs font-bold disabled:opacity-60';

export default function ClockLocation() {
  const [loc, setLoc] = useState(null);
  const [radius, setRadius] = useState('150');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ tone: '', text: '' });
  useEffect(() => {
    getClockLocation().then((l) => { setLoc(l); setRadius(String(l.radius_m || l.default_radius_m || 150)); })
      .catch((e) => setMsg({ tone: 'error', text: e?.message || '' }));
  }, []);
  const save = async (body) => {
    setBusy(true); setMsg({ tone: '', text: '' });
    try { setLoc(await setClockLocation(body)); setMsg({ tone: 'ok', text: tr('Saved') }); } catch (e) {
      setMsg({ tone: 'error', text: tr(e?.message || 'Something went wrong. Please try again.') });
    } finally { setBusy(false); }
  };
  const useHere = async () => {
    setBusy(true);
    try { const p = await currentPosition(); await save({ lat: p.lat, lng: p.lng, radius_m: Number(radius) || 150 }); } catch (e) {
      setMsg({ tone: 'error', text: tr(e?.message || 'Something went wrong. Please try again.') }); setBusy(false);
    }
  };
  if (!loc) return msg.text ? <p className="text-red-700 text-[13px]">{msg.text}</p> : null;
  return (
    <section aria-label={tr('Clock-in location')} className="rounded-xl bg-white shadow-card border-l-[3px] border-gold/60 p-3 flex flex-col gap-2">
      <h2 className="text-charcoal font-bold text-sm">{tr('Clock-in location')}</h2>
      <p className="text-xs text-muted">
        {loc.set ? tl('Staff can clock in and out only within {0} m of the gym.', { 0: loc.radius_m }) : tr('Not set: staff can clock in from anywhere. Stand in the gym and tap “Use my location”.')}
        {loc.set && <> · <a className="text-gold-dark underline" href={`https://maps.google.com/?q=${loc.lat},${loc.lng}`} target="_blank" rel="noreferrer">{tr('See it on the map')}</a></>}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">{tr('Allowed distance (metres)')}
          <input value={radius} onChange={(e) => setRadius(e.target.value.replace(/\D/g, ''))} inputMode="numeric"
            className="h-8 w-28 rounded-lg border border-gold-soft px-2.5 text-sm text-charcoal normal-case tracking-normal" />
        </label>
        <button type="button" disabled={busy} onClick={useHere} className={`${btn} bg-gold text-charcoal`}>{tr('Use my location')}</button>
        {loc.set && <button type="button" disabled={busy} onClick={() => save({ lat: loc.lat, lng: loc.lng, radius_m: Number(radius) || 150 })} className={`${btn} bg-white border border-gold-soft text-charcoal`}>{tr('Save distance')}</button>}
        {loc.set && <button type="button" disabled={busy} onClick={() => window.confirm(tr('Remove the gym location?')) && save({ clear: true })} className={`${btn} bg-white border border-red-200 text-red-700`}>{tr('Remove')}</button>}
      </div>
      {msg.text && <p className={`text-xs ${msg.tone === 'error' ? 'text-red-700' : 'text-emerald-700'}`} role="status">{msg.text}</p>}
    </section>
  );
}
