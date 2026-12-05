import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import Icon from "./Icon";

const READER_ID = "qr-reader";

function describeError(err) {
  const text = String(err?.name ?? err?.message ?? err ?? "");
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    return "The camera needs a secure (https) connection. Type the ticket code below instead.";
  }
  if (/NotAllowed|Permission/i.test(text)) {
    return "Camera access was blocked. Allow the camera for this site in your browser settings, or type the ticket code below.";
  }
  if (/NotFound|Devices/i.test(text)) {
    return "No camera was found. Type the ticket code below instead.";
  }
  if (/NotReadable|TrackStart/i.test(text)) {
    return "The camera is being used by another app. Close it and try again, or type the ticket code below.";
  }
  return "The camera couldn't start. Type the ticket code below instead.";
}

export default function CameraScanner({ onScan }) {
  const scannerRef = useRef(null);
  const handlerRef = useRef(onScan);
  const [state, setState] = useState("idle"); // idle | starting | scanning
  const [error, setError] = useState(null);

  useEffect(() => { handlerRef.current = onScan; }, [onScan]);

  const stop = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (!scanner) return;
    try { if (scanner.isScanning) await scanner.stop(); } catch { /* already stopped */ }
    try { scanner.clear(); } catch { /* nothing to clear */ }
  }, []);

  // Turn the camera off when leaving the page
  useEffect(() => () => { stop(); }, [stop]);

  async function start() {
    if (state !== "idle") return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError(describeError());
      return;
    }
    setError(null);
    flushSync(() => setState("starting")); // the viewfinder must be visible before the camera starts
    try {
      const scanner = new Html5Qrcode(READER_ID, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          aspectRatio: 1,
          qrbox: (w, h) => {
            const side = Math.floor(Math.min(w, h) * 0.7);
            return { width: side, height: side };
          },
        },
        (text) => handlerRef.current?.(text),
        () => { /* no QR code in this frame */ }
      );
      setState("scanning");
    } catch (err) {
      await stop();
      setError(describeError(err));
      setState("idle");
    }
  }

  async function handleStop() {
    await stop();
    setState("idle");
  }

  return (
    <div className="scanner">
      <div className="scan-actions">
        {state === "idle" ? (
          <button type="button" className="btn btn-dark" onClick={start}>
            <Icon name="camera" size={20} />Scan with camera
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={handleStop} disabled={state === "starting"}>
            <Icon name="close" size={20} />Stop camera
          </button>
        )}
        {state === "starting" && <span className="muted">Starting camera...</span>}
      </div>

      {error && <p className="alert" role="alert" style={{ marginTop: "0.75rem" }}>{error}</p>}

      <div id={READER_ID} className="reader" hidden={state === "idle"} />
      {state === "scanning" && <p className="scan-hint">Point the camera at the QR code on the ticket.</p>}
    </div>
  );
}