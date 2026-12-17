import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  const loadProducts = async (q = '') => {
    const res = await api.get('/products', { params: { search: q } });
    setProducts(res.data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts(search);
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <form onSubmit={handleSearch} className="mb-4" style={{ maxWidth: '420px' }}>
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Cari produk khas Papua..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-brown" type="submit"><i className="bi bi-search"></i></button>
          </div>
        </form>

        <h5 className="fw-bold mb-3">Produk Terbaru</h5>
        <div className="row g-4">
          {products.map((p) => (
            <div className="col-6 col-md-4 col-lg-3" key={p.id}>
              <div className="product-card p-3 h-100 d-flex flex-column justify-content-between text-center">
                <img
                  src={`${BASE_URL}/uploads/${p.gambar}`}
                  alt={p.nama_produk}
                  className="img-fluid mb-3"
                  style={{ height: '160px', objectFit: 'contain' }}
                />
                <div>
                  <div className="fw-semibold">{p.nama_produk}</div>
                  <div className="text-muted small mb-3">Rp {Number(p.harga).toLocaleString('id-ID')}</div>
                  <Link to={`/products/${p.id}`} className="btn btn-brown btn-sm w-100">Detail</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}