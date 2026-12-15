// Import shared pieces.
import AdminSearchField from '../admin-shared/AdminSearchField';
import InitialsBadge from '../admin-shared/InitialsBadge';
import Spinner from '../ui/Spinner';
// Import the hook and the texts.
import { useMemberSearch } from '../../hooks/useMemberSearch';
import { adminNutritionText } from '../../data/admin/nutrition';

// Member field of the plan creation form: a search whose result is chosen with a click, then the chosen member with a button that goes back to the search.
// "member" is { id, name, email } or null and "onChange" receives the chosen member or null.
export default function PlanMemberField({ member, onChange, disabled, error }) {
  // Read the texts of the field.
  const { fields, memberSearch } = adminNutritionText.create;
  const search = useMemberSearch();

  // Render the chosen member, or the search with its matches.
  return (
    <div className="flex min-w-0 flex-col gap-1 sm:col-span-2 lg:col-span-3">
      <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark after:ml-0.5 after:text-red-600 after:content-['*']">{fields.member}</span>
      {member ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-alabaster/70 p-2 text-[11px]">
          <InitialsBadge name={member.name} />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-extrabold">{member.name}</span>
            <span className="block break-all text-muted">{member.email}</span>
          </span>
          <button type="button" disabled={disabled} onClick={() => onChange(null)} className="text-[11px] font-bold text-gold-dark underline-offset-2 hover:underline disabled:opacity-60">
            {memberSearch.change}
          </button>
        </div>
      ) : (
        <>
          <AdminSearchField value={search.query} onChange={search.setQuery} placeholder={memberSearch.placeholder} label={memberSearch.label} className="sm:max-w-sm" />
          {search.searching && search.loading && (
            <p className="flex items-center gap-2 text-[11px] text-muted">
              <Spinner className="size-4 text-gold" />
              {memberSearch.loading}
            </p>
          )}
          {search.searching && !search.loading && search.error && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {memberSearch.error}
            </p>
          )}
          {search.searching && !search.loading && !search.error && search.matches.length === 0 && <p className="text-[11px] text-muted">{memberSearch.noMatch}</p>}
          {search.searching && !search.loading && search.matches.length > 0 && (
            <ul aria-label={memberSearch.resultsLabel} className="flex flex-col gap-1.5">
              {search.matches.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => onChange(item)} className="flex w-full items-center gap-2.5 rounded-xl bg-alabaster/70 p-2 text-left text-[11px] transition-colors hover:bg-gold-soft">
                    <InitialsBadge name={item.name} />
                    <span className="min-w-0">
                      <span className="block text-xs font-extrabold">{item.name}</span>
                      <span className="block break-all text-muted">{item.email}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
