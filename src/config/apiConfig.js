// Default backend address, used when VITE_API_URL is not defined in the environment.
const DEFAULT_API_URL = 'https://gym-backend-xi-seven.vercel.app/api';

// Central configuration of the backend API; every request builds its address from this object.
export const apiConfig = {
  // Base URL of the API without a trailing slash; set VITE_API_URL to point the site at another backend.
  baseUrl: (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, ''),
};
