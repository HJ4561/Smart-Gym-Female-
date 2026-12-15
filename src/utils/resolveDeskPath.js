// Import the table of front desk pages and the resolver factory.
import { DESK_ROUTES } from '../constants/routes';
import { createPortalPathResolver } from './createPortalPathResolver';

// Turn an address sent by the backend into an address of the front desk, or return null when it does not open a known desk page.
export const resolveDeskPath = createPortalPathResolver({ root: DESK_ROUTES.ROOT, routes: DESK_ROUTES });
