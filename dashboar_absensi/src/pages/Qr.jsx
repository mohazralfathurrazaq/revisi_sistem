import { useEffect, useState } from "react";
// import QRCode from "react-qr-code";
import { getTodayQR } from "../api/dashboardApi";

export default function QR() {
  const [qrList, setQrList] = useState([]);

  useEffect(() => {
    getTodayQR().then((res) => setQrList(res.data));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">QR Aktif Hari Ini</h2>

      <div className="grid grid-cols-3 gap-6">
        {qrList.map((qr) => (
          <div
            key={qr.qr_code_id}
            className="bg-white p-4 rounded-xl shadow text-center"
          >
            {/* <QRCode value={qr.qr_code_id} size={160} /> */}
            <p className="mt-3 font-semibold">{qr.mapel}</p>
            <p className="text-sm text-gray-500">
              {qr.kelas} | {qr.jam_awal} - {qr.jam_akhir}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
