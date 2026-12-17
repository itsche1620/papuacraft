import { Link, useLocation } from 'react-router-dom';

export default function ThankYou() {
  const { state } = useLocation();

  return (
    <div className="thankyou-screen p-4">
      <h2 className="fw-bold mb-3">
        TERIMA KASIH TELAH
        <br />
        BERBELANJA DI
        <br />
        PAPUACRAFT
      </h2>
      {state?.metode && (
        <p className="mb-4 small opacity-75">
          Transaksi menggunakan <strong>{state.metode}</strong> berhasil dicatat.
        </p>
      )}
      <div className="d-flex gap-3">
        <Link to="/" className="btn btn-outline-light px-4">
          Kembali ke Beranda
        </Link>
        <Link to="/orders" className="btn btn-light px-4 text-dark fw-semibold">
          Lihat Riwayat Pesanan
        </Link>
      </div>
    </div>
  );
}