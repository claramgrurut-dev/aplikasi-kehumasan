import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  CheckSquare,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Trash2,
} from 'lucide-react';
import {
  AUDIENCE_OPTIONS,
  DEFAULT_WEIGHTS,
  INITIAL_CRITERIA,
  TOPIC_OPTIONS,
} from '../data/initialData';
import {
  CampaignCriteria,
  EvaluatedCandidate,
  ManualOverrides,
  RoutingOutcome,
  ScoringWeights,
} from '../types/influencer';
import { formatFollowers, formatRupiah } from '../utils/pipelineEngine';
import { CandidateAvatar } from './CandidateAvatar';

interface TabSelectionScoringProps {
  criteria: CampaignCriteria;
  weights: ScoringWeights;
  evaluated: EvaluatedCandidate[];
  onChangeCriteria: (updated: CampaignCriteria) => void;
  onChangeWeights: (updated: ScoringWeights) => void;
  onUpdateOverride: (id: string, overrides: ManualOverrides) => void;
  onUpdateCandidateMetrics: (id: string, er: number, quality: number) => void;
  onToggleCampaignSelect: (id: string) => void;
  onRemoveCandidate: (id: string) => void;
  onGoToMonitoring: () => void;
}

type OutcomeFilter = 'all' | RoutingOutcome;

export function TabSelectionScoring({
  criteria,
  weights,
  evaluated,
  onChangeCriteria,
  onChangeWeights,
  onUpdateOverride,
  onUpdateCandidateMetrics,
  onToggleCampaignSelect,
  onRemoveCandidate,
  onGoToMonitoring,
}: TabSelectionScoringProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('Semua');
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(evaluated[0]?.id ?? null);
  const [showWeightsEditor, setShowWeightsEditor] = useState(false);

  const counts = useMemo(() => {
    return {
      total: evaluated.length,
      rejected: evaluated.filter((c) => c.outcome === 'rejected').length,
      reserve: evaluated.filter((c) => c.outcome === 'reserve').length,
      reevaluate: evaluated.filter((c) => c.outcome === 'reevaluate').length,
      qualified: evaluated.filter((c) => c.outcome === 'qualified').length,
      selectedForCampaign: evaluated.filter((c) => c.outcome === 'qualified' && c.kampanye.selected)
        .length,
    };
  }, [evaluated]);

  const filtered = useMemo(() => {
    return evaluated
      .filter((item) => {
        const q = searchQuery.toLowerCase();
        const matchSearch =
          item.nama.toLowerCase().includes(q) ||
          item.handle.toLowerCase().includes(q) ||
          item.lokasiDominan.toLowerCase().includes(q);
        const matchPlatform = platformFilter === 'Semua' || item.platform === platformFilter;
        const matchOutcome = outcomeFilter === 'all' || item.outcome === outcomeFilter;
        return matchSearch && matchPlatform && matchOutcome;
      })
      .sort((a, b) => {
        if (a.outcome === 'qualified' && b.outcome !== 'qualified') return -1;
        if (a.outcome !== 'qualified' && b.outcome === 'qualified') return 1;
        return b.influenceScore - a.influenceScore;
      });
  }, [evaluated, searchQuery, platformFilter, outcomeFilter]);

  const activeCandidate = useMemo(
    () => evaluated.find((c) => c.id === selectedId) ?? filtered[0] ?? null,
    [evaluated, selectedId, filtered]
  );

  const toggleAudience = (segmen: string) => {
    const exists = criteria.targetAudiens.includes(segmen);
    const next = exists
      ? criteria.targetAudiens.filter((a) => a !== segmen)
      : [...criteria.targetAudiens, segmen];
    if (next.length === 0) return;
    onChangeCriteria({ ...criteria, targetAudiens: next });
  };

  return (
    <div className="space-y-8">
      {/* Bagian 1: Form Input Kriteria (Target Audiens, Topik, Minimal ER) */}
      <section
        aria-labelledby="section-criteria-title"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 id="section-criteria-title" className="font-display font-semibold text-xl text-slate-900">
              Seleksi Influencer & Kriteria Kampanye
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Atur target audiens, topik, dan minimal Engagement Rate untuk menyaring kandidat berdasarkan risiko reputasi, relevansi audiens, dan kualitas interaksi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeCriteria(INITIAL_CRITERIA)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Atur Ulang Baku
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom 1: Target Audiens */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-700">Target Audiens</label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {criteria.targetAudiens.length} segmen
              </span>
            </div>
            <div className="space-y-1.5">
              {AUDIENCE_OPTIONS.map((segmen) => {
                const active = criteria.targetAudiens.includes(segmen);
                return (
                  <button
                    key={segmen}
                    type="button"
                    onClick={() => toggleAudience(segmen)}
                    className={`w-full h-8 px-3 rounded-lg border text-left text-xs font-medium transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-blue-50 border-blue-700 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{segmen}</span>
                    <span className="font-mono text-xs shrink-0 ml-2">
                      {active ? 'Dipilih' : '+'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kolom 2: Topik & Nama Kampanye */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Topik Kampanye
              </label>
              <select
                value={criteria.topikUtama}
                onChange={(e) => onChangeCriteria({ ...criteria, topikUtama: e.target.value })}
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
                Nama Kampanye Kehumasan
              </label>
              <input
                type="text"
                value={criteria.namaKampanye}
                onChange={(e) => onChangeCriteria({ ...criteria, namaKampanye: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          {/* Kolom 3: Minimal ER & Kualitas Interaksi */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Minimal Engagement Rate (ER)
                </label>
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                  {criteria.minEngagementRate.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={7.5}
                step={0.1}
                value={criteria.minEngagementRate}
                onChange={(e) =>
                  onChangeCriteria({ ...criteria, minEngagementRate: Number(e.target.value) })
                }
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                <span>1.0%</span>
                <span>4.0%</span>
                <span>7.5%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Minimal Kualitas Interaksi
                </label>
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                  {criteria.minKualitasInteraksi}/100
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={95}
                step={1}
                value={criteria.minKualitasInteraksi}
                onChange={(e) =>
                  onChangeCriteria({ ...criteria, minKualitasInteraksi: Number(e.target.value) })
                }
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                <span>50</span>
                <span>72</span>
                <span>95</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Status Filter 3 Gerbang & Skor Tier */}
      <section
        aria-label="Status filter seleksi influencer"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        <button
          type="button"
          onClick={() => setOutcomeFilter('all')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            outcomeFilter === 'all'
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-900'
          }`}
        >
          <div className={`text-xs ${outcomeFilter === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
            Semua Kandidat
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{counts.total}</div>
        </button>

        <button
          type="button"
          onClick={() => setOutcomeFilter('rejected')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            outcomeFilter === 'rejected'
              ? 'bg-red-600 border-red-600 text-white'
              : 'bg-red-50/70 border-red-300 hover:border-red-500 text-red-950'
          }`}
        >
          <div
            className={`text-xs flex items-center gap-1.5 font-semibold ${
              outcomeFilter === 'rejected' ? 'text-white' : 'text-red-700'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>Risiko Reputasi (Ditolak)</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{counts.rejected}</div>
        </button>

        <button
          type="button"
          onClick={() => setOutcomeFilter('reserve')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            outcomeFilter === 'reserve'
              ? 'bg-amber-700 border-amber-700 text-white'
              : 'bg-white border-slate-200 hover:border-amber-400 text-slate-900'
          }`}
        >
          <div
            className={`text-xs flex items-center gap-1.5 font-medium ${
              outcomeFilter === 'reserve' ? 'text-amber-100' : 'text-amber-700'
            }`}
          >
            <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Relevansi (Cadangan)</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{counts.reserve}</div>
        </button>

        <button
          type="button"
          onClick={() => setOutcomeFilter('reevaluate')}
          className={`text-left p-4 rounded-xl border transition-colors ${
            outcomeFilter === 'reevaluate'
              ? 'bg-amber-700 border-amber-700 text-white'
              : 'bg-white border-slate-200 hover:border-amber-400 text-slate-900'
          }`}
        >
          <div
            className={`text-xs flex items-center gap-1.5 font-medium ${
              outcomeFilter === 'reevaluate' ? 'text-amber-100' : 'text-amber-700'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            <span>Kualitas ER (Evaluasi)</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">
            {counts.reevaluate}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOutcomeFilter('qualified')}
          className={`col-span-2 sm:col-span-1 text-left p-4 rounded-xl border transition-colors ${
            outcomeFilter === 'qualified'
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : 'bg-white border-emerald-200 hover:border-emerald-400 text-slate-900'
          }`}
        >
          <div
            className={`text-xs flex items-center gap-1.5 font-medium ${
              outcomeFilter === 'qualified' ? 'text-emerald-100' : 'text-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Lolos Skor & Tier</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{counts.qualified}</div>
        </button>
      </section>

      {/* Tabel Hasil Seleksi + Rincian Kandidat */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kandidat atau handle..."
                className="h-9 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-lg w-60 focus:outline-none focus:border-blue-700"
              />
            </div>

            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              aria-label="Filter platform"
              className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            >
              <option value="Semua">Semua Platform</option>
              <option value="Instagram">Instagram</option>
              <option value="TikTok">TikTok</option>
              <option value="YouTube">YouTube</option>
              <option value="X">X</option>
            </select>

            <button
              type="button"
              onClick={() => setShowWeightsEditor((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border transition-colors ${
                showWeightsEditor
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Bobot Skor Pengaruh
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToMonitoring}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Lanjut ke Pemantauan & Laporan ({counts.selectedForCampaign})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {showWeightsEditor && (
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="text-xs font-semibold text-slate-900">
                Bobot Perhitungan Skor Pengaruh
              </div>
              <button
                type="button"
                onClick={() => onChangeWeights(DEFAULT_WEIGHTS)}
                className="text-xs font-medium text-blue-700 hover:text-blue-800"
              >
                Reset Baku (35 / 25 / 25 / 15)
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <WeightControl
                label="Engagement Rate"
                value={weights.engagementRate}
                onChange={(v) => onChangeWeights({ ...weights, engagementRate: v })}
              />
              <WeightControl
                label="Kualitas Interaksi"
                value={weights.interactionQuality}
                onChange={(v) => onChangeWeights({ ...weights, interactionQuality: v })}
              />
              <WeightControl
                label="Relevansi Audiens & Merek"
                value={weights.audienceBrandFit}
                onChange={(v) => onChangeWeights({ ...weights, audienceBrandFit: v })}
              />
              <WeightControl
                label="Jangkauan & Konsistensi"
                value={weights.reachConsistency}
                onChange={(v) => onChangeWeights({ ...weights, reachConsistency: v })}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Tabel Kandidat */}
          <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-medium text-slate-800">
                  Tidak ada kandidat yang sesuai filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPlatformFilter('Semua');
                    setOutcomeFilter('all');
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  Tampilkan Semua Kandidat
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-3 px-4">Pilih</th>
                      <th className="py-3 px-3">Kandidat</th>
                      <th className="py-3 px-3">Risiko Reputasi</th>
                      <th className="py-3 px-3">Relevansi Audiens</th>
                      <th className="py-3 px-3">Kualitas Interaksi</th>
                      <th className="py-3 px-4 text-right">Skor & Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filtered.map((item) => {
                      const isSelectedRow = activeCandidate?.id === item.id;
                      const isRisk = !item.gate1Passed;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={`cursor-pointer transition-colors ${
                            isRisk
                              ? isSelectedRow
                                ? 'bg-red-50'
                                : 'bg-red-50/40 hover:bg-red-50/80'
                              : isSelectedRow
                                ? 'bg-blue-50/60'
                                : 'hover:bg-slate-50'
                          }`}
                        >
                          <td
                            className="py-3 px-4"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (item.outcome === 'qualified') {
                                onToggleCampaignSelect(item.id);
                              }
                            }}
                          >
                            {item.outcome === 'qualified' ? (
                              <button
                                type="button"
                                aria-label={`Pilih ${item.nama} untuk kampanye`}
                                className="text-blue-700 hover:text-blue-800 flex items-center justify-center"
                              >
                                {item.kampanye.selected ? (
                                  <CheckSquare className="h-4 w-4" />
                                ) : (
                                  <Square className="h-4 w-4 text-slate-400" />
                                )}
                              </button>
                            ) : (
                              <span className="text-slate-300 font-mono text-xs">—</span>
                            )}
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <CandidateAvatar
                                nama={item.nama}
                                avatarUrl={item.avatarUrl}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="font-medium text-slate-900 truncate">
                                  {item.nama}
                                </div>
                                <div className="text-xs text-slate-500 truncate">
                                  {item.platform} · {formatFollowers(item.pengikut)}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Gate 1: Risiko Reputasi (Merah tegas untuk ditolak) */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            {isRisk ? (
                              <div className="inline-flex items-center gap-2">
                                <span className="h-6 w-6 rounded-md bg-red-600 text-white flex items-center justify-center shrink-0">
                                  <ShieldAlert className="h-3.5 w-3.5" />
                                </span>
                                <span className="text-xs font-semibold text-red-700">
                                  Ditolak (Risiko)
                                </span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <span className="h-6 w-6 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                </span>
                                <span className="text-xs font-medium text-emerald-700">Aman</span>
                              </div>
                            )}
                          </td>

                          {/* Gate 2: Relevansi Audiens & Nilai Merek */}
                          <td className="py-3 px-3 whitespace-nowrap text-xs">
                            {!item.gate1Passed ? (
                              <span className="text-slate-400">Diarsipkan</span>
                            ) : item.gate2Passed ? (
                              <div>
                                <div className="font-medium text-emerald-700">Sesuai</div>
                                <div className="text-slate-500 font-mono tabular-nums">
                                  Nilai {item.skorNilaiMerek}/100
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="font-medium text-amber-700">Cadangan</div>
                                <div className="text-slate-500 font-mono tabular-nums">
                                  Nilai {item.skorNilaiMerek}/100
                                </div>
                              </div>
                            )}
                          </td>

                          {/* Gate 3: Kualitas Interaksi & ER */}
                          <td className="py-3 px-3 whitespace-nowrap text-xs">
                            {!item.gate1Passed || !item.gate2Passed ? (
                              <span className="font-mono text-slate-400 tabular-nums">
                                ER {item.engagementRate.toFixed(1)}%
                              </span>
                            ) : item.gate3Passed ? (
                              <div>
                                <div className="font-medium text-emerald-700 font-mono tabular-nums">
                                  ER {item.engagementRate.toFixed(1)}%
                                </div>
                                <div className="text-slate-500 font-mono tabular-nums">
                                  Kualitas {item.kualitasInteraksi}/100
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="font-medium text-amber-700">Evaluasi Ulang</div>
                                <div className="text-slate-500 font-mono tabular-nums">
                                  ER {item.engagementRate.toFixed(1)}% · {item.kualitasInteraksi}
                                </div>
                              </div>
                            )}
                          </td>

                          {/* Skor Pengaruh & Tier */}
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {item.outcome === 'qualified' ? (
                              <div>
                                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                                  {item.influenceScore}
                                </span>
                                <div className="text-xs font-medium text-slate-700">{item.tier}</div>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Panel Rincian Kandidat */}
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            {activeCandidate ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CandidateAvatar
                      nama={activeCandidate.nama}
                      avatarUrl={activeCandidate.avatarUrl}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display font-semibold text-base text-slate-900 truncate">
                        {activeCandidate.nama}
                      </h2>
                      <div className="text-xs text-slate-500">
                        {activeCandidate.handle} · {activeCandidate.platform}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveCandidate(activeCandidate.id)}
                    aria-label={`Hapus ${activeCandidate.nama}`}
                    className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Kotak Status Risiko Reputasi */}
                <div
                  className={`p-3.5 rounded-lg border ${
                    !activeCandidate.gate1Passed
                      ? 'bg-red-50 border-red-300 text-red-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {!activeCandidate.gate1Passed ? (
                      <>
                        <ShieldAlert className="h-4 w-4 text-red-700 shrink-0" />
                        <span>Ditolak: Terdeteksi Risiko Reputasi</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                        <span>Risiko Reputasi: Aman / Bersih</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                    {activeCandidate.catatanReputasi}
                  </p>
                </div>

                {/* Rincian 3 Gerbang & Skor */}
                <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600">Relevansi Audiens</span>
                    <span className="font-medium text-slate-900 text-right">
                      {activeCandidate.segmenAudiens.join(', ')}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600">Kesesuaian Topik</span>
                    <span
                      className={`font-medium ${
                        activeCandidate.topicMatch ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {activeCandidate.topicMatch ? 'Selaras' : 'Di luar topik utama'}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600">Kualitas Interaksi & Bot</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {activeCandidate.kualitasInteraksi}/100 · Bot {activeCandidate.rasioBotPersen}%
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600">Estimasi Tarif</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {formatRupiah(activeCandidate.estimasiTarif)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeCandidate.outcomeReason}
                </p>

                {/* Tombol Aksi */}
                <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2">
                  {activeCandidate.outcome === 'rejected' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOverride(activeCandidate.id, {
                          ...activeCandidate.overrides,
                          reputationCleared: true,
                          reputationFlagged: false,
                        })
                      }
                      className="w-full py-2 px-3 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      Pulihkan Setelah Klarifikasi Reputasi
                    </button>
                  )}

                  {activeCandidate.outcome === 'reserve' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOverride(activeCandidate.id, {
                          ...activeCandidate.overrides,
                          alignmentApproved: true,
                          alignmentDeferred: false,
                        })
                      }
                      className="w-full py-2 px-3 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      Promosikan dari Daftar Cadangan
                    </button>
                  )}

                  {activeCandidate.outcome === 'reevaluate' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCandidateMetrics(
                          activeCandidate.id,
                          Number((criteria.minEngagementRate + 0.3).toFixed(1)),
                          Math.max(
                            activeCandidate.kualitasInteraksi,
                            criteria.minKualitasInteraksi + 5
                          )
                        )
                      }
                      className="w-full py-2 px-3 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      Perbarui Data Audit ER & Loloskan
                    </button>
                  )}

                  {activeCandidate.outcome === 'qualified' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleCampaignSelect(activeCandidate.id)}
                        className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-colors ${
                          activeCandidate.kampanye.selected
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {activeCandidate.kampanye.selected
                          ? 'Terpilih di Kampanye'
                          : 'Pilih untuk Kampanye'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOverride(activeCandidate.id, {
                            ...activeCandidate.overrides,
                            reputationFlagged: true,
                            reputationCleared: false,
                          })
                        }
                        className="py-2 px-3 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Tandai Risiko
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Pilih kandidat untuk melihat detail seleksi.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function WeightControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">{value}%</span>
      </div>
      <input
        type="range"
        min={5}
        max={60}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-700 cursor-pointer"
      />
    </div>
  );
}
