// Import the icons that can illustrate a suggestion card.
import {
  MdAutoAwesome,
  MdBolt,
  MdCardMembership,
  MdEmojiEvents,
  MdEventAvailable,
  MdEventRepeat,
  MdFitnessCenter,
  MdLocalFireDepartment,
  MdNotificationsActive,
  MdPayments,
  MdPlayArrow,
  MdQrCodeScanner,
  MdRestaurant,
  MdSchedule,
  MdSchool,
  MdSelfImprovement,
  MdShoppingBag,
  MdTrendingUp,
  MdVideocam,
} from 'react-icons/md';

// Icon of a suggestion card, keyed by the icon name that the backend sends (the name of a Material icon).
export const directiveIcons = {
  play_arrow: MdPlayArrow,
  school: MdSchool,
  event_repeat: MdEventRepeat,
  event_available: MdEventAvailable,
  fitness_center: MdFitnessCenter,
  local_fire_department: MdLocalFireDepartment,
  emoji_events: MdEmojiEvents,
  restaurant: MdRestaurant,
  schedule: MdSchedule,
  bolt: MdBolt,
  trending_up: MdTrendingUp,
  self_improvement: MdSelfImprovement,
  videocam: MdVideocam,
  payments: MdPayments,
  notifications_active: MdNotificationsActive,
  qr_code_scanner: MdQrCodeScanner,
  card_membership: MdCardMembership,
  shopping_bag: MdShoppingBag,
};

// Icon shown for a name that is not in the list above.
export const fallbackDirectiveIcon = MdAutoAwesome;
