// Import React helpers.
import { useEffect, useState } from 'react';

// Own the queue of QR labels that wait for printing: filling the queue opens the print dialog and the queue is emptied when printing is over.
export function useQrPrint() {
  // Machines whose labels are printed.
  const [queue, setQueue] = useState([]);

  // Open the print dialog once the labels are on the page, and clear the queue when the dialog closes.
  useEffect(() => {
    // Nothing to print while the queue is empty.
    if (queue.length === 0) return undefined;
    const handleAfterPrint = () => setQueue([]);
    window.addEventListener('afterprint', handleAfterPrint, { once: true });
    // Wait for the next frame so the labels are rendered before the dialog opens.
    const frame = requestAnimationFrame(() => window.print());
    // Remove the listener and the pending frame when the queue changes or the page closes.
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [queue]);

  return { queue, print: setQueue };
}
