// Import the icons used by the website inbox page.
import { MdMarkEmailUnread, MdSync, MdMarkEmailRead, MdArchive, MdUnarchive, MdToday, MdPrint, MdDeleteOutline, MdMailOutline, MdPhone, MdSchedule, MdSend, MdChat, MdDoneAll, MdArrowBack } from 'react-icons/md';

// Texts, icons and options of the website inbox page.
export const adminInboxText = {
  // Header of the page.
  header: {
    title: 'Website inbox',
    highlight: 'inbox',
    description: 'Messages sent from the contact form of the website.',
    refreshLabel: 'Refresh',
    refreshIcon: MdSync,
  },
  // Texts used while the messages are built.
  model: { unnamedVisitor: 'Unnamed visitor' },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the inbox...',
  errorMessage: 'We could not load the inbox right now.',
  // Four statistic tiles.
  stats: {
    label: 'Inbox statistics',
    unread: { label: 'Unread', icon: MdMarkEmailUnread, caption: 'Waiting for a reply' },
    read: { label: 'Read', icon: MdMarkEmailRead, caption: 'Opened messages' },
    archived: { label: 'Archived', icon: MdArchive, caption: 'Kept aside' },
    today: { label: 'Today', icon: MdToday, caption: 'Received today' },
  },
  // Tabs of the inbox; "status" is the status that a tab shows and "all" shows every message.
  tabs: [
    { id: 'new', label: 'New', status: 'new' },
    { id: 'read', label: 'Read', status: 'read' },
    { id: 'archived', label: 'Archived', status: 'archived' },
    { id: 'all', label: 'All', status: null },
  ],
  tabsLabel: 'Filter messages',
  // Search and sorting.
  search: { placeholder: 'Search by name, email, phone or keyword...', label: 'Search messages' },
  sort: {
    name: 'Sort',
    label: 'Sort messages',
    options: [
      { value: 'newest', label: 'Newest first' },
      { value: 'oldest', label: 'Oldest first' },
    ],
  },
  // Topic filter; the first option shows every topic.
  topic: { name: 'Topic', all: 'Any topic' },
  // Date range filter of the toolbar: messages that arrived from one day up to another day, both included.
  dateRange: {
    groupLabel: 'Received between',
    fromLabel: 'From',
    toLabel: 'To',
    orderError: 'The start date must not be after the end date.',
  },
  // List of messages.
  list: {
    title: 'Inbox',
    unreadSuffix: 'unread',
    markAllLabel: 'Mark all as read',
    markAllIcon: MdDoneAll,
    emptyMessage: 'No message matches this view.',
    unreadDotLabel: 'Unread',
    openLabel: 'Open the message of',
    fallbackTopic: 'Website inquiry',
  },
  // Detail of one message.
  detail: {
    backLabel: 'Back to the inbox',
    backIcon: MdArrowBack,
    statusLabels: { new: 'New', read: 'Read', archived: 'Archived' },
    emailIcon: MdMailOutline,
    phoneIcon: MdPhone,
    receivedIcon: MdSchedule,
    receivedPrefix: 'Received:',
    printLabel: 'Print this message',
    printIcon: MdPrint,
    deleteLabel: 'Delete this message',
    deleteIcon: MdDeleteOutline,
    confirmQuestion: 'This message is removed for good.',
    confirmYes: 'Delete',
    confirmNo: 'Keep',
    replyEmailLabel: 'Reply by email',
    replyEmailIcon: MdSend,
    replyWhatsappLabel: 'Reply on WhatsApp',
    replyWhatsappIcon: MdChat,
    whatsappMinDigits: 8,
    archiveLabel: 'Archive',
    archiveIcon: MdArchive,
    unarchiveLabel: 'Move back',
    unarchiveIcon: MdUnarchive,
    markNewLabel: 'Mark as new',
    markNewIcon: MdMarkEmailUnread,
    emptyTitle: 'Select a message',
    emptyText: 'Choose a message from the list to read it here.',
    replyPrefix: 'Re:',
  },
  // Messages shown after actions.
  messages: {
    allRead: (count) => `${count} ${count === 1 ? 'message' : 'messages'} marked as read.`,
    allReadStopped: (count, sentence) => `${count} marked as read. ${sentence}`,
    nothingToMark: 'There is no unread message.',
    archived: 'The message was moved to the archive.',
    unarchived: 'The message was moved back to the inbox.',
    markedNew: 'The message was marked as new.',
    deleted: (message) => `The message of ${message.name} was deleted.`,
    error: 'The action could not be completed. Please try again.',
  },
};
