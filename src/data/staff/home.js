// Import the icons of the staff home page.
import { MdBadge, MdMeetingRoom, MdLogout } from 'react-icons/md';

// Texts, icons and options of the landing page of the staff area.
export const staffHomeText = {
  // Greeting above the name of the person.
  greeting: 'Welcome',
  // Name, short description and icon of every staff role.
  roles: {
    receptionist: { label: 'Front desk', description: 'Signups, entrance and walk-ins at the reception.', icon: MdMeetingRoom },
  },
  // Label used for a role that has no entry above.
  fallbackRole: { label: 'Staff', description: 'Your work area of the gym.', icon: MdBadge },
  // Sign out button.
  signOut: { label: 'Sign out', icon: MdLogout },
};
