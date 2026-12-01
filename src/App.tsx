import { useMemo, useState } from 'react';
import { BarChart3, Filter, Plus } from 'lucide-react';
import { AddCandidateModal } from './components/AddCandidateModal';
import { TabMonitoringReport } from './components/TabMonitoringReport';
import { TabSelectionScoring } from './components/TabSelectionScoring';
import { DEFAULT_WEIGHTS, INITIAL_CANDIDATES, INITIAL_CRITERIA } from './data/initialData';
import {
  CampaignCriteria,
  CampaignExecutionData,
  InfluencerCandidate,
  ManualOverrides,
  ScoringWeights,
} from './types/influencer';
import { evaluateCandidate } from './utils/pipelineEngine';

type WorkspaceTab = 'selection' | 'monitoring';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('selection');
  const [criteria, setCriteria] = useState<CampaignCriteria>(INITIAL_CRITERIA);
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [candidates, setCandidates] = useState<InfluencerCandidate[]>(INITIAL_CANDIDATES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const evaluated = useMemo(
    () => candidates.map((c) => evaluateCandidate(c, criteria, weights)),
    [candidates, criteria, weights]
  );

  const qualifiedCount = evaluated.filter((c) => c.outcome === 'qualified').length;
  const activeCount = evaluated.filter(
    (c) => c.outcome === 'qualified' && c.kampanye.selected
  ).length;

  const handleAddCandidate = (candidate: InfluencerCandidate) => {
    setCandidates((prev) => [candidate, ...prev]);
    setActiveTab('selection');
  };

  const handleRemoveCandidate = (id: string) => {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUpdateOverride = (id: string, overrides: ManualOverrides) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, overrides } : c)));
  };

  const handleUpdateCandidateMetrics = (
    id: string,
    engagementRate: number,
    kualitasInteraksi: number
  ) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              engagementRate,
              kualitasInteraksi,
              rasioBotPersen: 3.0,
            }
          : c
      )
    );
  };

  const handleToggleCampaignSelect = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              kampanye: { ...c.kampanye, selected: !c.kampanye.selected },
            }
          : c
      )
    );
  };

  const handleUpdateExecution = (id: string, data: Partial<CampaignExecutionData>) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              kampanye: { ...c.kampanye, ...data },
            }
          : c
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('selection');
            }}
            className="font-display font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Pranata Humas
          </a>

          {/* Primary Two-Tab Navigation */}
          <nav
            aria-label="Bagian utama aplikasi"
            className="hidden md:flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setActiveTab('selection')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'selection'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>1. Seleksi Influencer</span>
              <span className="font-mono text-slate-500 tabular-nums">({qualifiedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('monitoring')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'monitoring'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>2. Pemantauan & Laporan Kampanye</span>
              <span className="font-mono text-slate-500 tabular-nums">({activeCount})</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Kandidat
          </button>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden border-t border-slate-200 px-4 py-2 bg-slate-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('selection')}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg text-center transition-colors whitespace-nowrap ${
              activeTab === 'selection'
                ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            1. Seleksi Influencer ({qualifiedCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('monitoring')}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg text-center transition-colors whitespace-nowrap ${
              activeTab === 'monitoring'
                ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            2. Pemantauan & Laporan ({activeCount})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'selection' ? (
          <TabSelectionScoring
            criteria={criteria}
            weights={weights}
            evaluated={evaluated}
            onChangeCriteria={setCriteria}
            onChangeWeights={setWeights}
            onUpdateOverride={handleUpdateOverride}
            onUpdateCandidateMetrics={handleUpdateCandidateMetrics}
            onToggleCampaignSelect={handleToggleCampaignSelect}
            onRemoveCandidate={handleRemoveCandidate}
            onGoToMonitoring={() => setActiveTab('monitoring')}
          />
        ) : (
          <TabMonitoringReport
            criteria={criteria}
            evaluated={evaluated}
            onUpdateExecution={handleUpdateExecution}
            onBackToSelection={() => setActiveTab('selection')}
          />
        )}
      </main>

      <AddCandidateModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCandidate}
      />
    </div>
  );
}
