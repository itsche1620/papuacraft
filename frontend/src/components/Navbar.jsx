import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar pc-navbar px-4 py-3 shadow-sm">
      <Link className="navbar-brand text-white fw-bold fs-4" to={user?.role === 'admin' ? '/admin' : '/'}>
        PapuaCraft
      </Link>
      <div className="d-flex align-items-center gap-4">
        {user?.role === 'admin' ? (
          <>
            <Link to="/admin" className="text-white text-decoration-none">Dashboard</Link>
            <Link to="/admin/products" className="text-white text-decoration-none">Produk</Link>
            <Link to="/admin/orders" className="text-white text-decoration-none">Pesanan</Link>
            <Link to="/admin/users" className="text-white text-decoration-none">Pelanggan</Link>
          </>
        ) : (
          <>
            <Link to="/" className="text-white fs-5" title="Home"><i className="bi bi-house-door"></i></Link>
            <Link to="/products" className="text-white fs-5" title="Produk"><i className="bi bi-grid"></i></Link>
            <Link to="/cart" className="text-white fs-5" title="Keranjang"><i className="bi bi-cart3"></i></Link>
            <Link to="/orders" className="text-white fs-5" title="Riwayat Pesanan"><i className="bi bi-receipt"></i></Link>
          </>
        )}
        <button onClick={handleLogout} className="btn btn-sm btn-outline-light" title="Logout">
          <i className="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </nav>
  );
}