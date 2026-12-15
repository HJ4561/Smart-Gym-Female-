// Import icons used by the 404 page.
import { MdSportsGymnastics, MdWorkspacePremium, MdSpa, MdMenuBook } from 'react-icons/md';
// Import route constants.
import { ROUTES } from '../constants/routes';

// Content of the 404 page.
export const notFoundContent = {
  // Small tag above the numerals.
  tag: 'Error 404 • Navigation Sanctuary',
  // Headline.
  title: 'Page not found.',
  // Highlighted phrase.
  highlight: 'not found.',
  // Supporting text.
  description: "Oops, wrong route. The page you're looking for doesn't exist or has been moved within our studio sanctuary.",
  // Popular destinations offered as quick links.
  destinations: [
    { label: 'Services', to: ROUTES.SERVICES, icon: MdSportsGymnastics },
    { label: 'Membership', to: ROUTES.MEMBERSHIP, icon: MdWorkspacePremium },
    { label: 'Facilities', to: ROUTES.FACILITIES, icon: MdSpa },
    { label: 'Insights', to: ROUTES.INSIGHTS, icon: MdMenuBook },
  ],
};
