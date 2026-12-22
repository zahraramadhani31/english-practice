// Wadahnya selalu ada di halaman, supaya pembaca layar membacakan pesan begitu muncul.
export default function Toast({ message }) {
  return <div role="status">{message && <p className="toast">{message}</p>}</div>;
}
