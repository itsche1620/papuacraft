import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getProductImageUrl } from '../api/axios';
import Navbar from '../components/Navbar';

export default function Products() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
    api.get('/products').then((res) => setProducts(res.data));
  }, []);

  const filteredCats = selectedCat
    ? categories.filter((c) => String(c.id) === selectedCat)
    : categories;

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <div className="catalog-wrapper">
          <div className="d-flex flex-wrap gap-2 mb-4">
            <button
              className={`btn btn-sm ${selectedCat === '' ? 'btn-brown' : 'btn-outline-dark'}`}
              onClick={() => setSelectedCat('')}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`btn btn-sm text-capitalize ${selectedCat === String(c.id) ? 'btn-brown' : 'btn-outline-dark'}`}
                onClick={() => setSelectedCat(String(c.id))}
              >
                {c.nama_kategori}
              </button>
            ))}
          </div>

          {filteredCats.map((cat) => {
            const items = products.filter((p) => p.category_id === cat.id);
            if (items.length === 0) return null;
            return (
              <div key={cat.id} className="mb-5">
                <h5 className="fw-bold text-capitalize mb-3">{cat.nama_kategori}</h5>
                <div className="row g-4 justify-content-center">
                  {items.map((p) => (
                    <div className="col-10 col-sm-6 col-md-4" key={p.id}>
                      <div className="product-card p-3 h-100 d-flex flex-column justify-content-between text-center">
                        <img
                          src={getProductImageUrl(p.gambar)}
                          alt={p.nama_produk}
                          className="img-fluid mb-3"
                          style={{ height: '150px', objectFit: 'contain' }}
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/200x150?text=Produk+Papua';
                          }}
                        />
                        <div>
                          <div className="fw-semibold">{p.nama_produk}</div>
                          <div className="text-muted small mb-3">
                            Rp {Number(p.harga).toLocaleString('id-ID')}
                          </div>
                          <Link to={`/products/${p.id}`} className="btn btn-brown btn-sm w-100">
                            Detail
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}