import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import api, { getProductImageUrl } from '../api/axios';
import Navbar from '../components/Navbar';

const GOPAY_NUMBER = '082248208435';

// Hitung CRC-16/CCITT-FALSE (4 karakter hex) wajib untuk format EMVCo / QRIS standar
function crc16CcittFalse(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(id, value) {
  const str = String(value);
  const len = String(str.length).padStart(2, '0');
  return `${id}${len}${str}`;
}

// Bangun string payload QRIS valid dengan checksum CRC16 + menyertakan nomor GoPay 082248208435
function buildQrisPayload(amount, gopayNumber = GOPAY_NUMBER, merchantName = 'PAPUACRAFT') {
  const cleanMerchant =
    merchantName.toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 25) || 'PAPUACRAFT';
  const cleanCity = 'MANOKWARI';
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));

  const subTag00 = tlv('00', 'ID.CO.QRIS.WWW');
  const subTag01 = tlv('01', `GOPAY.${gopayNumber}`);
  const subTag03 = tlv('03', 'UMI');
  const tag26 = tlv('26', `${subTag00}${subTag01}${subTag03}`);

  const tag62 = tlv('62', tlv('01', `GOPAY-${gopayNumber}`));

  const bodyWithoutCrc =
    tlv('00', '01') +
    tlv('01', cleanAmount > 0 ? '12' : '11') +
    tag26 +
    tlv('52', '5999') +
    tlv('53', '360') +
    (cleanAmount > 0 ? tlv('54', String(cleanAmount)) : '') +
    tlv('58', 'ID') +
    tlv('59', cleanMerchant) +
    tlv('60', cleanCity) +
    tag62 +
    '6304';

  const crc = crc16CcittFalse(bodyWithoutCrc);
  return `${bodyWithoutCrc}${crc}`;
}

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const items = state?.directProduct
    ? [
        {
          product_id: state.directProduct.id,
          nama_produk: state.directProduct.nama_produk,
          harga: state.directProduct.harga,
          gambar: state.directProduct.gambar,
          jumlah: 1,
        },
      ]
    : state?.cartItems || [];

  const total = items.reduce((sum, i) => sum + Number(i.harga) * i.jumlah, 0);
  const totalJumlah = items.reduce((sum, i) => sum + Number(i.jumlah), 0);

  const [form, setForm] = useState({
    nama_penerima: user.nama || '',
    no_telepon: user.no_telepon || '',
    alamat: user.alamat || '',
    metode_pembayaran: 'Qris',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [qrisPayload, setQrisPayload] = useState('');

  useEffect(() => {
    let active = true;
    const payload = buildQrisPayload(total, GOPAY_NUMBER, 'PAPUACRAFT');
    setQrisPayload(payload);

    QRCode.toDataURL(payload, {
      width: 240,
      margin: 3,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1A110B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrImageUrl(url);
      })
      .catch((err) => console.error('Gagal membuat QRIS:', err));

    return () => {
      active = false;
    };
  }, [total]);

  const handleCopy = (value, key) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/orders', {
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, jumlah: i.jumlah })),
        fromCart: Boolean(state?.fromCart),
      });

      navigate('/thank-you', {
        state: {
          orderId: res.data?.order_id,
          nama_penerima: form.nama_penerima,
          no_telepon: form.no_telepon,
          alamat: form.alamat,
          metode_pembayaran: form.metode_pembayaran,
          tujuan_pembayaran: `GoPay ${GOPAY_NUMBER}`,
          items,
          total,
          totalJumlah,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Transaksi gagal diproses.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <div className="catalog-wrapper">
          <h4 className="fw-bold mb-4">Checkout</h4>

          {items.length === 0 ? (
            <div className="bg-white p-4 rounded-3 text-center shadow-sm">
              Tidak ada produk yang dipilih untuk checkout.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-4 rounded-3 shadow-sm">
              {error && <div className="alert alert-danger">{error}</div>}

              <div className="row g-4 align-items-start">
                {/* Kiri: Info Produk */}
                <div className="col-md-5">
                  {items.map((item) => (
                    <div key={item.product_id} className="mb-3">
                      <div className="border rounded-3 p-3 text-center mb-3 bg-light">
                        <img
                          src={getProductImageUrl(item.gambar)}
                          alt={item.nama_produk}
                          className="img-fluid"
                          style={{ maxHeight: '190px', objectFit: 'contain' }}
                          onError={(e) => {
                            e.currentTarget.src =
                              'https://via.placeholder.com/200x180?text=Produk+Papua';
                          }}
                        />
                      </div>
                      <div className="small">
                        <div className="fw-semibold">{item.nama_produk}</div>
                        <div className="text-muted">Jumlah beli : {item.jumlah}</div>
                        <div className="fw-bold mt-1">
                          Total harga : Rp{' '}
                          {(Number(item.harga) * item.jumlah).toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}

                  {items.length > 1 && (
                    <div className="border-top pt-2 small">
                      <div>Total item : {totalJumlah}</div>
                      <div className="fw-bold fs-6 mt-1">
                        Total pembayaran : Rp {total.toLocaleString('id-ID')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Kanan: Form Penerima & Metode Pembayaran */}
                <div className="col-md-7">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nama</label>
                    <input
                      className="form-control"
                      placeholder="Nama penerima"
                      required
                      value={form.nama_penerima}
                      onChange={(e) => setForm({ ...form, nama_penerima: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">No.HP</label>
                    <input
                      className="form-control"
                      placeholder="08xxxxxxxxxx"
                      required
                      value={form.no_telepon}
                      onChange={(e) => setForm({ ...form, no_telepon: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Alamat</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Alamat lengkap pengiriman"
                      required
                      value={form.alamat}
                      onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label
                      className="form-label small fw-semibold"
                      style={{ color: '#4E2A14' }}
                    >
                      Metode Pembayaran
                    </label>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payTransfer"
                        value="Transfer"
                        checked={form.metode_pembayaran === 'Transfer'}
                        onChange={(e) =>
                          setForm({ ...form, metode_pembayaran: e.target.value })
                        }
                      />
                      <label className="form-check-label" htmlFor="payTransfer">
                        Transfer
                      </label>
                    </div>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payQris"
                        value="Qris"
                        checked={form.metode_pembayaran === 'Qris'}
                        onChange={(e) =>
                          setForm({ ...form, metode_pembayaran: e.target.value })
                        }
                      />
                      <label className="form-check-label" htmlFor="payQris">
                        Qris
                      </label>
                    </div>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="metode_pembayaran"
                        id="payCod"
                        value="COD"
                        checked={form.metode_pembayaran === 'COD'}
                        onChange={(e) =>
                          setForm({ ...form, metode_pembayaran: e.target.value })
                        }
                      />
                      <label className="form-check-label" htmlFor="payCod">
                        COD
                      </label>
                    </div>
                  </div>

                  {form.metode_pembayaran === 'Qris' && (
                    <div className="border rounded-3 p-3 mb-4 bg-light text-center">
                      <div className="fw-bold small mb-1" style={{ color: '#4E2A14' }}>
                        QRIS PAPUACRAFT (GOPAY {GOPAY_NUMBER})
                      </div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>
                        Tujuan GoPay: {GOPAY_NUMBER} • Manokwari, Papua Barat
                      </div>

                      <div className="my-3 d-flex justify-content-center">
                        {qrImageUrl ? (
                          <img
                            src={qrImageUrl}
                            alt="Barcode QRIS GoPay PapuaCraft"
                            className="border rounded-2 bg-white p-2"
                            style={{ width: '210px', height: '210px' }}
                          />
                        ) : (
                          <div className="py-5 text-muted small">Membuat kode QR...</div>
                        )}
                      </div>

                      <div className="small fw-semibold mb-1">
                        Nominal: Rp {Number(total).toLocaleString('id-ID')}
                      </div>

                      <div className="d-flex justify-content-center gap-2 flex-wrap mt-2">
                        {qrImageUrl && (
                          <a
                            href={qrImageUrl}
                            download={`qris-gopay-${GOPAY_NUMBER}-${Math.round(total)}.png`}
                            className="btn btn-sm btn-outline-dark"
                          >
                            <i className="bi bi-download me-1"></i>Unduh QR
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(qrisPayload, 'qris')}
                          className="btn btn-sm btn-outline-secondary"
                        >
                          <i className="bi bi-clipboard me-1"></i>
                          {copiedKey === 'qris' ? 'Payload Tersalin!' : 'Salin Payload QRIS'}
                        </button>
                      </div>

                      <div className="text-muted mt-2" style={{ fontSize: '11px' }}>
                        Dapat dipindai kamera HP / scanner QR. Catatan: agar bisa diproses
                        langsung sebagai transaksi merchant resmi di aplikasi GoPay/e-wallet asli,
                        QRIS wajib diterbitkan melalui merchant/acquirer resmi (GoBiz/Midtrans).
                      </div>
                    </div>
                  )}

                  {form.metode_pembayaran === 'Transfer' && (
                    <div className="alert alert-light border small mb-4">
                      <div className="mb-1">
                        <strong>Transfer GoPay:</strong> <strong>{GOPAY_NUMBER}</strong> a.n.
                        PapuaCraft
                      </div>
                      <div className="mb-2">
                        <strong>Nominal Transfer:</strong> Rp {total.toLocaleString('id-ID')}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(GOPAY_NUMBER, 'transfer')}
                        className="btn btn-sm btn-outline-secondary"
                      >
                        <i className="bi bi-clipboard me-1"></i>
                        {copiedKey === 'transfer'
                          ? 'Nomor GoPay Tersalin!'
                          : 'Salin Nomor GoPay'}
                      </button>
                    </div>
                  )}

                  {form.metode_pembayaran === 'COD' && (
                    <div className="alert alert-light border small mb-4">
                      <strong>Bayar di Tempat (COD):</strong> Siapkan uang tunai sebesar{' '}
                      <strong>Rp {total.toLocaleString('id-ID')}</strong> saat pesanan diterima.
                    </div>
                  )}

                  <div className="d-flex justify-content-end">
                    <button type="submit" disabled={loading} className="btn btn-brown px-4 py-2">
                      {loading ? 'Memproses...' : 'Beli'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}