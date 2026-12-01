import { ArrowLeft, CheckCircle2, Clock, Download, Printer, Radio } from 'lucide-react';
import {
  CampaignCriteria,
  CampaignExecutionData,
  CampaignTaskStatus,
  EvaluatedCandidate,
} from '../types/influencer';
import { formatFollowers, formatRupiah } from '../utils/pipelineEngine';
import { CandidateAvatar } from './CandidateAvatar';

interface TabMonitoringReportProps {
  criteria: CampaignCriteria;
  evaluated: EvaluatedCandidate[];
  onUpdateExecution: (id: string, data: Partial<CampaignExecutionData>) => void;
  onBackToSelection: () => void;
}

const STATUS_STEPS: CampaignTaskStatus[] = [
  'Briefing',
  'Draf Konten',
  'Review Humas',
  'Tayang',
  'Selesai',
];

export function TabMonitoringReport({
  criteria,
  evaluated,
  onUpdateExecution,
  onBackToSelection,
}: TabMonitoringReportProps) {
  const totalCandidates = evaluated.length;
  const rejected = evaluated.filter((c) => c.outcome === 'rejected');
  const reserve = evaluated.filter((c) => c.outcome === 'reserve');
  const reevaluate = evaluated.filter((c) => c.outcome === 'reevaluate');
  const qualified = evaluated.filter((c) => c.outcome === 'qualified');
  const active = qualified.filter((c) => c.kampanye.selected);

  const totalReach = active.reduce((s, c) => s + c.kampanye.impresiAktual, 0);
  const totalInteractions = active.reduce((s, c) => s + c.kampanye.interaksiAktual, 0);
  const totalBiaya = active.reduce((s, c) => s + c.estimasiTarif, 0);
  const costPerEngagement = totalInteractions > 0 ? Math.round(totalBiaya / totalInteractions) : 0;
  const effectiveER = totalReach > 0 ? (totalInteractions / totalReach) * 100 : 0;

  const liveWithSentiment = active.filter((c) => c.kampanye.sentimenPositif > 0);
  const avgSentiment =
    liveWithSentiment.length > 0
      ? Math.round(
          liveWithSentiment.reduce((s, c) => s + c.kampanye.sentimenPositif, 0) /
            liveWithSentiment.length
        )
      : 0;

  const liveWithCompliance = active.filter((c) => c.kampanye.kepatuhanPesan > 0);
  const avgCompliance =
    liveWithCompliance.length > 0
      ? Math.round(
          liveWithCompliance.reduce((s, c) => s + c.kampanye.kepatuhanPesan, 0) /
            liveWithCompliance.length
        )
      : 0;

  const topPerformer = [...active].sort(
    (a, b) => b.kampanye.interaksiAktual - a.kampanye.interaksiAktual
  )[0];

  const maxReachItem = Math.max(1, ...active.map((c) => c.kampanye.impresiAktual));

  const handleExportCsv = () => {
    const headers = [
      'Nama',
      'Handle',
      'Platform',
      'Pengikut',
      'Risiko Reputasi',
      'Engagement Rate (%)',
      'Status Seleksi',
      'Skor Pengaruh',
      'Tier',
      'Status Kampanye',
      'Reach Aktual',
      'Interaksi Aktual',
      'Sentimen Positif (%)',
      'Estimasi Tarif (IDR)',
    ];

    const rows = evaluated.map((c) => [
      `"${c.nama}"`,
      c.handle,
      c.platform,
      c.pengikut,
      c.gate1Passed ? 'Aman' : 'Ditolak (Risiko)',
      c.engagementRate.toFixed(1),
      c.outcome,
      c.influenceScore,
      c.tier ?? '-',
      c.kampanye.selected ? c.kampanye.status : 'Tidak dipilih',
      c.kampanye.impresiAktual,
      c.kampanye.interaksiAktual,
      c.kampanye.sentimenPositif,
      c.estimasiTarif,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'laporan_akhir_pr_influencer.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & Export Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display font-semibold text-xl text-slate-900">
            Pemantauan & Laporan Kampanye
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {criteria.namaKampanye} · {criteria.instansi} · {criteria.periode}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor Laporan CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak Ringkasan PR
          </button>
        </div>
      </div>

      {/* 4-Column Metric Strip: Sentimen Publik, Reach, Interaksi, Efisiensi */}
      <section aria-label="Metrik utama kampanye" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Sentimen Publik Positif</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {avgSentiment}%
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Kepatuhan pesan {avgCompliance}%
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Reach Kampanye</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalReach.toLocaleString('id-ID')}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Dari {active.length} influencer aktif
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Interaksi Publik & ER Efektif</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalInteractions.toLocaleString('id-ID')}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            ER efektif {effectiveER.toFixed(2)}%
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Biaya per Interaksi (CPE)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
            {costPerEngagement > 0 ? formatRupiah(costPerEngagement) : 'Rp 0'}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Alokasi {formatRupiah(totalBiaya)}
          </div>
        </div>
      </section>

      {/* Pemantauan Reach & Sentimen per Influencer */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-semibold text-base text-slate-900">
              Pemantauan Reach & Sentimen per Influencer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau progres tayang dan perbarui capaian reach, interaksi, serta sentimen komentar publik.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToSelection}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 no-print"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ubah Pilihan Seleksi
          </button>
        </div>

        {active.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              Belum ada influencer yang dipilih dari bagian Seleksi Influencer.
            </p>
            <button
              type="button"
              onClick={onBackToSelection}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Pilih Influencer Sekarang
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {active.map((item) => {
              const reachRatio = Math.round((item.kampanye.impresiAktual / maxReachItem) * 100);
              return (
                <div key={item.id} className="p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <CandidateAvatar nama={item.nama} avatarUrl={item.avatarUrl} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-semibold text-sm text-slate-900">
                            {item.nama}
                          </span>
                          <span className="text-xs text-slate-500">
                            {item.handle} · {item.platform} · {item.tier}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-600">
                          Deliverable: {item.kampanye.deliverable} · Jadwal: {item.kampanye.targetTayang}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {item.kampanye.status === 'Selesai' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                      ) : item.kampanye.status === 'Tayang' ? (
                        <Radio className="h-4 w-4 text-blue-700 shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                      )}
                      <select
                        aria-label={`Status kampanye ${item.nama}`}
                        value={item.kampanye.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as CampaignTaskStatus;
                          const isLive = nextStatus === 'Tayang' || nextStatus === 'Selesai';
                          onUpdateExecution(item.id, {
                            status: nextStatus,
                            impresiAktual:
                              isLive && item.kampanye.impresiAktual === 0
                                ? Math.round(item.pengikut * 1.15)
                                : item.kampanye.impresiAktual,
                            interaksiAktual:
                              isLive && item.kampanye.interaksiAktual === 0
                                ? Math.round((item.pengikut * 1.15 * item.engagementRate) / 100)
                                : item.kampanye.interaksiAktual,
                            sentimenPositif:
                              isLive && item.kampanye.sentimenPositif === 0
                                ? item.sentimenHistoris
                                : item.kampanye.sentimenPositif,
                            kepatuhanPesan:
                              isLive && item.kampanye.kepatuhanPesan === 0
                                ? 94
                                : item.kampanye.kepatuhanPesan,
                          });
                        }}
                        className="h-9 px-3 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                      >
                        {STATUS_STEPS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Clean visual Reach & Sentiment bar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600">Kontribusi Reach</span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          {item.kampanye.impresiAktual.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-700 rounded-full"
                          style={{ width: `${reachRatio}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600">Sentimen Publik Positif</span>
                        <span className="font-mono font-medium text-emerald-700 tabular-nums">
                          {item.kampanye.sentimenPositif}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${item.kampanye.sentimenPositif}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Editable metric inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Reach / Impresi</label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={item.kampanye.impresiAktual}
                        onChange={(e) =>
                          onUpdateExecution(item.id, { impresiAktual: Number(e.target.value) || 0 })
                        }
                        className="w-full h-9 px-3 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Interaksi Aktual</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={item.kampanye.interaksiAktual}
                        onChange={(e) =>
                          onUpdateExecution(item.id, {
                            interaksiAktual: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full h-9 px-3 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Sentimen Positif (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={item.kampanye.sentimenPositif}
                        onChange={(e) =>
                          onUpdateExecution(item.id, {
                            sentimenPositif: Math.min(100, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full h-9 px-3 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Catatan Evaluasi</label>
                      <input
                        type="text"
                        value={item.kampanye.catatanMonitoring}
                        placeholder="Catatan komentar publik..."
                        onChange={(e) =>
                          onUpdateExecution(item.id, { catatanMonitoring: e.target.value })
                        }
                        className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ringkasan Laporan Akhir PR */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Ringkasan Seleksi & Penyaluran Kandidat
          </h2>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-700">Total Kandidat Terkumpul</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {totalCandidates}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-red-700 font-medium">Ditolak (Risiko Reputasi)</span>
              <span className="font-mono font-semibold text-red-700 tabular-nums">
                {rejected.length}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-amber-700">Daftar Cadangan (Relevansi Audiens)</span>
              <span className="font-mono font-semibold text-amber-700 tabular-nums">
                {reserve.length}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-amber-700">Dievaluasi Ulang (Kualitas & ER)</span>
              <span className="font-mono font-semibold text-amber-700 tabular-nums">
                {reevaluate.length}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-emerald-700 font-medium">Lolos & Aktif Kampanye</span>
              <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                {active.length} / {qualified.length}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Ringkasan Laporan Akhir PR
          </h2>

          {topPerformer && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Performa Tertinggi Kampanye</div>
              <div className="mt-0.5 font-display font-semibold text-sm text-slate-900">
                {topPerformer.nama} ({topPerformer.handle}) · {topPerformer.tier}
              </div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                Reach {topPerformer.kampanye.impresiAktual.toLocaleString('id-ID')} · Interaksi{' '}
                {topPerformer.kampanye.interaksiAktual.toLocaleString('id-ID')} · Sentimen Positif{' '}
                {topPerformer.kampanye.sentimenPositif}% · Pengikut{' '}
                {formatFollowers(topPerformer.pengikut)}
              </div>
            </div>
          )}

          <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <p>
              <strong>1. Mitigasi Risiko Reputasi:</strong> Sebanyak {rejected.length} kandidat ditolak pada penyaringan awal karena berpotensi mengganggu kredibilitas pesan publik instansi.
            </p>
            <p>
              <strong>2. Penerimaan & Sentimen Publik:</strong> Kampanye menjangkau total{' '}
              <span className="font-mono tabular-nums">{totalReach.toLocaleString('id-ID')}</span>{' '}
              reach dengan sentimen publik positif rata-rata{' '}
              <span className="font-mono tabular-nums">{avgSentiment}%</span> dan kepatuhan pesan{' '}
              <span className="font-mono tabular-nums">{avgCompliance}%</span>.
            </p>
            <p>
              <strong>3. Rekomendasi Lanjutan:</strong> {reserve.length} kandidat pada Daftar Cadangan dapat dialokasikan untuk topik lanjutan, sementara {reevaluate.length} kandidat pada jalur evaluasi ulang perlu audit keaslian komentar sebelum dikontrak.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
