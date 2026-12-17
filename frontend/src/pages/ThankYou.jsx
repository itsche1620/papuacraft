import { Link, useLocation } from "react-router-dom";
import { getProductImageUrl } from "../api/axios";

export default function ThankYou() {
  const { state } = useLocation();
  const items = state?.items || [];
  const total = state?.total || 0;

  return (
    <div className="thankyou-screen p-4">
      <div className="w-100" style={{ maxWidth: "640px" }}>
        <h2 className="fw-bold mb-2">
          TERIMA KASIH TELAH
          <br />
          BERBELANJA DI
          <br />
          PAPUACRAFT
        </h2>
        <p className="small opacity-75 mb-4">
          Pesanan kamu telah berhasil diproses dan tercatat di sistem.
        </p>

        <div className="bg-white text-dark rounded-3 p-4 text-start shadow">
          <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
            <span className="fw-bold" style={{ color: "#4E2A14" }}>
              Detail Belanjaan {state?.orderId ? `#${state.orderId}` : ""}
            </span>
            {state?.tujuan_pembayaran && (
              <div className="small text-muted mb-2">
                <strong>Tujuan Pembayaran:</strong> {state.tujuan_pembayaran}
              </div>
            )}
          </div>

          {state?.nama_penerima && (
            <div className="small mb-3">
              <div>
                <strong>Penerima:</strong> {state.nama_penerima}
              </div>
              {state?.no_telepon && (
                <div>
                  <strong>No. HP:</strong> {state.no_telepon}
                </div>
              )}
              {state?.alamat && (
                <div>
                  <strong>Alamat:</strong> {state.alamat}
                </div>
              )}
            </div>
          )}

          {items.length > 0 ? (
            <div className="border-top pt-3 mb-3">
              {items.map((item, idx) => {
                const subtotal = Number(item.harga) * Number(item.jumlah || 1);
                return (
                  <div
                    key={`${item.product_id}-${idx}`}
                    className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom small"
                  >
                    <div className="d-flex align-items-center gap-2">
                      {item.gambar && (
                        <img
                          src={getProductImageUrl(item.gambar)}
                          alt={item.nama_produk}
                          style={{
                            width: "44px",
                            height: "44px",
                            objectFit: "contain",
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                      <div>
                        <div className="fw-semibold">{item.nama_produk}</div>
                        <div className="text-muted">
                          {item.jumlah} x Rp{" "}
                          {Number(item.harga).toLocaleString("id-ID")}
                        </div>
                      </div>
                    </div>
                    <div className="fw-semibold">
                      Rp {subtotal.toLocaleString("id-ID")}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="small text-muted mb-3">
              Lihat rincian lengkap pesananmu pada halaman Riwayat Pesanan.
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center fw-bold fs-6">
            <span>Total Pembayaran</span>
            <span style={{ color: "#4E2A14" }}>
              Rp {Number(total).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="d-flex justify-content-center gap-3 mt-4 flex-wrap">
          <Link to="/" className="btn btn-outline-light px-4">
            Kembali ke Beranda
          </Link>
          <Link
            to="/orders"
            className="btn btn-light px-4 text-dark fw-semibold"
          >
            Lihat Riwayat Pesanan
          </Link>
        </div>
      </div>
    </div>
  );
}
