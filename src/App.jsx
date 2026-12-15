// Import the router provider.
import { BrowserRouter } from 'react-router-dom';
// Import the application routes.
import AppRoutes from './routes/AppRoutes';
// Import the stack that shows the toast notifications of every action.
import Toaster from './components/ui/Toaster';

// Root component: provides routing to the whole application.
export default function App() {
  // Wrap the routes with the browser router.
  return (
    <BrowserRouter>
      <AppRoutes />
      {/* One toast stack for the whole application. */}
      <Toaster />
    </BrowserRouter>
  );
}
