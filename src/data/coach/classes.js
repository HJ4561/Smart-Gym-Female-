// Import the icons of the class rows, dates and posts.
import { MdChatBubbleOutline, MdDeleteOutline, MdExpandMore, MdPlayCircleOutline, MdSend } from 'react-icons/md';

// Texts, icons and options of the classes page of the coach.
export const coachClassesText = {
  // Header of the page.
  header: {
    title: 'My Classes',
    highlight: 'Classes',
    description: 'The group classes you teach. Send the class a message or a video for one date or for every week. The gym sets times, rooms and prices.',
  },
  // Tabs of the scope and the search field.
  tabs: { label: 'Class dates', labels: { upcoming: 'Upcoming', past: 'Past' } },
  search: { label: 'Search classes', placeholder: 'Search classes...' },
  // Category filter of the toolbar; its first option stands for "all" and sends no filter.
  filters: { category: { label: 'Category', allLabel: 'All categories' } },
  // Messages of the loading, empty and error states.
  loadingLabel: 'Loading your classes...',
  emptyMessages: { upcoming: 'You do not teach any classes yet.', past: 'No past classes yet.' },
  noMatchMessage: 'No classes match your search or filters.',
  errorMessage: 'We could not load your classes.',
  // Texts of a class row.
  row: {
    listLabel: 'Classes',
    expandIcon: MdExpandMore,
    time: (day, start, end) => [day, [start, end].filter(Boolean).join('–')].filter(Boolean).join(' · '),
    booked: (booked, capacity) => `${booked}/${capacity ?? '–'} booked`,
    paidLabel: 'Paid',
    pausedLabel: 'Paused',
    price: (price) => `${price} / session`,
    nextDate: (day) => `Next: ${day}`,
    lastDate: (day) => `Last: ${day}`,
    noDate: { upcoming: 'No upcoming dates', past: 'No past dates' },
  },
  // Texts of the open part of a row: the send button, the dates and the posts.
  panel: {
    sendLabel: 'Message or video for the class',
    sendIcon: MdSend,
    everyWeekTitle: 'Sent for every week',
    datesTitles: { upcoming: 'Next dates', past: 'Past dates' },
    sendForDate: 'Send for this date',
    sendForDateLabel: (day) => `Send for ${day}`,
    noPosts: 'Nothing sent yet.',
    dropIns: (count) => `${count} drop-in${count === 1 ? '' : 's'}`,
  },
  // Texts of one post of a class.
  post: {
    kindIcons: { message: MdChatBubbleOutline, video: MdPlayCircleOutline },
    kindLabels: { message: 'Message', video: 'Video' },
    statusLabels: { approved: 'Live', pending: 'Waiting for approval', rejected: 'Not approved' },
    statusTones: { approved: 'success', pending: 'warning', rejected: 'danger' },
    watchLabel: 'Watch video',
    removeLabel: 'Remove',
    removeIcon: MdDeleteOutline,
    removeAriaLabel: (title) => `Remove ${title}`,
    removeQuestion: 'Remove this post? Members will no longer see it.',
    removeConfirm: 'Yes, remove',
  },
  // Texts of the roster of a class.
  roster: {
    booked: 'Booked',
    waitlist: 'Waitlist',
    empty: 'No members yet.',
    position: (index) => `#${index + 1}`,
  },
  // Texts of the side panel that sends a message or a video.
  composer: {
    title: 'Message or video for the class',
    description: (className, day) => `${className} · ${day || 'Every week'}`,
    tabsLabel: 'What to send',
    kindLabels: { message: 'Message', video: 'Video' },
    fields: {
      title: 'Title',
      message: 'Message',
      videoUrl: 'Video link',
      thumbnail: 'Thumbnail (optional)',
      note: 'Note (optional)',
    },
    hints: { thumbnail: 'JPEG, PNG or WebP, up to 5 MB.', video: 'A video is checked by the gym before members can see it.' },
    sendMessage: 'Send to the class',
    sendVideo: 'Send for approval',
    sending: 'Sending...',
    cancel: 'Cancel',
    messages: {
      titleRequired: 'Enter a title.',
      bodyRequired: 'Write the message.',
      videoUrlRequired: 'Paste the link of the video.',
      videoUrlInvalid: 'Enter a link that starts with http:// or https://.',
    },
  },
  // Notices after a request; the sentence of the backend is shown when it sends one.
  notices: {
    messageSent: 'Message sent to the class.',
    videoSent: 'Video sent for approval.',
    removed: 'Post removed.',
  },
};
