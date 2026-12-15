// Import shared pieces.
import Select from '../ui/Select';
// Import the texts.
import { paymentsText } from '../../data/member/payments';

// Choice of the invoice type in the checkout panel: a personal invoice, or a company tax invoice for one of the saved companies.
// It renders nothing when the member has no active company. company is the identifier of the chosen company, or null for a personal invoice.
export default function InvoiceToSelect({ companies, company, disabled = false, onChange }) {
  // Read the texts of the choice.
  const { invoiceToLabel, personalOption } = paymentsText.checkout;
  // Only active companies can receive an invoice.
  if (!Array.isArray(companies) || companies.length === 0) return null;
  const options = [{ value: '', label: personalOption }, ...companies.map((item) => ({ value: String(item.id), label: item.name }))];

  // Render the labelled select; an empty value is the personal invoice.
  return (
    <Select
      id="invoice-to"
      label={invoiceToLabel}
      options={options}
      value={company === null || company === undefined ? '' : String(company)}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
    />
  );
}
