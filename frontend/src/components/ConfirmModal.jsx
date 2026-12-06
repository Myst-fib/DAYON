import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function ConfirmModal({
  open, title, children, confirmLabel = "Confirm", cancelLabel = "Cancel",
  tone = "primary", icon = "alert", busy = false, onConfirm, onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const latest = useRef({ onCancel, busy });
  useEffect(() => { latest.current = { onCancel, busy }; });

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape" && !latest.current.busy) {
        latest.current.onCancel();
        return;
      }
      if (e.key === "Tab") {
        const nodes = dialogRef.current?.querySelectorAll("button:not([disabled])");
        if (!nodes?.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const chipTone = tone === "primary" ? "teal" : tone;
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-desc" ref={dialogRef}>
        <span className={`icon-chip tone-${chipTone}`}><Icon name={icon} size={24} /></span>
        <h2 id="modal-title" className="modal-title">{title}</h2>
        <div id="modal-desc" className="modal-body">{children}</div>
        <div className="modal-actions">
          <button type="button" ref={cancelRef} className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}