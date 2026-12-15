// Keys of the front-desk modules exactly as the backend sends them; an admin ticks the modules a receptionist may use.
export const DESK_MODULES = {
  // Website signups waiting for approval.
  REGISTRATIONS: 'registrations',
  // Entrance: member lookup, check-in and check-out.
  GATE: 'gate',
  // Sign-up of a person who stands at the desk.
  WALK_IN: 'walk_in',
  // Directory of members, view only.
  MEMBERS: 'members',
  // Weekly class timetable, view only.
  CLASSES: 'classes',
  // Messages from the contact form of the website.
  INBOX: 'inbox',
};
