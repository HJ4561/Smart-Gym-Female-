// Turn the modules of the signed-in user into a list of keys; the backend sends either keys or objects with a "key".
export function buildStaffModules(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item : item?.key))
    .filter((key) => typeof key === 'string' && key !== '');
}
