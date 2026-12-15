// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import CompanyRow from "./CompanyRow";
import CompanyForm from "./CompanyForm";
// Import texts and helpers.
import { paymentsText } from "../../data/member/payments";

// Card with the companies the member saved for tax invoices; it renders nothing while company invoices are not available.
// The state and the actions come from useCompanies; the add and edit dialog opens above the page.
export default function CompaniesCard({ companies }) {
  // Read the texts and the icon of the card.
  const {
    eyebrow,
    icon: Icon,
    title,
    description,
    emptyMessage,
    listLabel,
    addLabel,
  } = paymentsText.companies;

  // Without company invoices the card does not exist at all.
  if (!companies.enabled) return null;
  // Whether the add and edit dialog is open; a failure of the form is shown inside the dialog instead of on the card.
  const dialogOpen = companies.dialog !== null;

  // Render the heading, the rows and the add button.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.15}>
      <PanelCard
        as="section"
        aria-label={title}
        className="flex flex-col gap-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-lg text-gold-dark"
            >
              <Icon />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                {eyebrow}
              </p>
              <h2 className="text-base font-bold leading-tight sm:text-lg">
                {title}
              </h2>
            </div>
          </div>
          <Button
            type="button"
            size="xs"
            onClick={companies.openAdd}
            disabled={companies.busy}
          >
            {addLabel}
          </Button>
        </div>
        <p className="text-[11px] leading-relaxed text-muted">{description}</p>

        {/* Result of the last action that was made outside the dialog, such as a removal. */}
        {!dialogOpen && (
          <FormAlert
            status={
              companies.error ? "error" : companies.notice ? "success" : "idle"
            }
            message={companies.error || companies.notice}
          />
        )}

        {companies.companies.length === 0 ? (
          <p className="rounded-xl bg-alabaster p-4 text-center text-[11px] text-muted">
            {emptyMessage}
          </p>
        ) : (
          <ul aria-label={listLabel} className="flex flex-col gap-1.5">
            {companies.companies.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                confirming={companies.confirmId === company.id}
                busy={companies.busy}
                onEdit={companies.openEdit}
                onAskRemove={companies.askRemove}
                onConfirmRemove={companies.remove}
                onKeep={companies.keepCompany}
              />
            ))}
          </ul>
        )}
      </PanelCard>
      {dialogOpen && (
        <CompanyForm
          key={companies.dialog.company?.id ?? "new"}
          company={companies.dialog.company}
          busy={companies.busy}
          error={companies.error}
          fieldErrors={companies.fieldErrors}
          onSubmit={(values) =>
            companies.save(values, companies.dialog.company?.id)
          }
          onClose={companies.closeDialog}
        />
      )}
    </Reveal>
  );
}
