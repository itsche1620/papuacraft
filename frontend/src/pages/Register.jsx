import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ nama: '', email: '', password: '', no_telepon: '', alamat: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      setMsg(res.data.message);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal');
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-motif d-none d-md-block"></div>
      <div className="auth-form-side">
        <div className="w-100" style={{ maxWidth: '380px' }}>
          <h3 className="fw-bold mb-4"><i className="bi bi-person-plus me-2"></i>Daftar</h3>
          {msg && <div className="alert alert-success py-2">{msg}</div>}
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-2">
              <label className="form-label">Nama Lengkap</label>
              <input className="form-control" required onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" required onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="form-label">No. Telepon</label>
              <input className="form-control" onChange={(e) => setForm({ ...form, no_telepon: e.target.value })} />
            </div>
            <div className="mb-2">
              <label className="form-label">Alamat</label>
              <textarea className="form-control" rows="2" onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  required
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-brown w-100 py-2">Daftar</button>
          </form>
          <p className="text-center mt-3 small">
            Sudah punya akun? <Link to="/login" className="fw-bold text-dark">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}