// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Card that lists everything that needs the attention of the administrator, one line each, or says that everything works.
export default function ZatcaAttentionCard({ items }) {
  // Read the texts of the card.
  const { title, empty } = adminZatcaText.overview.attention;

  // Render the heading and the lines.
  return (
    <PanelCard as="section" aria-labelledby="zatca-attention-title" className="flex flex-col gap-2">
      <h2 id="zatca-attention-title" className="text-base font-bold leading-tight sm:text-lg">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="text-xs text-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              {item}
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
