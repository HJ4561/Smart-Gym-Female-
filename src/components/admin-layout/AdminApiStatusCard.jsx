// Import texts and the class merging helper.
import { adminLayoutText } from '../../data/admin/layout';
import { cn } from '../../utils/cn';

// Small card at the bottom of the sidebar that shows whether the backend is reachable and how fast it answers.
export default function AdminApiStatusCard({ api, collapsed = false }) {
  // Show a quiet placeholder while the status is loading or unavailable.
  const online = api?.status === 'online';

  // Name of the state, used by the dot of the collapsed sidebar.
  const stateLabel = `${adminLayoutText.apiLabel} ${online ? adminLayoutText.apiOnline : adminLayoutText.apiOffline}`;

  // Render the status row and the response time row; a collapsed sidebar on large screens shows only the status dot.
  return (
    <>
    {collapsed && (
      <div role="img" aria-label={stateLabel} title={stateLabel} className="mx-auto hidden size-9 place-items-center rounded-full bg-white/10 lg:grid">
        <span aria-hidden="true" className={cn('size-2 rounded-full', online ? 'bg-emerald-400' : 'bg-white/30')} />
      </div>
    )}
    <div className={cn('flex flex-col gap-2 rounded-2xl bg-white/10 p-3', collapsed && 'lg:hidden')}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-white/65">{adminLayoutText.apiLabel}</span>
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-white/90">
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', online ? 'bg-emerald-400' : 'bg-white/30')} />
          {online ? adminLayoutText.apiOnline : adminLayoutText.apiOffline}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-white/65">
        <span className="font-bold">{adminLayoutText.responseTimeLabel}</span>
        <span className="font-bold text-white/90">{typeof api?.responseMs === 'number' ? `${api.responseMs} ms` : '–'}</span>
      </div>
    </div>
    </>
  );
}
