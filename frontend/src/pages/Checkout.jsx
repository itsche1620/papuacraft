import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { getProductImageUrl } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const items = state?.directProduct
    ? [
        {
          product_id: state.directProduct.id,
          nama_produk: state.directProduct.nama_produk,
          harga: state.directProduct.harga,
          gambar: state.directProduct.gambar,
          jumlah: 1,
        },
      ]
    : state?.cartItems || [];

  const total = items.reduce((sum, i) => sum + Number(i.harga) * i.jumlah, 0);
  const totalJumlah = items.reduce((sum, i) => sum + Number(i.jumlah), 0);

  const [form, setForm] = useState({
    nama_penerima: user.nama || '',
    no_telepon: user.no_telepon || '',
    alamat: user.alamat || '',
    metode_pembayaran: 'Transfer',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/orders', {
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, jumlah: i.jumlah })),
        fromCart: Boolean(state?.fromCart),
      });
      navigate('/thank-you', { state: { metode: form.metode_pembayaran, total } });
    } catch (err) {
      setError(err.response?.data?.message || 'Transaksi gagal diproses.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <div className="catalog-wrapper">
          <h4 className="fw-bold mb-4">Checkout</h4>

          {items.length === 0 ? (
            <div className="bg-white p-4 rounded-3 text-center shadow-sm">
              Tidak ada produk yang dipilih untuk checkout.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-4 rounded-3 shadow-sm">
              {error && <div className="alert alert-danger">{error}</div>}

              <div className="row g-4 align-items-start">
                {/* Kiri: Info Produk */}
                <div className="col-md-5">
                  {items.map((item) => (
                    <div key={item.product_id} className="mb-3">
                      <div className="border rounded-3 p-3 text-center mb-3 bg-light">
                        <img
                          src={getProductImageUrl(item.gambar)}
                          alt={item.nama_produk}
                          className="img-fluid"
                          style={{ maxHeight: '190px', objectFit: 'contain' }}
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/200x180?text=Produk+Papua';
                          }}
                        />
                      </div>
                      <div className="small">
                        <div className="fw-semibold">{item.nama_produk}</div>
                        <div className="text-muted">Jumlah beli : {item.jumlah}</div>
                        <div className="fw-bold mt-1">
                          Total harga : Rp {(Number(item.harga) * item.jumlah).toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}
                  {items.length > 1 && (
                    <div className="border-top pt-2 small">
                      <div>Total item : {totalJumlah}</div>
                      <div className="fw-bold fs-6 mt-1">
                        Total pembayaran : Rp {total.toLocaleString('id-ID')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Kanan: Form Penerima & Metode Pembayaran */}
                <div className="col-md-7">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nama</label>
                    <input
                      className="form-control"
                      placeholder="Nama penerima"
                      required
                      value={form.nama_penerima}
                      onChange={(e) => setForm({ ...form, nama_penerima: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">No.HP</label>
                    <input
                      className="form-control"
                      placeholder="08xxxxxxxxxx"
                      required
                      value={form.no_telepon}
                      onChange={(e) => setForm({ ...form, no_telepon: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Alamat</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Alamat lengkap pengiriman"
                      required
                      value={form.alamat}
                      onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold" style={{ color: '#4E2A14' }}>
                      Metode Pembayaran
                    </label>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payTransfer"
                        value="Transfer"
                        checked={form.metode_pembayaran === 'Transfer'}
                        onChange={(e) => setForm({ ...form, metode_pembayaran: e.target.value })}
                      />
                      <label className="form-check-label" htmlFor="payTransfer">
                        Transfer
                      </label>
                    </div>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payQris"
                        value="Qris"
                        checked={form.metode_pembayaran === 'Qris'}
                        onChange={(e) => setForm({ ...form, metode_pembayaran: e.target.value })}
                      />
                      <label className="form-check-label" htmlFor="payQris">
                        Qris
                      </label>
                    </div>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payCod"
                        value="COD"
                        checked={form.metode_pembayaran === 'COD'}
                        onChange={(e) => setForm({ ...form, metode_pembayaran: e.target.value })}
                      />
                      <label className="form-check-label" htmlFor="payCod">
                        COD
                      </label>
                    </div>
                  </div>

                  {/* Detail Instruksi Pembayaran */}
                  {form.metode_pembayaran === 'Transfer' && (
                    <div className="alert alert-light border small mb-4">
                      <strong>Transfer Bank:</strong> BRI 0021-01-009876-53-1 a.n. PapuaCraft (Total: Rp {total.toLocaleString('id-ID')})
                    </div>
                  )}

                  {form.metode_pembayaran === 'Qris' && (
                    <div className="alert alert-light border small mb-4">
                      <strong>QRIS PapuaCraft:</strong> NMID ID1026300192837 — Scan kode QRIS merchant PapuaCraft dan selesaikan pembayaran Rp {total.toLocaleString('id-ID')}.
                    </div>
                  )}

                  {form.metode_pembayaran === 'COD' && (
                    <div className="alert alert-light border small mb-4">
                      <strong>Bayar di Tempat (COD):</strong> Pembayaran tunai sebesar Rp {total.toLocaleString('id-ID')} dilakukan saat pesanan tiba.
                    </div>
                  )}

                  <div className="d-flex justify-content-end">
                    <button type="submit" disabled={loading} className="btn btn-brown px-4 py-2">
                      {loading ? 'Memproses...' : 'Beli'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}