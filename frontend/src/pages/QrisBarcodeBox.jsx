import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrisBarcodeBox({ total = 0, merchantName = 'PAPUACRAFT' }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const qrisPayload = `00020101021126610014ID.CO.QRIS.WWW01189360050300000123450215ID10263001928370303UMI52045999530336054${Math.round(total)}5802ID5910${merchantName}6009MANOKWARI6304`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrisPayload, {
      width: 210,
      margin: 2,
      color: {
        dark: '#2B1D14',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => console.error('Gagal membuat QRIS:', err));

    return () => {
      active = false;
    };
  }, [qrisPayload]);

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(qrisPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border rounded-3 p-3 mb-4 bg-light text-center">
      <div className="fw-bold small mb-1" style={{ color: '#4E2A14' }}>
        QRIS {merchantName}
      </div>
      <div className="text-muted" style={{ fontSize: '11px' }}>
        NMID: ID1026300192837 • Manokwari, Papua Barat
      </div>

      <div className="my-3 d-flex justify-content-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Barcode QRIS PapuaCraft"
            className="border rounded-2 bg-white p-2"
            style={{ width: '200px', height: '200px' }}
          />
        ) : (
          <div className="py-5 text-muted small">Membuat barcode QRIS...</div>
        )}
      </div>

      <div className="small fw-semibold mb-2">
        Nominal: Rp {Number(total).toLocaleString('id-ID')}
      </div>

      <div className="d-flex justify-content-center gap-2 flex-wrap">
        {qrDataUrl && (
          <a
            href={qrDataUrl}
            download={`qris-papuacraft-${Math.round(total)}.png`}
            className="btn btn-sm btn-outline-dark"
          >
            <i className="bi bi-download me-1"></i>Unduh Barcode
          </a>
        )}
        <button
          type="button"
          onClick={handleCopyPayload}
          className="btn btn-sm btn-outline-secondary"
        >
          <i className="bi bi-clipboard me-1"></i>{copied ? 'Tersalin!' : 'Salin Kode QRIS'}
        </button>
      </div>
      <div className="text-muted mt-2" style={{ fontSize: '11px' }}>
        Scan barcode menggunakan kamera HP atau aplikasi e-wallet/m-banking, lalu klik <strong>Beli</strong> untuk menyelesaikan transaksi.
      </div>
    </div>
  );
}