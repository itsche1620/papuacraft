import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api.get('/orders/my').then((res) => setOrders(res.data));
  }, []);

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-4">Riwayat Pesanan</h4>
        <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Penerima</th>
                <th>Total</th>
                <th>Status</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.nama_penerima}</td>
                  <td>Rp {Number(o.total_harga).toLocaleString('id-ID')}</td>
                  <td><span className="badge bg-secondary text-capitalize">{o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleDateString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}