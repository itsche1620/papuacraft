import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getProductImageUrl } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadCart = async () => {
    const res = await api.get('/cart');
    const items = res.data.items || [];
    setCart({ ...res.data, items });
    setSelectedIds((prev) => {
      if (prev.length === 0) return items.map((i) => i.id);
      const validIds = new Set(items.map((i) => i.id));
      const kept = prev.filter((id) => validIds.has(id));
      return kept.length > 0 ? kept : items.map((i) => i.id);
    });
  };

  useEffect(() => {
    loadCart();
  }, []);

  const toggleSelectItem = (itemId) => {
    setError('');
    setSelectedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const allSelected = cart.items.length > 0 && selectedIds.length === cart.items.length;

  const toggleSelectAll = () => {
    setError('');
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cart.items.map((i) => i.id));
    }
  };

  const updateQty = async (itemId, jumlah) => {
    await api.put(`/cart/${itemId}`, { jumlah });
    loadCart();
  };

  const removeItem = async (itemId) => {
    await api.delete(`/cart/${itemId}`);
    setSelectedIds((prev) => prev.filter((id) => id !== itemId));
    loadCart();
  };

  const selectedItems = cart.items.filter((item) => selectedIds.includes(item.id));
  const selectedTotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.harga) * Number(item.jumlah),
    0
  );

  const handleCheckoutSelected = () => {
    if (selectedItems.length === 0) {
      setError('Pilih minimal satu produk terlebih dahulu sebelum checkout.');
      return;
    }
    navigate('/checkout', {
      state: {
        cartItems: selectedItems,
        fromCart: true,
      },
    });
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <div className="catalog-wrapper">
          <h4 className="fw-bold mb-4">Keranjang Belanja</h4>

          {cart.items.length === 0 ? (
            <div className="bg-white p-4 rounded-3 text-center shadow-sm">
              Keranjang masih kosong.
            </div>
          ) : (
            <div className="bg-white p-4 rounded-3 shadow-sm">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-2">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="selectAllCart"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                  />
                  <label className="form-check-label fw-semibold small" htmlFor="selectAllCart">
                    Pilih Semua Barang ({selectedItems.length} dari {cart.items.length} dipilih)
                  </label>
                </div>
              </div>

              {cart.items.map((item) => {
                const isChecked = selectedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="d-flex align-items-center justify-content-between border-bottom py-3 gap-3 flex-wrap"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <input
                        className="form-check-input mt-0"
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelectItem(item.id)}
                        aria-label={`Pilih ${item.nama_produk}`}
                      />
                      <img
                        src={getProductImageUrl(item.gambar)}
                        alt={item.nama_produk}
                        style={{ width: '70px', height: '70px', objectFit: 'contain' }}
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://via.placeholder.com/100x100?text=Produk+Papua';
                        }}
                      />
                      <div>
                        <div className="fw-semibold">{item.nama_produk}</div>
                        <div className="text-muted small">
                          Rp {Number(item.harga).toLocaleString('id-ID')}
                        </div>
                        <div className="small fw-semibold" style={{ color: '#4E2A14' }}>
                          Subtotal: Rp {(Number(item.harga) * item.jumlah).toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => updateQty(item.id, item.jumlah - 1)}
                      >
                        -
                      </button>
                      <span className="px-2 fw-bold">{item.jumlah}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => updateQty(item.id, item.jumlah + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger ms-2"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Hapus ${item.nama_produk}`}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-3">
                <div>
                  <div className="small text-muted">
                    Barang dipilih: {selectedItems.length} jenis produk
                  </div>
                  <h5 className="fw-bold mb-0">
                    Total Dipilih: Rp {Number(selectedTotal).toLocaleString('id-ID')}
                  </h5>
                </div>

                <button
                  type="button"
                  className="btn btn-brown px-4"
                  onClick={handleCheckoutSelected}
                >
                  Checkout Barang Terpilih ({selectedItems.length})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}