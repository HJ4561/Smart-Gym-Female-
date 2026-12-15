// Texts of the front desk pages that reuse the lists of the admin area in view-only form.
export const deskPagesText = {
  // Header of the classes page; the timetable can be read and printed but not changed.
  classes: {
    title: 'Classes',
    highlight: 'Classes',
    description: 'Weekly timetable and the roster of every class. View only.',
  },
  // Header of the members page; the directory can be searched and opened but not changed.
  members: {
    title: 'Members',
    description: 'Search members by name, email, phone or Iqama. View only.',
  },
  // Header of the website messages page.
  inbox: {
    title: 'Website messages',
    highlight: 'messages',
    description: 'Messages sent from the contact form of the website.',
  },
  // Header of the account page.
  account: {
    title: 'Profile & Security',
    highlight: 'Security',
    description: 'Your details at the front desk and the two-step verification of your account.',
    loadingLabel: 'Loading your details...',
    errorMessage: 'We could not load your details right now.',
  },
};

// Labels of the "You" card of the account page.
export const deskAccountText = {
  title: 'You',
  labels: { name: 'Name', email: 'Email', phone: 'Phone', role: 'Role', modules: 'Your modules' },
  roleValue: 'Front desk',
  noValue: 'Not set',
  noModules: 'No front-desk module is ticked for your account yet. Ask an admin to tick the ones you need.',
  // Readable name of every front-desk module key.
  moduleLabels: {
    registrations: 'Website signups',
    gate: 'Entrance',
    walk_in: 'Add a walk-in',
    members: 'Members (view only)',
    classes: 'Classes (view only)',
    inbox: 'Website messages',
  },
  note: 'Your name and contact details are managed by an admin.',
};
