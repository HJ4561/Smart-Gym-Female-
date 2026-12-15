// Import React helpers and the QR code generator.
import { useMemo } from 'react';
import QRCode from 'qrcode';
import { t as tr } from '../../i18n/translate';

// Empty border around the code, measured in modules; scanners need this quiet zone to read the code.
const QUIET_ZONE = 2;

// Real QR code drawn as SVG from the given text; each dark module becomes one small square inside a single path.
export default function PassQr({ value, label, className }) {
  // Build the module matrix and the path only when the text changes.
  const { size, path } = useMemo(() => {
    // Create the code with a medium error correction level.
    const code = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const modules = code.modules;
    let d = '';
    for (let row = 0; row < modules.size; row += 1) {
      for (let column = 0; column < modules.size; column += 1) {
        // Add one square for every dark module.
        if (modules.get(row, column)) d += tr(`M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`);
      }
    }
    return { size: modules.size + QUIET_ZONE * 2, path: d };
  }, [value]);

  // Render the white background and the dark modules.
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges" className={className}>
      <rect width={size} height={size} className="fill-white" />
      <path d={path} className="fill-charcoal" />
    </svg>
  );
}
