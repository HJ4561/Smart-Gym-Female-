// Import the icons of the approvals page.
import { MdAddCircleOutline, MdEdit, MdDeleteOutline, MdCheckCircle, MdCancel, MdHourglassTop, MdUndo, MdPerson, MdNotes } from 'react-icons/md';

// Texts, icons and options of the approvals page of the admin console.
export const adminApprovalsText = {
  // Title, the highlighted word and the description of the page.
  header: {
    title: 'Approvals',
    highlight: 'Approvals',
    description: 'Videos, products, profile changes and member reviews stay hidden until you approve them. Live items keep their current version while a change waits here.',
  },
  // Tabs of the four states of a request; "status" is the value sent to the backend.
  tabs: {
    label: 'Request states',
    items: [
      { id: 'pending', label: 'Waiting', icon: MdHourglassTop },
      { id: 'approved', label: 'Approved', icon: MdCheckCircle },
      { id: 'rejected', label: 'Rejected', icon: MdCancel },
      { id: 'withdrawn', label: 'Withdrawn', icon: MdUndo },
    ],
  },
  // Search field and filters.
  search: { label: 'Search requests', placeholder: 'Search title or person…' },
  filters: {
    type: { label: 'Type', allLabel: 'All types' },
    kind: {
      label: 'Request',
      options: [
        { value: '', label: 'All requests' },
        { value: 'create', label: 'New' },
        { value: 'update', label: 'Change' },
        { value: 'delete', label: 'Remove' },
      ],
    },
  },
  // Look of the kind chip of a request: its icon and its pill tone.
  kinds: {
    create: { icon: MdAddCircleOutline, tone: 'success' },
    update: { icon: MdEdit, tone: 'warning' },
    delete: { icon: MdDeleteOutline, tone: 'danger' },
  },
  // Pill tone of every state of a request.
  statusTones: { pending: 'warning', approved: 'success', rejected: 'danger', withdrawn: 'muted' },
  // Texts of the cards of the list.
  row: {
    listLabel: 'Requests',
    openLabel: (summary) => `Review: ${summary}`,
    from: (name, role) => (role ? `From ${name} (${role})` : `From ${name}`),
    decided: (status, reviewer) => (reviewer ? `${status} by ${reviewer}` : status),
    moreChanges: (count) => `+${count} more ${count === 1 ? 'field' : 'fields'}`,
    noteLabel: 'Note',
    personIcon: MdPerson,
    noteIcon: MdNotes,
  },
  // Texts of the empty states and the pagination.
  emptyMessage: 'No requests match.',
  total: (count) => `${count} total`,
  pagination: { label: 'Approvals pages' },
  coursesWaiting: (count) => `${count} ${count === 1 ? 'course' : 'courses'} sent for review before the queue existed ${count === 1 ? 'is' : 'are'} still on the Trainers & Courses page.`,
  loadingLabel: 'Loading approvals',
  errorMessage: 'We could not load the approvals right now.',
  // Texts of the review drawer.
  drawer: {
    metaLine: (typeLabel, kindLabel, name, moment) => [typeLabel, kindLabel, name ? `From ${name}` : '', moment].filter(Boolean).join(' · '),
    decidedLine: (status, reviewer, moment) => [`${status}${reviewer ? ` by ${reviewer}` : ''}`, moment ? `on ${moment}` : ''].filter(Boolean).join(' ') + '.',
    noteLine: (note) => `Note: ${note}`,
    goneMessage: 'The item no longer exists, so this request can only be rejected.',
    table: { field: 'Field', live: 'Live now', proposed: 'Proposed', label: 'Proposed changes', editLabel: (field) => `Proposed ${field}` },
    noRows: 'This request has no fields to compare.',
    noteField: { id: 'approval-note', label: 'Note to the person (required to reject)', placeholder: 'Say why, so the person can fix it.' },
    noteRequired: 'Write a note to reject this request.',
    loadingLabel: 'Loading request',
    loadError: 'We could not load this request right now.',
    reject: 'Reject',
    approve: 'Approve',
    close: 'Close',
    working: 'Working…',
  },
  // Messages shown after a decision.
  messages: {
    approved: 'Request approved. The change is live.',
    rejected: 'Request rejected. The person received your note.',
  },
};
