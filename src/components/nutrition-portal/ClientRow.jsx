// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import InitialsBadge from '../admin-shared/InitialsBadge';
import ClientStatusPill from './ClientStatusPill';
// Import the texts, the address builder and the shared table styles.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';
import { buildNutritionClientPath } from '../../constants/routes';
import { tableRowClass } from '../../constants/tableStyles';

// Daily target of a client: calories and protein; a dash stands for a target that is not known.
function Target({ client, emptyValue }) {
  if (client.calories === null) return <span className="text-muted">{emptyValue}</span>;
  return (
    <span className="whitespace-nowrap">
      <span className="font-bold">{client.calories}</span> kcal{client.protein === null ? '' : ` · ${client.protein} g`}
    </span>
  );
}

// Name and email of a client; the name opens the page of the client.
function Identity({ client }) {
  return (
    <div className="flex items-center gap-2.5">
      <InitialsBadge name={client.name} />
      <div className="min-w-0">
        <Link to={buildNutritionClientPath(client.id)} className="text-[10.5px] font-bold hover:underline focus-visible:outline-gold">
          {client.name || nutritionClientsText.detail.noName}
        </Link>
        <p className="break-all text-muted">{client.email}</p>
      </div>
    </div>
  );
}

// One client, rendered as a table row on tablets and desktops and as a card on phones.
export default function ClientRow({ client, variant }) {
  // Read the texts of the row.
  const { emptyValue } = nutritionClientsText;
  const meals = client.mealsLogged === null ? emptyValue : client.mealsLogged;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start justify-between gap-2">
          <Identity client={client} />
          <ClientStatusPill status={client.status} />
        </div>
        <p className="flex flex-wrap items-center justify-between gap-2 text-muted">
          <span>{client.goalLabel || emptyValue}</span>
          <Target client={client} emptyValue={emptyValue} />
        </p>
        <p className="text-muted">{`${nutritionClientsText.columns[3].label}: `}<span className="font-semibold text-charcoal">{meals}</span></p>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="py-1.5 pl-3 pr-2">
        <Identity client={client} />
      </td>
      <td className="px-2 py-1.5">{client.goalLabel || emptyValue}</td>
      <td className="px-2 py-1.5">
        <Target client={client} emptyValue={emptyValue} />
      </td>
      <td className="px-2 py-1.5">{meals}</td>
      <td className="py-1.5 pl-2 pr-3">
        <ClientStatusPill status={client.status} />
      </td>
    </tr>
  );
}
