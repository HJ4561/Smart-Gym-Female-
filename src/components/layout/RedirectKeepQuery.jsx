// Import router primitives.
import { Navigate, useLocation } from 'react-router-dom';

// Forward the visitor to another path and keep the query string of the current address, so values such as a scanned machine tag are not lost.
export default function RedirectKeepQuery({ to }) {
  // Read the current address to copy its query.
  const location = useLocation();

  // Replace the history entry so the back button does not return to the forwarding address.
  return <Navigate replace to={{ pathname: to, search: location.search }} />;
}
