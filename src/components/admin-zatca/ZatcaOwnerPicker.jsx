// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import AdminSearchField from '../admin-shared/AdminSearchField';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Member search of the company form: a search box that lists up to eight members, and a chip once one member is chosen.
// "search" is the result of useZatcaOwnerSearch, "owner" is the chosen member ({ id, name, email }) or null.
export default function ZatcaOwnerPicker({ owner, search, error, disabled, onChoose, onChange }) {
  // Read the texts of the picker.
  const { form, picker } = adminZatcaText.companies;

  // Render the label, the chip or the search, and the message.
  return (
    <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark after:ml-0.5 after:text-red-600 after:content-['*']">{form.fields.owner}</p>
      {owner ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-alabaster/70 p-2 text-[11px]">
          <InitialsBadge name={owner.name} />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-extrabold">{owner.name}</span>
            <span className="block break-all text-muted">{owner.email}</span>
          </span>
          <Button type="button" variant="soft" size="xs" disabled={disabled} onClick={onChange}>
            {picker.changeLabel}
          </Button>
        </div>
      ) : (
        <>
          <AdminSearchField value={search.query} onChange={search.setQuery} placeholder={picker.placeholder} label={picker.label} />
          {search.searching && search.loading && (
            <p className="flex items-center gap-2 text-[11px] text-muted">
              <Spinner className="size-4 text-gold" />
              {picker.loadingLabel}
            </p>
          )}
          {search.searching && !search.loading && search.error && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {picker.errorMessage}
            </p>
          )}
          {search.settled && search.matches.length === 0 && <p className="text-[11px] text-muted">{picker.noMatch}</p>}
          {search.searching && !search.loading && search.matches.length > 0 && (
            <ul aria-label={picker.resultsLabel} className="flex flex-col gap-1.5">
              {search.matches.map((member) => (
                <li key={member.id}>
                  <button type="button" onClick={() => onChoose(member)} className="flex w-full items-center gap-2.5 rounded-xl bg-alabaster/70 p-2 text-left text-[11px] transition-colors hover:bg-gold-soft">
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
