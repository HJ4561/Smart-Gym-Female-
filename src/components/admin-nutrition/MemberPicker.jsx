// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import AdminSearchField from '../admin-shared/AdminSearchField';
import InitialsBadge from '../admin-shared/InitialsBadge';
import Spinner from '../ui/Spinner';
// Import texts.
import { adminNutritionText } from '../../data/admin/nutrition';

// Member search of the InBody tab: a search field and the matching members; a click chooses one.
// With fewer than two characters nothing is searched and nothing is listed.
export default function MemberPicker({ body }) {
  // Read the texts of the picker.
  const { picker } = adminNutritionText.inbody;
  const { searching, searchSettled, matches, matchesLoading, matchesError } = body;

  // Render the field and the result of the search.
  return (
    <PanelCard className="flex flex-col gap-3">
      <AdminSearchField value={body.query} onChange={body.setQuery} placeholder={picker.placeholder} label={picker.label} className="sm:max-w-sm" />
      {searching && matchesLoading && (
        <p className="flex items-center gap-2 text-[11px] text-muted">
          <Spinner className="size-4 text-gold" />
          {picker.loadingLabel}
        </p>
      )}
      {searching && !matchesLoading && matchesError && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {picker.errorMessage}
        </p>
      )}
      {searching && !matchesLoading && !matchesError && searchSettled && matches.length === 0 && <p className="text-[11px] text-muted">{picker.noMatch}</p>}
      {searching && !matchesLoading && matches.length > 0 && (
        <ul aria-label={picker.resultsLabel} className="flex flex-col gap-1.5">
          {matches.map((member) => (
            <li key={member.id}>
              <button type="button" onClick={() => body.selectMember(member)} className="flex w-full items-center gap-2.5 rounded-xl bg-alabaster/70 p-2.5 text-left text-[11px] transition-colors hover:bg-gold-soft">
                <InitialsBadge name={member.name} />
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold">{member.name}</span>
                  <span className="block break-all text-muted">{member.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
