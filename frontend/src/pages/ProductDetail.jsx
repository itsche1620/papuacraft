import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getProductImageUrl } from '../api/axios';
import Navbar from '../components/Navbar';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [jumlah, setJumlah] = useState(1);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setJumlah(1);
    setFeedback('');
    api.get(`/products/${id}`).then((res) => {
      setProduct(res.data);
    });
  }, [id]);

  const maxStok = Math.max(1, Number(product?.stok || 1));

  const handleDecrease = () => {
    setJumlah((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setJumlah((prev) => (product?.stok ? Math.min(Number(product.stok), prev + 1) : prev + 1));
  };

  const addToCart = async () => {
    await api.post('/cart', { product_id: product.id, jumlah });
    setFeedback(`${jumlah} produk ditambahkan ke keranjang!`);
  };

  const checkoutNow = () => {
    navigate('/checkout', {
      state: {
        cartItems: [
          {
            product_id: product.id,
            nama_produk: product.nama_produk,
            harga: product.harga,
            gambar: product.gambar,
            jumlah,
          },
        ],
        fromCart: false,
      },
    });
  };

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="container py-5">Memuat...</div>
      </>
    );
  }

  const subtotal = Number(product.harga) * jumlah;

  return (
    <>
      <Navbar />
      <div className="container py-5">
        <div className="catalog-wrapper">
          <div className="bg-white rounded-3 p-4 shadow-sm row g-4 align-items-center">
            <div className="col-md-5 text-center">
              <img
                src={getProductImageUrl(product.gambar)}
                alt={product.nama_produk}
                className="img-fluid"
                style={{ maxHeight: '300px', objectFit: 'contain' }}
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/240x180?text=Produk+Papua';
                }}
              />
            </div>
            <div className="col-md-7">
              <span className="badge bg-secondary text-capitalize mb-2">
                {product.nama_kategori}
              </span>
              <h3 className="fw-bold">{product.nama_produk}</h3>
              <h4 className="fw-bold mb-3" style={{ color: '#4E2A14' }}>
                Rp {Number(product.harga).toLocaleString('id-ID')}
              </h4>
              <p className="text-muted">{product.deskripsi}</p>
              <p className="small fw-semibold mb-3">Stok tersedia: {product.stok}</p>

              {/* Kontrol jumlah pesanan seperti di bagian Cart */}
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="small fw-semibold">Jumlah Pesanan:</span>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={handleDecrease}
                    disabled={jumlah <= 1}
                    aria-label="Kurangi jumlah"
                  >
                    -
                  </button>
                  <span className="px-2 fw-bold">{jumlah}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={handleIncrease}
                    disabled={product.stok !== undefined && jumlah >= maxStok}
                    aria-label="Tambah jumlah"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="small fw-bold mb-3">
                Subtotal: Rp {subtotal.toLocaleString('id-ID')}
              </div>

              {feedback && <div className="alert alert-success py-2 small">{feedback}</div>}

              <div className="d-flex gap-3 mt-3 flex-wrap">
                <button type="button" onClick={addToCart} className="btn btn-brown px-4">
                  <i className="bi bi-cart-plus me-2"></i>Keranjang
                </button>
                <button type="button" onClick={checkoutNow} className="btn btn-outline-dark px-4">
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}