import { useState } from 'react';
import { X } from 'lucide-react';
import { AUDIENCE_OPTIONS, TOPIC_OPTIONS } from '../data/initialData';
import { InfluencerCandidate, SocialPlatform } from '../types/influencer';

interface AddCandidateModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (candidate: InfluencerCandidate) => void;
}

export function AddCandidateModal({ open, onClose, onAdd }: AddCandidateModalProps) {
  const [nama, setNama] = useState('');
  const [handle, setHandle] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>('Instagram');
  const [pengikut, setPengikut] = useState(145000);
  const [engagementRate, setEngagementRate] = useState(4.6);
  const [topikUtama, setTopikUtama] = useState(TOPIC_OPTIONS[0]);
  const [segmen, setSegmen] = useState(AUDIENCE_OPTIONS[0]);
  const [lokasiDominan, setLokasiDominan] = useState('Jabodetabek');
  const [risikoReputasi, setRisikoReputasi] = useState(false);
  const [catatanReputasi, setCatatanReputasi] = useState(
    'Tidak ditemukan riwayat kontroversi maupun sengketa komunikasi publik.'
  );
  const [skorNilaiMerek, setSkorNilaiMerek] = useState(84);
  const [kualitasInteraksi, setKualitasInteraksi] = useState(85);
  const [estimasiTarif, setEstimasiTarif] = useState(18000000);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !handle.trim()) {
      setErrorMsg('Nama lengkap dan handle akun wajib diisi.');
      return;
    }

    const normalizedHandle = handle.startsWith('@') ? handle.trim() : `@${handle.trim()}`;
    const newCandidate: InfluencerCandidate = {
      id: `inf-${Date.now()}`,
      nama: nama.trim(),
      handle: normalizedHandle,
      platform,
      pengikut: Number(pengikut) || 50000,
      engagementRate: Number(engagementRate) || 3.0,
      avgLikes: Math.round(((Number(pengikut) || 50000) * (Number(engagementRate) || 3.0)) / 100 * 0.85),
      avgComments: Math.round(((Number(pengikut) || 50000) * (Number(engagementRate) || 3.0)) / 100 * 0.1),
      avgShares: Math.round(((Number(pengikut) || 50000) * (Number(engagementRate) || 3.0)) / 100 * 0.05),
      topik: [topikUtama],
      segmenAudiens: [segmen],
      lokasiDominan: lokasiDominan.trim() || 'Nasional',
      risikoReputasi,
      catatanReputasi: catatanReputasi.trim() || 'Belum ada catatan tambahan.',
      skorNilaiMerek: Number(skorNilaiMerek) || 75,
      catatanKesesuaian: `Fokus konten pada ${topikUtama} dengan audiens ${segmen}.`,
      kualitasInteraksi: Number(kualitasInteraksi) || 80,
      rasioBotPersen: kualitasInteraksi >= 80 ? 3.2 : 9.8,
      sentimenHistoris: 85,
      konsistensiKonten: 84,
      estimasiTarif: Number(estimasiTarif) || 15000000,
      overrides: {},
      kampanye: {
        selected: false,
        status: 'Briefing',
        deliverable: '2 Konten Edukasi Utama + 2 Stories',
        targetTayang: '10 Jan 2027',
        impresiAktual: 0,
        interaksiAktual: 0,
        sentimenPositif: 0,
        kepatuhanPesan: 0,
        biayaEstimasi: Number(estimasiTarif) || 15000000,
        catatanMonitoring: '',
      },
    };

    onAdd(newCandidate);
    setNama('');
    setHandle('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-add-candidate-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="modal-add-candidate-title" className="font-display font-semibold text-base text-slate-900">
            Tambah Kandidat Influencer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="h-9 w-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ardiansyah Putra"
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Handle Akun
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@ardiansyah.id"
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-blue-700"
              >
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube">YouTube</option>
                <option value="X">X</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Jumlah Pengikut
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={pengikut}
                onChange={(e) => setPengikut(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Engagement Rate (%)
              </label>
              <input
                type="number"
                min={0.1}
                max={25}
                step={0.1}
                value={engagementRate}
                onChange={(e) => setEngagementRate(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Topik Utama</label>
              <select
                value={topikUtama}
                onChange={(e) => setTopikUtama(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-blue-700"
              >
                {TOPIC_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Segmen Audiens Dominan
              </label>
              <select
                value={segmen}
                onChange={(e) => setSegmen(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-blue-700"
              >
                {AUDIENCE_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Skor Nilai Merek (0–100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={skorNilaiMerek}
                onChange={(e) => setSkorNilaiMerek(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Kualitas Interaksi (0–100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={kualitasInteraksi}
                onChange={(e) => setKualitasInteraksi(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Estimasi Tarif (IDR)
              </label>
              <input
                type="number"
                min={1000000}
                step={500000}
                value={estimasiTarif}
                onChange={(e) => setEstimasiTarif(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Wilayah Audiens Dominan
            </label>
            <input
              type="text"
              value={lokasiDominan}
              onChange={(e) => setLokasiDominan(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={risikoReputasi}
                onChange={(e) => setRisikoReputasi(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <span>Terdapat catatan risiko reputasi atau kontroversi publik</span>
            </label>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Rekam Jejak Reputasi
              </label>
              <textarea
                rows={2}
                value={catatanReputasi}
                onChange={(e) => setCatatanReputasi(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Simpan & Evaluasi Alur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
