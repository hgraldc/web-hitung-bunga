import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  AlertTriangle,
  ShieldCheck,
  XCircle,
  CheckCircle2,
  PhoneCall,
} from "lucide-react";

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap');";

function formatRupiah(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

function formatShort(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + "jt";
  if (n >= 1_000) return (n / 1_000).toFixed(0) + "rb";
  return String(Math.round(n));
}

// Batas biaya pinjaman fintech legal berizin OJK (ilustratif, mengacu pola umum
// yang disosialisasikan OJK): bunga+denda maks 0.3%/hari, akumulasi maks 100% pokok.
const LEGAL_DAILY_RATE = 0.003;
const LEGAL_CAP_RATIO = 1.0;

// Pola umum yang dilaporkan korban pinjol ilegal: bunga harian tinggi, majemuk,
// tanpa batas akumulasi. Angka bersifat ilustratif untuk simulasi edukatif.
const ILLEGAL_DAILY_RATE = 0.02;

function legalTotalAt(pokok, hari) {
  const biaya = Math.min(pokok * LEGAL_DAILY_RATE * hari, pokok * LEGAL_CAP_RATIO);
  return pokok + biaya;
}

function illegalTotalAt(pokok, hari) {
  return pokok * Math.pow(1 + ILLEGAL_DAILY_RATE, hari);
}

export default function KalkulatorCerdasHitungBunga() {
  const [pokok, setPokok] = useState(1_000_000);
  const [tenor, setTenor] = useState(30);

  const legalTotal = useMemo(() => legalTotalAt(pokok, tenor), [pokok, tenor]);
  const illegalTotal = useMemo(() => illegalTotalAt(pokok, tenor), [pokok, tenor]);
  const legalBiaya = legalTotal - pokok;
  const illegalBiaya = illegalTotal - pokok;
  const kaliLipat = legalBiaya > 0 ? illegalTotal / legalTotal : 1;

  const chartData = useMemo(() => {
    const points = [];
    const step = Math.max(1, Math.round(tenor / 24));
    for (let d = 0; d <= tenor; d += step) {
      points.push({
        hari: d,
        legal: Math.round(legalTotalAt(pokok, d)),
        ilegal: Math.round(illegalTotalAt(pokok, d)),
      });
    }
    if (points[points.length - 1].hari !== tenor) {
      points.push({
        hari: tenor,
        legal: Math.round(legalTotalAt(pokok, tenor)),
        ilegal: Math.round(illegalTotalAt(pokok, tenor)),
      });
    }
    return points;
  }, [pokok, tenor]);

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, #24463790 0%, transparent 60%), #1c3428",
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      <style>{`
        ${FONT_IMPORT}
        .font-mono2 { font-family: 'Space Mono', monospace; }
        .receipt {
          position: relative;
          background: #FBF6EA;
          color: #2B2417;
          box-shadow: 0 18px 34px -12px rgba(0,0,0,0.55), 0 2px 0 rgba(0,0,0,0.08);
        }
        .receipt::after {
          content: "";
          position: absolute;
          left: 0; right: 0; bottom: -9px;
          height: 18px;
          background-image:
            linear-gradient(135deg, #FBF6EA 50%, transparent 50%),
            linear-gradient(225deg, #FBF6EA 50%, transparent 50%);
          background-position: bottom left;
          background-size: 14px 18px;
          background-repeat: repeat-x;
        }
        .receipt-legal { transform: rotate(-1deg); }
        .receipt-illegal { transform: rotate(0.8deg); }
        .stamp {
          position: absolute;
          top: 14px; right: 14px;
          width: 76px; height: 76px;
          border-radius: 9999px;
          border: 3px double currentColor;
          display: flex; align-items: center; justify-content: center;
          text-align: center;
          font-weight: 700;
          font-size: 9.5px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          opacity: 0.82;
          mix-blend-mode: multiply;
          transform: rotate(-9deg);
          line-height: 1.15;
        }
        .dash-line {
          border-top: 2px dashed #C9BFA6;
        }
        input[type="range"] {
          -webkit-appearance: none;
          height: 6px;
          border-radius: 999px;
          background: #3d5a4c;
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 22px; height: 22px;
          border-radius: 9999px;
          background: #C9A24B;
          border: 3px solid #FBF6EA;
          cursor: pointer;
          margin-top: -8px;
        }
        input[type="range"]::-moz-range-thumb {
          width: 22px; height: 22px;
          border-radius: 9999px;
          background: #C9A24B;
          border: 3px solid #FBF6EA;
          cursor: pointer;
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <p
            className="font-mono2 text-[11px] tracking-[0.25em] uppercase mb-3"
            style={{ color: "#C9A24B" }}
          >
            Balai Desa Anggaswangi &middot; Sosialisasi &amp; Simulasi
          </p>
          <h1
            className="text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: "#FBF6EA" }}
          >
            Cerdas Hitung Bunga
          </h1>
          <p
            className="mt-3 text-sm sm:text-base max-w-xl mx-auto"
            style={{ color: "#B9C7BE" }}
          >
            Geser angka pinjaman dan lama pinjam, lalu lihat sendiri selisih
            total yang harus dibayar antara pinjol resmi OJK dan pinjol ilegal.
          </p>
        </div>

        {/* Controls */}
        <div
          className="rounded-2xl p-6 sm:p-7 mb-8"
          style={{ background: "#24463c", border: "1px solid #3d5a4c" }}
        >
          <div className="grid sm:grid-cols-2 gap-7">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label className="text-sm font-semibold" style={{ color: "#EDE7D6" }}>
                  Jumlah pinjaman
                </label>
                <span className="font-mono2 text-lg font-bold" style={{ color: "#C9A24B" }}>
                  {formatRupiah(pokok)}
                </span>
              </div>
              <input
                type="range"
                min={300000}
                max={5000000}
                step={100000}
                value={pokok}
                onChange={(e) => setPokok(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-[11px] font-mono2 mt-1" style={{ color: "#8FA79A" }}>
                <span>Rp300rb</span>
                <span>Rp5jt</span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label className="text-sm font-semibold" style={{ color: "#EDE7D6" }}>
                  Lama pinjam
                </label>
                <span className="font-mono2 text-lg font-bold" style={{ color: "#C9A24B" }}>
                  {tenor} hari
                </span>
              </div>
              <input
                type="range"
                min={7}
                max={90}
                step={1}
                value={tenor}
                onChange={(e) => setTenor(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-[11px] font-mono2 mt-1" style={{ color: "#8FA79A" }}>
                <span>7 hari</span>
                <span>90 hari</span>
              </div>
            </div>
          </div>
        </div>

        {/* Receipts */}
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-14 mb-14 px-1">
          {/* Legal receipt */}
          <div className="receipt receipt-legal rounded-sm px-5 pt-5 pb-8" style={{ color: "#1D4E89" }}>
            <div className="stamp">Legal<br />OJK</div>
            <p className="font-mono2 text-[11px] tracking-widest uppercase mb-1" style={{ color: "#2B2417" }}>
              Struk Simulasi
            </p>
            <p className="font-bold text-base mb-4" style={{ color: "#1D4E89" }}>
              Pinjaman Online Resmi (OJK)
            </p>
            <div className="font-mono2 text-[13px] space-y-1.5" style={{ color: "#2B2417" }}>
              <div className="flex justify-between"><span>Pokok pinjaman</span><span>{formatRupiah(pokok)}</span></div>
              <div className="flex justify-between"><span>Bunga maks 0.3%/hari x {tenor}h</span><span>{formatRupiah(legalBiaya)}</span></div>
              <div className="flex justify-between text-[11px]" style={{ color: "#6B5E4A" }}><span>*akumulasi biaya dibatasi maks 100% pokok</span></div>
            </div>
            <div className="dash-line mt-3 pt-3 flex justify-between items-baseline">
              <span className="font-bold text-sm" style={{ color: "#2B2417" }}>Total bayar</span>
              <span className="font-mono2 font-bold text-xl" style={{ color: "#1D4E89" }}>{formatRupiah(legalTotal)}</span>
            </div>
          </div>

          {/* Illegal receipt */}
          <div className="receipt receipt-illegal rounded-sm px-5 pt-5 pb-8" style={{ color: "#B3261E" }}>
            <div className="stamp">Ilegal<br />Awas!</div>
            <p className="font-mono2 text-[11px] tracking-widest uppercase mb-1" style={{ color: "#2B2417" }}>
              Struk Simulasi
            </p>
            <p className="font-bold text-base mb-4" style={{ color: "#B3261E" }}>
              Pinjaman Online Ilegal
            </p>
            <div className="font-mono2 text-[13px] space-y-1.5" style={{ color: "#2B2417" }}>
              <div className="flex justify-between"><span>Pokok pinjaman</span><span>{formatRupiah(pokok)}</span></div>
              <div className="flex justify-between"><span>Bunga ~2%/hari, berbunga majemuk</span><span>{formatRupiah(illegalBiaya)}</span></div>
              <div className="flex justify-between text-[11px]" style={{ color: "#8a2019" }}><span>*tanpa batas maksimal, bisa terus bertambah</span></div>
            </div>
            <div className="dash-line mt-3 pt-3 flex justify-between items-baseline">
              <span className="font-bold text-sm" style={{ color: "#2B2417" }}>Total bayar</span>
              <span className="font-mono2 font-bold text-xl" style={{ color: "#B3261E" }}>{formatRupiah(illegalTotal)}</span>
            </div>
          </div>
        </div>

        {/* Insight callout */}
        <div
          className="rounded-2xl px-6 py-5 mb-10 flex items-center gap-4"
          style={{ background: "#3a1f1c", border: "1px solid #5c2c26" }}
        >
          <AlertTriangle className="shrink-0" size={28} style={{ color: "#E2A03F" }} />
          <p className="text-sm sm:text-base" style={{ color: "#F3E4D8" }}>
            Dengan pinjaman dan lama waktu yang sama, pinjol ilegal membuat Ibu
            membayar{" "}
            <span className="font-mono2 font-bold" style={{ color: "#E2A03F" }}>
              {kaliLipat.toFixed(1)}x lebih mahal
            </span>{" "}
            dibanding pinjol resmi OJK.
          </p>
        </div>

        {/* Growth chart */}
        <div
          className="rounded-2xl p-6 sm:p-7 mb-14"
          style={{ background: "#24463c", border: "1px solid #3d5a4c" }}
        >
          <p className="text-sm font-semibold mb-4" style={{ color: "#EDE7D6" }}>
            Pertumbuhan total utang selama {tenor} hari
          </p>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={chartData} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#3d5a4c" strokeDasharray="3 3" />
                <XAxis
                  dataKey="hari"
                  tickFormatter={(v) => `${v}h`}
                  stroke="#8FA79A"
                  tick={{ fontSize: 11, fontFamily: "Space Mono" }}
                />
                <YAxis
                  tickFormatter={formatShort}
                  stroke="#8FA79A"
                  tick={{ fontSize: 11, fontFamily: "Space Mono" }}
                />
                <Tooltip
                  formatter={(v, name) => [formatRupiah(v), name === "legal" ? "Legal (OJK)" : "Ilegal"]}
                  labelFormatter={(v) => `Hari ke-${v}`}
                  contentStyle={{
                    background: "#FBF6EA",
                    border: "none",
                    borderRadius: 8,
                    fontFamily: "Space Mono",
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="legal" stroke="#4C86C8" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="ilegal" stroke="#E2554A" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-3 justify-center">
            <span className="flex items-center gap-2 text-xs font-mono2" style={{ color: "#B9C7BE" }}>
              <span className="w-3 h-3 rounded-full inline-block" style={{ background: "#4C86C8" }} /> Legal (OJK)
            </span>
            <span className="flex items-center gap-2 text-xs font-mono2" style={{ color: "#B9C7BE" }}>
              <span className="w-3 h-3 rounded-full inline-block" style={{ background: "#E2554A" }} /> Ilegal
            </span>
          </div>
        </div>

        {/* Ciri-ciri */}
        <div className="grid sm:grid-cols-2 gap-5 mb-10">
          <div className="rounded-2xl p-6" style={{ background: "#1D4E8920", border: "1px solid #1D4E8955" }}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={20} style={{ color: "#6FA0DE" }} />
              <p className="font-bold text-sm" style={{ color: "#EDE7D6" }}>Ciri pinjol legal (OJK)</p>
            </div>
            <ul className="space-y-2 text-sm" style={{ color: "#CBD6CE" }}>
              {[
                "Terdaftar & diawasi OJK",
                "Bunga dan denda dibatasi jelas",
                "Hanya minta akses kamera, mikrofon, lokasi",
                "Penagihan sesuai etika, tanpa ancaman",
                "Identitas dan kantor jelas",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: "#6FA0DE" }} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "#B3261E20", border: "1px solid #B3261E55" }}>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={20} style={{ color: "#E2837C" }} />
              <p className="font-bold text-sm" style={{ color: "#EDE7D6" }}>Ciri pinjol ilegal</p>
            </div>
            <ul className="space-y-2 text-sm" style={{ color: "#CBD6CE" }}>
              {[
                "Tidak terdaftar / tanpa izin OJK",
                "Bunga dan denda tanpa batas jelas",
                "Minta akses seluruh kontak & galeri HP",
                "Menagih dengan ancaman atau intimidasi",
                "Identitas pengelola tidak jelas",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <XCircle size={16} className="mt-0.5 shrink-0" style={{ color: "#E2837C" }} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer / hotline */}
        <div className="flex items-center justify-center gap-2 text-xs font-mono2 mb-3" style={{ color: "#8FA79A" }}>
          <PhoneCall size={14} />
          <span>Cek legalitas pinjol: OJK 157 &middot; ojk.go.id</span>
        </div>
        <p className="text-center text-[11px]" style={{ color: "#6B8477" }}>
          *Simulasi edukatif berdasarkan pola umum yang dilaporkan OJK. Skema
          bunga pinjol ilegal bervariasi tiap kasus dan bisa lebih tinggi dari
          simulasi ini.
        </p>
      </div>
    </div>
  );
}
