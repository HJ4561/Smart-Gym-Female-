// Import the QR code generator.
import QRCode from 'qrcode';

// Create a PNG image of the QR code of a link and hand it to the browser as a download with the given file name.
export async function downloadMachineQrImage({ link, fileName, width }) {
  // The image has a white border around the code, because scanners need that quiet zone.
  const imageUrl = await QRCode.toDataURL(link, { width, margin: 2, errorCorrectionLevel: 'M' });
  const anchor = document.createElement('a');
  anchor.href = imageUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
