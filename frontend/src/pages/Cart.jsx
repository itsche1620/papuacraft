import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const navigate = useNavigate();

  const loadCart = async () => {
    const res = await api.get('/cart');
    setCart(res.data);
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (itemId, jumlah) => {
    await api.put(`/cart/${itemId}`, { jumlah });
    loadCart();
  };

  const removeItem = async (itemId) => {
    await api.delete(`/cart/${itemId}`);
    loadCart();
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-4">Keranjang Belanja</h4>
        {cart.items.length === 0 ? (
          <div className="bg-white p-4 rounded-3 text-center">Keranjang masih kosong.</div>
        ) : (
          <div className="bg-white p-4 rounded-3 shadow-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="d-flex align-items-center justify-content-between border-bottom py-3 gap-3">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={`${BASE_URL}/uploads/${item.gambar}`}
                    alt={item.nama_produk}
                    style={{ width: '70px', height: '70px', objectFit: 'contain' }}
                  />
                  <div>
                    <div className="fw-semibold">{item.nama_produk}</div>
                    <div className="text-muted small">Rp {Number(item.harga).toLocaleString('id-ID')}</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button className="btn btn-sm btn-outline-dark" onClick={() => updateQty(item.id, item.jumlah - 1)}>-</button>
                  <span className="px-2 fw-bold">{item.jumlah}</span>
                  <button className="btn btn-sm btn-outline-dark" onClick={() => updateQty(item.id, item.jumlah + 1)}>+</button>
                  <button className="btn btn-sm btn-danger ms-2" onClick={() => removeItem(item.id)}>
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            ))}
            <div className="d-flex justify-content-between align-items-center mt-4">
              <h5 className="fw-bold mb-0">Total: Rp {Number(cart.total).toLocaleString('id-ID')}</h5>
              <button
                className="btn btn-brown px-4"
                onClick={() => navigate('/checkout', { state: { cartItems: cart.items, fromCart: true } })}
              >
                Checkout Sekarang
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}