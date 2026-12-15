// Import the route of the address that machine QR codes carry.
import { MEMBER_ROUTES } from '../constants/routes';

// Build the full address that is encoded in the QR code of a machine; scanning it opens the machine guide with the tag already filled in.
// The address starts with the origin of the running website, so the code works on every deployment.
export function buildMachineQrLink(tag) {
  if (!tag) return '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${MEMBER_ROUTES.MACHINE_QR_LINK}?qr=${encodeURIComponent(tag)}`;
}
