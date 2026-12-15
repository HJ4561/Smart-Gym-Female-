// A class is full only when the booked count is known and has reached the capacity.
// A class whose booked count or capacity is missing is never reported as full.
export function isFull(item) {
  return typeof item.booked === 'number' && typeof item.capacity === 'number' && item.booked >= item.capacity;
}
