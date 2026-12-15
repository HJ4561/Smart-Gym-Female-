// Import React helpers.
import { useCallback, useEffect, useRef, useState } from "react";

// Pause between two scan attempts in milliseconds; it keeps the processor calm while the camera is open.
const SCAN_INTERVAL_MS = 150;
// Widest frame handed to the fallback decoder; smaller frames decode faster and still read a QR code held at arm's length.
const DECODE_MAX_WIDTH = 640;

// Create the native QR detector of the browser, or return null when the browser has none for QR codes.
async function createNativeDetector() {
  if (typeof window === "undefined" || !("BarcodeDetector" in window))
    return null;
  try {
    const formats = await window.BarcodeDetector.getSupportedFormats();
    return formats.includes("qr_code")
      ? new window.BarcodeDetector({ formats: ["qr_code"] })
      : null;
  } catch {
    return null;
  }
}

// Read the QR code from the current video frame with the fallback decoder; the answer is the text of the code or an empty text.
async function decodeWithFallback(video, canvas) {
  // The decoder is loaded only when the browser has no native detector, so it stays out of the main bundle.
  const { default: jsQR } = await import("jsqr");
  const scale = Math.min(1, DECODE_MAX_WIDTH / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return (
    jsQR(image.data, image.width, image.height, {
      inversionAttempts: "dontInvert",
    })?.data ?? ""
  );
}

// Open the back camera and scan QR codes from it.
// onDetect receives the text of every code that is read; it returns true to accept the code, which switches the camera off, or false to keep scanning.
// status is idle, starting, scanning or error; errorKey names the failure (unsupported, denied or failed) so the component can show its own text.
export function useQrScanner({ onDetect }) {
  // Reference to the video element that shows the live preview.
  const videoRef = useRef(null);
  // Running camera stream, the timer of the next scan attempt and the canvas used by the fallback decoder.
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const canvasRef = useRef(null);
  // Counter that changes whenever the camera is started or stopped, so a late answer of an older start is ignored.
  const sessionRef = useRef(0);
  // Latest detection callback, so the scan loop does not restart when the page re-renders.
  const onDetectRef = useRef(onDetect);
  const [status, setStatus] = useState("idle");
  const [errorKey, setErrorKey] = useState("");

  // Keep the callback reference current.
  useEffect(() => {
    onDetectRef.current = onDetect;
  }, [onDetect]);

  // Switch the camera and the scan loop off.
  const stop = useCallback(() => {
    sessionRef.current += 1;
    clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus("idle");
  }, []);

  // Ask for the camera, show the preview and start the scan loop.
  const start = useCallback(async () => {
    setErrorKey("");
    // The camera API only exists in secure contexts of modern browsers.
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorKey("unsupported");
      setStatus("error");
      return;
    }
    const session = ++sessionRef.current;
    setStatus("starting");
    try {
      // The back camera is preferred; a device with a single camera uses that one.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      // The member may have closed the camera or left the page while the permission prompt was open.
      if (session !== sessionRef.current || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      if (session !== sessionRef.current) return;
      setStatus("scanning");

      const detector = await createNativeDetector();
      if (!canvasRef.current)
        canvasRef.current = document.createElement("canvas");

      // Scan one frame, then schedule the next attempt unless the camera was switched off.
      const scan = async () => {
        if (session !== sessionRef.current) return;
        const video = videoRef.current;
        if (video && video.readyState >= 2 && video.videoWidth) {
          try {
            const text = detector
              ? ((await detector.detect(video))[0]?.rawValue ?? "")
              : await decodeWithFallback(video, canvasRef.current);
            if (
              text &&
              session === sessionRef.current &&
              onDetectRef.current(text) === true
            ) {
              stop();
              return;
            }
          } catch {
            // A single frame that cannot be read is skipped; the next frame is tried.
          }
        }
        if (session === sessionRef.current)
          timerRef.current = setTimeout(scan, SCAN_INTERVAL_MS);
      };
      scan();
    } catch (error) {
      if (session !== sessionRef.current) return;
      // Distinguish a blocked permission from any other camera problem.
      setErrorKey(
        error?.name === "NotAllowedError" || error?.name === "SecurityError"
          ? "denied"
          : "failed",
      );
      setStatus("error");
    }
  }, [stop]);

  // Make sure the camera is released when the member leaves the page.
  useEffect(() => stop, [stop]);

  return { videoRef, status, errorKey, start, stop };
}
