// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ClientRow from './ClientRow';
// Import the texts.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';

// Table of the clients on tablets and desktops and cards on phones, inside the loading and error states.
export default function ClientsTable({ list }) {
  // Read the texts of the table.
  const { caption, columns, empty, loadingLabel, errorMessage } = nutritionClientsText;

  // Render the list.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={list.loading} error={list.error} onRetry={list.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
          <div aria-live="polite">
            {list.clients.length === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{empty}</p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{caption}</caption>
                    <AdminTableHead columns={columns} />
                    <tbody>
                      {list.clients.map((client) => (
                        <ClientRow key={client.id} client={client} variant="row" />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {list.clients.map((client) => (
                    <ClientRow key={client.id} client={client} variant="card" />
                  ))}
                </ul>
              </>
            )}
          </div>
        </AsyncState>
      </PanelCard>
    </Reveal>
  );
}
