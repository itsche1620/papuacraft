import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const loadOrders = () => api.get('/admin/orders').then((res) => setOrders(res.data));
  useEffect(() => { loadOrders(); }, []);

  const changeStatus = async (id, status) => {
    await api.put(`/admin/orders/${id}/status`, { status });
    loadOrders();
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-3">Kelola Pesanan</h4>
        <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
          <table className="table align-middle mb-0">
            <thead><tr><th>ID</th><th>Penerima</th><th>Telepon</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.nama_penerima}</td>
                  <td>{o.no_telepon}</td>
                  <td>Rp {Number(o.total_harga).toLocaleString('id-ID')}</td>
                  <td>
                    <select className="form-select form-select-sm" value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
                      <option value="diproses">Diproses</option>
                      <option value="dikirim">Dikirim</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}