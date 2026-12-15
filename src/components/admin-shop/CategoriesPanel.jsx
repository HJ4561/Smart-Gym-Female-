// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import AsyncState from "../ui/AsyncState";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import AdminTableHead from "../admin-shared/AdminTableHead";
import ConfirmStep from "../admin-shared/ConfirmStep";
import CategoryRow from "./CategoryRow";
import CategoryForm from "./CategoryForm";
// Import the class merging helper and the texts.
import { cn } from "../../utils/cn";
import { adminShopCategoriesText } from "../../data/admin/shopCategories";

// Categories tab: the toolbar with the add button, the notice, the form and the list of categories with their questions.
export default function CategoriesPanel({ shop, leading, approvalNotes }) {
  // Read the texts of the tab.
  const { toolbar, list, hideStep, deleteStep, loadingLabel, errorMessage } =
    adminShopCategoriesText;
  const { addIcon: AddIcon } = toolbar;

  // Build the question that is open for a category: the hide question or the delete question.
  const confirmFor = (category) => {
    if (shop.hideId === category.id) {
      return (
        <ConfirmStep
          question={hideStep.question(category)}
          confirmLabel={hideStep.confirm}
          busy={shop.rowBusy}
          onConfirm={() => shop.switchActive(category)}
          onCancel={shop.cancelHide}
        />
      );
    }
    if (shop.deleteId === category.id) {
      return (
        <ConfirmStep
          question={deleteStep.question(category)}
          confirmLabel={deleteStep.confirm}
          busy={shop.deleteBusy}
          error={shop.deleteError}
          onConfirm={() => shop.confirmDelete(category)}
          onCancel={shop.cancelDelete}
        />
      );
    }
    return null;
  };
  // Props shared by both layouts of a row.
  const rowProps = (category) => ({
    category,
    busy: shop.rowBusy,
    onEdit: shop.openEdit,
    onToggle: shop.requestToggle,
    onWithdraw: shop.withdrawRequest,
    onDelete: shop.requestDelete,
    confirmSlot: confirmFor(category),
  });

  // Render the toolbar, the form and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {leading}
        {/* With the tabs in front, the tab name already serves as the title, so the heading stays for screen readers only. */}
        <h2 className={cn("text-sm font-bold", leading && "sr-only")}>
          {toolbar.title}
        </h2>
        <Button
          type="button"
          size="sm"
          onClick={shop.openAdd}
          icon={<AddIcon aria-hidden="true" className="size-4" />}
          className="ml-auto uppercase tracking-wide"
        >
          {toolbar.addLabel}
        </Button>
      </div>
      <div
        role="tabpanel"
        id="categories-panel"
        aria-labelledby="categories-tab"
        className="flex flex-col gap-2.5 sm:gap-3"
      >
        <FormAlert status={shop.notice.status} message={shop.notice.message} />
        {shop.form && (
          <CategoryForm
            approvalNotes={approvalNotes}
            key={`${shop.form.mode}-${shop.form.category?.id ?? "new"}`}
            mode={shop.form.mode}
            category={shop.form.category}
            busy={shop.formBusy}
            error={shop.formError}
            fieldErrors={shop.formFieldErrors}
            onSubmit={shop.saveCategory}
            onCancel={shop.closeForm}
          />
        )}
        <Reveal from="up" distance={30} duration={0.6}>
          <PanelCard className="flex flex-col gap-3">
            <AsyncState
              loading={shop.loading}
              error={shop.error}
              onRetry={shop.reload}
              loadingLabel={loadingLabel}
              errorMessage={errorMessage}
            >
              <div aria-live="polite">
                {shop.items.length === 0 ? (
                  <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">
                    {list.emptyMessage}
                  </p>
                ) : (
                  <>
                    {/* Table layout for tablets and desktops. */}
                    <div className="hidden md:block">
                      <table className="w-full text-left">
                        <caption className="sr-only">{list.caption}</caption>
                        <AdminTableHead columns={list.columns} />
                        <tbody>
                          {shop.items.map((category) => (
                            <CategoryRow
                              key={category.id}
                              variant="row"
                              {...rowProps(category)}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Card layout for phones. */}
                    <ul className="flex flex-col gap-1.5 md:hidden">
                      {shop.items.map((category) => (
                        <CategoryRow
                          key={category.id}
                          variant="card"
                          {...rowProps(category)}
                        />
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </AsyncState>
          </PanelCard>
        </Reveal>
      </div>
    </div>
  );
}
