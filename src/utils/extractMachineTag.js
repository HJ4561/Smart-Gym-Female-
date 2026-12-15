// Shape of a machine tag as printed on the machines, for example "SG-MCH-0B1022"; the match is not case sensitive.
const MACHINE_TAG_PATTERN = /SG-MCH-[A-Z0-9]{4,12}/i;

// Read the machine tag out of the text of a scanned QR code.
// The code may hold the bare tag or a link that contains it, so the tag is searched inside the text.
// The answer is the tag in capitals, or an empty text when the code holds no machine tag.
export function extractMachineTag(text) {
  if (typeof text !== "string") return "";
  const match = MACHINE_TAG_PATTERN.exec(text.trim());
  return match ? match[0].toUpperCase() : "";
}
