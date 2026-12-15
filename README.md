# SMARTGYM

A women-only fitness website with a public site, a member area, a coach portal and an admin dashboard. It is built with React, Vite and Tailwind CSS and talks to the Smart Gym backend API.

## Requirements

- Node.js 20 or newer
- npm

## Getting started

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and adjust the values (see below).
3. Start the development server: `npm run dev`

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts the development server. |
| `npm run build` | Creates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally. |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API without a trailing slash. |
| `VITE_SITE_URL` | Public address of the website without a trailing slash; used for canonical links, the sitemap and social previews. |

## Project structure

| Folder | Content |
| --- | --- |
| `src/api` | All backend calls, one file per feature. |
| `src/components` | Reusable interface pieces, grouped by page or feature. |
| `src/pages` | One file per route; pages only compose components. |
| `src/routes` | Route definitions. |
| `src/hooks` | Custom hooks. |
| `src/schemas` | Form validation schemas. |
| `src/data` | Static text and content. |
| `src/config` | Site-wide settings such as brand and contact details. |
| `src/utils` | Small helpers. |
| `public` | Static files such as icons and videos. |
