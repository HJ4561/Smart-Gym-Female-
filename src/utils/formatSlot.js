// Split a 24-hour start time such as "16:00" into the clock text and its "AM" or "PM" period for the timetable rows.
export function formatSlot(time) {
  const [hours] = time.split(':').map(Number);
  return { clock: time, period: hours < 12 ? 'AM' : 'PM' };
}
