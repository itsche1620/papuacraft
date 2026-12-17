import { useEffect, useState } from 'react';
import api, { BASE_URL } from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ category_id: 1, nama_produk: '', harga: '', stok: '', deskripsi: '', gambar: null });

  const loadData = () => {
    api.get('/products').then((res) => setProducts(res.data));
    api.get('/categories').then((res) => setCategories(res.data));
  };
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.keys(form).forEach((k) => { if (form[k] !== null) fd.append(k, form[k]); });
    if (editId) {
      await api.put(`/admin/products/${editId}`, fd);
    } else {
      await api.post('/admin/products', fd);
    }
    setEditId(null);
    setForm({ category_id: 1, nama_produk: '', harga: '', stok: '', deskripsi: '', gambar: null });
    loadData();
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus produk ini?')) {
      await api.delete(`/admin/products/${id}`);
      loadData();
    }
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-3">Kelola Produk</h4>
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-3 shadow-sm mb-4 row g-3">
          <div className="col-md-4">
            <input className="form-control" placeholder="Nama Produk" required value={form.nama_produk} onChange={(e) => setForm({ ...form, nama_produk: e.target.value })} />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nama_kategori}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <input type="number" className="form-control" placeholder="Harga" required value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} />
          </div>
          <div className="col-md-2">
            <input type="number" className="form-control" placeholder="Stok" required value={form.stok} onChange={(e) => setForm({ ...form, stok: e.target.value })} />
          </div>
          <div className="col-md-2">
            <input type="file" className="form-control" onChange={(e) => setForm({ ...form, gambar: e.target.files[0] })} />
          </div>
          <div className="col-md-10">
            <input className="form-control" placeholder="Deskripsi" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-brown w-100">{editId ? 'Update' : 'Tambah'}</button>
          </div>
        </form>

        <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
          <table className="table align-middle mb-0">
            <thead>
              <tr><th>Gambar</th><th>Nama</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><img src={`${BASE_URL}/uploads/${p.gambar}`} alt="" style={{ width: '50px', height: '50px', objectFit: 'contain' }} /></td>
                  <td>{p.nama_produk}</td>
                  <td className="text-capitalize">{p.nama_kategori}</td>
                  <td>Rp {Number(p.harga).toLocaleString('id-ID')}</td>
                  <td>{p.stok}</td>
                  <td>
                    <button className="btn btn-sm btn-warning me-2" onClick={() => { setEditId(p.id); setForm({ ...p, gambar: null }); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Hapus</button>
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