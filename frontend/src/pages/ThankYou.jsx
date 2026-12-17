import { Link } from 'react-router-dom';

export default function ThankYou() {
  return (
    <div className="thankyou-screen p-4">
      <h2 className="fw-bold mb-4">TERIMA KASIH TELAH<br />BERBELANJA DI<br />PAPUACRAFT</h2>
      <Link to="/" className="btn btn-outline-light px-4">Kembali ke Beranda</Link>
    </div>
  );
}