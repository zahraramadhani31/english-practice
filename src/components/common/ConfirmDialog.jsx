// Jendela konfirmasi memakai elemen <dialog> bawaan browser:
// tombol Escape, kunci fokus, dan latar gelap sudah diurus browser.
import { useEffect, useId, useRef } from 'react';

export default function ConfirmDialog({ title, body, cancelLabel, confirmLabel, onCancel, onConfirm }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-body`}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={`${id}-title`} className="section-title">{title}</h2>
      <p id={`${id}-body`} className="muted">{body}</p>
      <div className="actions">
        {/* Pilihan aman ditaruh pertama, jadi fokus awal tidak pernah di tombol hapus. */}
        <button type="button" className="button button--secondary" onClick={onCancel}>{cancelLabel}</button>
        <button type="button" className="button button--danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
