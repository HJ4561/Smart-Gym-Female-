// Import shared pieces.
import AsyncState from '../ui/AsyncState';
// Import the API call, the texts and the shared hook.
import { getAdminStaffModules } from '../../api/adminStaff.api';
import { adminStaffText } from '../../data/admin/staff';
import { useRefreshableResource } from '../../hooks/useRefreshableResource';

// Group of checkboxes with the front desk modules a receptionist may use; the list of modules comes from the backend.
// "selected" holds the keys that are ticked and "onChange" receives the new list of keys.
export default function StaffModulesField({ selected, onChange, disabled, error }) {
  // Read the texts of the group.
  const { modules: text } = adminStaffText.form;
  // Load the modules once while the group is on screen.
  const modules = useRefreshableResource(getAdminStaffModules);

  // Tick or untick one module.
  const toggle = (key) => (event) => onChange(event.target.checked ? [...selected, key] : selected.filter((item) => item !== key));

  // Render the group; the loading and error states use the shared state box.
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-1.5 rounded-xl border border-charcoal/10 p-2.5 sm:col-span-2 lg:col-span-3">
      <legend className="px-1 text-[10px] font-bold uppercase tracking-wide text-muted">{text.legend}</legend>
      <p className="text-[10.5px] text-muted">{text.hint}</p>
      <AsyncState loading={modules.loading} error={modules.error} onRetry={modules.reload} loadingLabel={text.loading} errorMessage={text.error}>
        {modules.data?.length ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {modules.data.map((item) => (
              <label key={item.key} className="flex items-center gap-2 text-[11px] font-semibold">
                <input type="checkbox" checked={selected.includes(item.key)} onChange={toggle(item.key)} className="size-4 accent-gold" />
                {item.label}
              </label>
            ))}
          </div>
        ) : (
          <p className="text-[10.5px] text-muted">{text.empty}</p>
        )}
      </AsyncState>
      {error && (
        <p role="alert" className="text-[10.5px] font-semibold text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
