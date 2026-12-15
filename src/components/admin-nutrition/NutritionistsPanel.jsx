// Import shared pieces.
import Reveal from "../ui/Reveal";
import AsyncState from "../ui/AsyncState";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import FilterToolbar from "../ui/FilterToolbar";
import AdminTableHead from "../admin-shared/AdminTableHead";
import ListPagination from "../admin-shared/ListPagination";
import NutritionistForm from "./NutritionistForm";
import NutritionistRow from "./NutritionistRow";
// Import texts.
import { adminNutritionText } from "../../data/admin/nutrition";

// Content of the nutritionists tab: the toolbar with the search and the add button, the notice, the form and the list.
// The list comes from the hook of the page, so the tab shows what was already loaded.
// The content given as "leading", such as the tabs of the page, shares the row of the toolbar; the panel of the tab starts below that row.
export default function NutritionistsPanel({ directory, leading }) {
  // Read the texts of the tab.
  const { search, add, table, loadingLabel, errorMessage } =
    adminNutritionText.nutritionists;
  const { icon: AddIcon } = add;
  const { visible, total, page, pageCount, setPage, rowBusy } = directory;

  // Props shared by both layouts of a row.
  const rowProps = {
    busy: rowBusy,
    onEdit: directory.openEdit,
    onToggleVerified: directory.toggleVerified,
    onToggleAccepting: directory.toggleAccepting,
  };

  // Render the toolbar, the notice, the form and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <FilterToolbar
        leading={leading}
        search={{
          value: directory.query,
          onChange: directory.setQuery,
          placeholder: search.placeholder,
          label: search.label,
        }}
        actions={
          <Button
            type="button"
            size="sm"
            onClick={directory.openAdd}
            icon={<AddIcon aria-hidden="true" className="size-4" />}
            className="uppercase tracking-wide"
          >
            {add.label}
          </Button>
        }
      />
      <div
        role="tabpanel"
        id="nutritionists-panel"
        aria-labelledby="nutritionists-tab"
        className="flex flex-col gap-2.5 sm:gap-3"
      >
        <FormAlert
          status={directory.notice.status}
          message={directory.notice.message}
        />
        {directory.form && (
          <NutritionistForm
            key={`${directory.form.mode}-${directory.form.item?.id ?? "new"}`}
            mode={directory.form.mode}
            item={directory.form.item}
            busy={directory.formBusy}
            error={directory.formError}
            fieldErrors={directory.formFieldErrors}
            onSubmit={directory.saveNutritionist}
            onCancel={directory.closeForm}
            onDelete={directory.deleteNutritionist}
            onDeleteReset={directory.resetDelete}
            deleteBusy={directory.deleteBusy}
            deleteError={directory.deleteError}
          />
        )}
        <Reveal from="up" distance={30} duration={0.6}>
          <PanelCard className="flex flex-col gap-3">
            <AsyncState
              loading={directory.listLoading}
              error={directory.listError}
              onRetry={directory.reloadList}
              loadingLabel={loadingLabel}
              errorMessage={errorMessage}
            >
              <div aria-live="polite">
                {total === 0 ? (
                  <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">
                    {table.emptyMessage}
                  </p>
                ) : (
                  <>
                    {/* Table layout for tablets and desktops. */}
                    <div className="hidden md:block">
                      <table className="w-full text-left">
                        <caption className="sr-only">{table.caption}</caption>
                        <AdminTableHead columns={table.columns} />
                        <tbody>
                          {visible.map((item) => (
                            <NutritionistRow
                              key={item.id}
                              item={item}
                              variant="row"
                              {...rowProps}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Card layout for phones. */}
                    <ul className="flex flex-col gap-1.5 md:hidden">
                      {visible.map((item) => (
                        <NutritionistRow
                          key={item.id}
                          item={item}
                          variant="card"
                          {...rowProps}
                        />
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <ListPagination
                variant="compact"
                label={table.paginationLabel}
                page={page}
                pageCount={pageCount}
                onPageChange={setPage}
                summary={
                  <>
                    {table.summaryShowing}{" "}
                    <span className="font-bold text-charcoal">
                      {visible.length}
                    </span>{" "}
                    {table.summaryOf}{" "}
                    <span className="font-bold text-charcoal">{total}</span>{" "}
                    {table.summarySuffix}
                  </>
                }
              />
            </AsyncState>
          </PanelCard>
        </Reveal>
      </div>
    </div>
  );
}
