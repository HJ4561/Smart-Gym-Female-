// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import AsyncState from "../ui/AsyncState";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import AdminSearchField from "../admin-shared/AdminSearchField";
import AdminTableHead from "../admin-shared/AdminTableHead";
import ConfirmStep from "../admin-shared/ConfirmStep";
import PromoRow from "./PromoRow";
import PromoForm from "./PromoForm";
// Import the class merging helper, the hook and the texts.
import { cn } from "../../utils/cn";
import { useShopPromos } from "../../hooks/useShopPromos";
import { adminShopPromosText } from "../../data/admin/shopPromos";

// Promo codes tab: loads its own list, then shows the toolbar, the notice, the form and the list with the delete question.
export default function PromosPanel({ leading, canWithdraw = false, approvalNotes }) {
  // Read the texts of the tab.
  const { toolbar, list, deleteStep, loadingLabel, errorMessage } =
    adminShopPromosText;
  const { addIcon: AddIcon } = toolbar;
  // Get the state and actions of the promo codes.
  const shop = useShopPromos({ canWithdraw });

  // Build the delete question of a code when it is open; a refusal offers to switch the code off instead.
  const confirmFor = (promo) =>
    shop.deleteId === promo.id ? (
      <ConfirmStep
        question={deleteStep.question(promo)}
        confirmLabel={deleteStep.confirm}
        busy={shop.deleteBusy}
        error={shop.deleteError}
        onConfirm={() => shop.confirmDelete(promo)}
        onCancel={shop.cancelDelete}
      >
        {shop.deleteError && promo.active && (
          <Button
            type="button"
            size="sm"
            variant="soft"
            disabled={shop.deleteBusy || shop.rowBusy}
            onClick={() => shop.switchOffInstead(promo)}
          >
            {deleteStep.switchOffInstead}
          </Button>
        )}
      </ConfirmStep>
    ) : null;
  // Props shared by both layouts of a row.
  const rowProps = (promo) => ({
    promo,
    busy: shop.rowBusy,
    onEdit: shop.openEdit,
    onSwitch: shop.switchActive,
    onWithdraw: shop.withdrawRequest,
    onDelete: shop.requestDelete,
    confirmSlot: confirmFor(promo),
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
        <AdminSearchField
          value={shop.query}
          onChange={shop.setQuery}
          placeholder={toolbar.search.placeholder}
          label={toolbar.search.label}
          className="ml-auto sm:max-w-xs"
        />
        <Button
          type="button"
          size="sm"
          onClick={shop.openAdd}
          icon={<AddIcon aria-hidden="true" className="size-4" />}
          className="uppercase tracking-wide"
        >
          {toolbar.addLabel}
        </Button>
      </div>
      <div
        role="tabpanel"
        id="promo-codes-panel"
        aria-labelledby="promo-codes-tab"
        className="flex flex-col gap-2.5 sm:gap-3"
      >
        <FormAlert status={shop.notice.status} message={shop.notice.message} />
        {shop.form && (
          <PromoForm
            approvalNotes={approvalNotes}
            key={`${shop.form.mode}-${shop.form.promo?.id ?? "new"}`}
            mode={shop.form.mode}
            promo={shop.form.promo}
            busy={shop.formBusy}
            error={shop.formError}
            fieldErrors={shop.formFieldErrors}
            onSubmit={shop.savePromo}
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
                    {shop.query.trim() ? list.noMatchMessage : list.emptyMessage}
                  </p>
                ) : (
                  <>
                    {/* Table layout for tablets and desktops. */}
                    <div className="hidden md:block">
                      <table className="w-full text-left">
                        <caption className="sr-only">{list.caption}</caption>
                        <AdminTableHead columns={list.columns} />
                        <tbody>
                          {shop.items.map((promo) => (
                            <PromoRow
                              key={promo.id}
                              variant="row"
                              {...rowProps(promo)}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Card layout for phones. */}
                    <ul className="flex flex-col gap-1.5 md:hidden">
                      {shop.items.map((promo) => (
                        <PromoRow
                          key={promo.id}
                          variant="card"
                          {...rowProps(promo)}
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
