import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  useEffect(() => { api.get('/admin/users').then((res) => setUsers(res.data)); }, []);

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <h4 className="fw-bold mb-3">Data Pelanggan</h4>
        <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
          <table className="table mb-0">
            <thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Alamat</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.nama}</td>
                  <td>{u.email}</td>
                  <td>{u.no_telepon}</td>
                  <td>{u.alamat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}