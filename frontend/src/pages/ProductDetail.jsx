import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
  }, [id]);

  const addToCart = async () => {
    await api.post('/cart', { product_id: product.id, jumlah: 1 });
    alert('Produk ditambahkan ke keranjang!');
  };

  const checkoutNow = () => {
    navigate('/checkout', { state: { directProduct: product } });
  };

  if (!product) return <><Navbar /><div className="container py-5">Memuat...</div></>;

  return (
    <>
      <Navbar />
      <div className="container py-5">
        <div className="bg-white rounded-3 p-4 shadow-sm row g-4 align-items-center">
          <div className="col-md-5 text-center">
            <img
              src={`${BASE_URL}/uploads/${product.gambar}`}
              alt={product.nama_produk}
              className="img-fluid"
              style={{ maxHeight: '320px', objectFit: 'contain' }}
            />
          </div>
          <div className="col-md-7">
            <span className="badge bg-secondary text-capitalize mb-2">{product.nama_kategori}</span>
            <h3 className="fw-bold">{product.nama_produk}</h3>
            <h4 className="fw-bold mb-3" style={{ color: '#4E2A14' }}>
              Rp {Number(product.harga).toLocaleString('id-ID')}
            </h4>
            <p className="text-muted">{product.deskripsi}</p>
            <p className="small fw-semibold">Stok tersedia: {product.stok}</p>
            <div className="d-flex gap-3 mt-4">
              <button onClick={addToCart} className="btn btn-brown px-4">
                <i className="bi bi-cart-plus me-2"></i>Keranjang
              </button>
              <button onClick={checkoutNow} className="btn btn-outline-dark px-4">
                Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}