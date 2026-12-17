import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const items = state?.directProduct
    ? [{ product_id: state.directProduct.id, nama_produk: state.directProduct.nama_produk, harga: state.directProduct.harga, gambar: state.directProduct.gambar, jumlah: 1 }]
    : state?.cartItems || [];

  const total = items.reduce((sum, i) => sum + Number(i.harga) * i.jumlah, 0);

  const [form, setForm] = useState({
    nama_penerima: user.nama || '',
    no_telepon: user.no_telepon || '',
    alamat: user.alamat || '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/orders', {
      ...form,
      items: items.map((i) => ({ product_id: i.product_id, jumlah: i.jumlah })),
      fromCart: Boolean(state?.fromCart),
    });
    navigate('/thank-you');
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-4">Checkout</h4>
        <div className="row g-4">
          <div className="col-md-5">
            <div className="bg-white p-4 rounded-3 shadow-sm">
              <h6 className="fw-bold mb-3">Ringkasan Produk</h6>
              {items.map((item) => (
                <div key={item.product_id} className="d-flex align-items-center gap-3 mb-3">
                  <img src={`${BASE_URL}/uploads/${item.gambar}`} alt={item.nama_produk} style={{ width: '60px', height: '60px', objectFit: 'contain' }} />
                  <div>
                    <div className="fw-semibold">{item.nama_produk}</div>
                    <div className="small text-muted">{item.jumlah} x Rp {Number(item.harga).toLocaleString('id-ID')}</div>
                  </div>
                </div>
              ))}
              <hr />
              <div className="fw-bold fs-5">Total: Rp {total.toLocaleString('id-ID')}</div>
            </div>
          </div>
          <div className="col-md-7">
            <form onSubmit={handleSubmit} className="bg-white p-4 rounded-3 shadow-sm">
              <div className="mb-3">
                <label className="form-label">Nama Penerima</label>
                <input className="form-control" required value={form.nama_penerima} onChange={(e) => setForm({ ...form, nama_penerima: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Nomor Telepon</label>
                <input className="form-control" required value={form.no_telepon} onChange={(e) => setForm({ ...form, no_telepon: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Alamat Pengiriman</label>
                <textarea className="form-control" rows="3" required value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-brown w-100 py-2">Buat Pesanan</button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}