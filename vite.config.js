// Import the Vite config helper so the configuration is fully typed and validated.
import { defineConfig } from 'vite';
// Import the official React plugin to enable JSX transforms and fast refresh.
import react from '@vitejs/plugin-react';
// Import the Tailwind CSS v4 plugin which replaces the old PostCSS setup.
import tailwindcss from '@tailwindcss/vite';

// Export the Vite configuration used by both the dev server and the production build.
export default defineConfig({
  // Register the React and Tailwind plugins so both work out of the box.
  plugins: [react(), tailwindcss()],
});
