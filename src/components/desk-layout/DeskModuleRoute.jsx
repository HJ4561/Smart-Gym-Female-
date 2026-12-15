// Import router primitives.
import { Navigate, Outlet } from 'react-router-dom';
// Import shared pieces, the hook and the route constants.
import Spinner from '../ui/Spinner';
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { DESK_ROUTES } from '../../constants/routes';

// Guard of one front-desk module: the pages below it open only when the admin ticked the module for this receptionist, otherwise the visitor returns to the home page of the front desk.
export default function DeskModuleRoute({ module }) {
  // Read the modules of the receptionist.
  const { loading, has, modules } = useDeskAccess();

  // Wait for the modules while none are known yet, so a ticked module is never refused because the answer is still on its way.
  if (loading && modules.length === 0) {
    return (
      <div className="grid min-h-[40vh] place-items-center text-gold">
        <Spinner className="size-7" />
      </div>
    );
  }
  // A module that is not ticked sends the visitor back to the home page.
  if (!has(module)) return <Navigate to={DESK_ROUTES.HOME} replace />;

  // Render the pages of the module.
  return <Outlet />;
}
