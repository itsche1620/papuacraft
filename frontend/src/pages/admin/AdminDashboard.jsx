import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ jumlah_produk: 0, jumlah_pesanan: 0, jumlah_pelanggan: 0, total_penjualan: 0 });
  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setStats(res.data));
  }, []);

  const cards = [
    { label: 'Jumlah Produk', value: stats.jumlah_produk },
    { label: 'Jumlah Pesanan', value: stats.jumlah_pesanan },
    { label: 'Jumlah Pelanggan', value: stats.jumlah_pelanggan },
    { label: 'Total Penjualan', value: `Rp ${Number(stats.total_penjualan).toLocaleString('id-ID')}` },
  ];

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-4">Dashboard Admin</h4>
        <div className="row g-4">
          {cards.map((c) => (
            <div className="col-md-3" key={c.label}>
              <div className="bg-white p-4 rounded-3 shadow-sm text-center">
                <div className="text-muted small mb-1">{c.label}</div>
                <div className="fw-bold fs-4" style={{ color: '#4E2A14' }}>{c.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}