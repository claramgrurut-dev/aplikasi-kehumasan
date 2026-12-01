export type SocialPlatform = 'Instagram' | 'TikTok' | 'YouTube' | 'X';

export type PipelineStageId =
  | 'flowchart'
  | 'criteria'
  | 'collection'
  | 'gate_reputation'
  | 'gate_alignment'
  | 'gate_engagement'
  | 'scoring_tier'
  | 'monitoring'
  | 'report';

export type RoutingOutcome =
  | 'rejected'      // Ditolak / Diarsipkan (Gate 1: Ya ada risiko)
  | 'reserve'       // Masuk Daftar Cadangan (Gate 2: Tidak sesuai target/nilai)
  | 'reevaluate'    // Dievaluasi Ulang (Gate 3: ER / kualitas interaksi kurang)
  | 'qualified';    // Lolos seluruh gerbang -> Hitung Skor & Tier

export type InfluencerTier = 'Tier Utama' | 'Tier Strategis' | 'Tier Komunitas';

export type CampaignTaskStatus =
  | 'Briefing'
  | 'Draf Konten'
  | 'Review Humas'
  | 'Tayang'
  | 'Selesai';

export interface CampaignCriteria {
  namaKampanye: string;
  instansi: string;
  targetAudiens: string[];
  topikUtama: string;
  minEngagementRate: number;
  minKualitasInteraksi: number;
  periode: string;
  anggaranTotal: number;
}

export interface ScoringWeights {
  engagementRate: number;
  interactionQuality: number;
  audienceBrandFit: number;
  reachConsistency: number;
}

export interface ManualOverrides {
  reputationCleared?: boolean;
  reputationFlagged?: boolean;
  alignmentApproved?: boolean;
  alignmentDeferred?: boolean;
  engagementApproved?: boolean;
}

export interface CampaignExecutionData {
  selected: boolean;
  status: CampaignTaskStatus;
  deliverable: string;
  targetTayang: string;
  impresiAktual: number;
  interaksiAktual: number;
  sentimenPositif: number;
  kepatuhanPesan: number;
  biayaEstimasi: number;
  catatanMonitoring: string;
}

export interface InfluencerCandidate {
  id: string;
  nama: string;
  handle: string;
  platform: SocialPlatform;
  avatarUrl?: string;
  pengikut: number;
  engagementRate: number;
  avgLikes: number;
  avgComments: number;
  avgShares: number;
  topik: string[];
  segmenAudiens: string[];
  lokasiDominan: string;
  /** Gate 1: Risiko reputasi / kontroversi */
  risikoReputasi: boolean;
  catatanReputasi: string;
  /** Gate 2: Kesesuaian target publik & nilai merek (0-100) */
  skorNilaiMerek: number;
  catatanKesesuaian: string;
  /** Gate 3: Kualitas interaksi (autentisitas komentar, rasio bot rendah, 0-100) */
  kualitasInteraksi: number;
  rasioBotPersen: number;
  sentimenHistoris: number;
  konsistensiKonten: number;
  estimasiTarif: number;
  /** Manual PR officer adjustments */
  overrides: ManualOverrides;
  /** Campaign execution tracking */
  kampanye: CampaignExecutionData;
}

export interface EvaluatedCandidate extends InfluencerCandidate {
  gate1Passed: boolean;
  gate2Passed: boolean;
  gate3Passed: boolean;
  outcome: RoutingOutcome;
  outcomeReason: string;
  audienceMatchScore: number;
  topicMatch: boolean;
  subScores: {
    erScore: number;
    qualityScore: number;
    fitScore: number;
    reachScore: number;
  };
  influenceScore: number;
  tier: InfluencerTier | null;
}
