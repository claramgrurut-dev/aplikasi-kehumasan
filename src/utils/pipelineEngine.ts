import {
  CampaignCriteria,
  EvaluatedCandidate,
  InfluencerCandidate,
  InfluencerTier,
  RoutingOutcome,
  ScoringWeights,
} from '../types/influencer';

export function formatFollowers(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace('.0', '')} jt`;
  }
  if (count >= 1_000) {
    return `${Math.round(count / 1_000)} rb`;
  }
  return count.toString();
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function evaluateCandidate(
  candidate: InfluencerCandidate,
  criteria: CampaignCriteria,
  weights: ScoringWeights
): EvaluatedCandidate {
  // Gate 1: Cek Risiko Reputasi / Kontroversi
  const hasRisk = candidate.overrides.reputationFlagged
    ? true
    : candidate.overrides.reputationCleared
      ? false
      : candidate.risikoReputasi;

  const gate1Passed = !hasRisk;

  // Gate 2: Cek Kesesuaian Target Publik & Nilai Merek
  const audienceOverlapCount = candidate.segmenAudiens.filter((seg) =>
    criteria.targetAudiens.includes(seg)
  ).length;
  const audienceMatchScore =
    criteria.targetAudiens.length > 0
      ? Math.min(100, Math.round((audienceOverlapCount / Math.min(2, criteria.targetAudiens.length)) * 100))
      : 100;
  const topicMatch = candidate.topik.includes(criteria.topikUtama);
  const fitComposite = Math.round(candidate.skorNilaiMerek * 0.6 + audienceMatchScore * 0.4);

  const rawGate2Pass =
    audienceOverlapCount > 0 && topicMatch && candidate.skorNilaiMerek >= 72;
  const gate2Passed = candidate.overrides.alignmentDeferred
    ? false
    : candidate.overrides.alignmentApproved
      ? true
      : rawGate2Pass;

  // Gate 3: Cek Engagement Rate & Kualitas Interaksi
  const rawGate3Pass =
    candidate.engagementRate >= criteria.minEngagementRate &&
    candidate.kualitasInteraksi >= criteria.minKualitasInteraksi;
  const gate3Passed = candidate.overrides.engagementApproved ? true : rawGate3Pass;

  // Routing Outcome following exact flowchart sequence
  let outcome: RoutingOutcome = 'qualified';
  let outcomeReason = 'Memenuhi seluruh gerbang skrining dan masuk tahap pemeringkatan skor.';

  if (!gate1Passed) {
    outcome = 'rejected';
    outcomeReason = candidate.catatanReputasi || 'Teridentifikasi risiko reputasi atau kontroversi aktif.';
  } else if (!gate2Passed) {
    outcome = 'reserve';
    if (!topicMatch) {
      outcomeReason = `Topik utama belum selaras dengan "${criteria.topikUtama}". Disimpan di Daftar Cadangan.`;
    } else if (audienceOverlapCount === 0) {
      outcomeReason = 'Segmen audiens belum beririsan dengan target publik kampanye.';
    } else {
      outcomeReason = `Skor nilai merek (${candidate.skorNilaiMerek}/100) di bawah ambang kesesuaian.`;
    }
  } else if (!gate3Passed) {
    outcome = 'reevaluate';
    if (
      candidate.engagementRate < criteria.minEngagementRate &&
      candidate.kualitasInteraksi < criteria.minKualitasInteraksi
    ) {
      outcomeReason = `ER (${candidate.engagementRate.toFixed(1)}%) < ${criteria.minEngagementRate.toFixed(1)}% & kualitas interaksi (${candidate.kualitasInteraksi}) perlu audit ulang.`;
    } else if (candidate.engagementRate < criteria.minEngagementRate) {
      outcomeReason = `Engagement Rate (${candidate.engagementRate.toFixed(1)}%) di bawah batas minimal ${criteria.minEngagementRate.toFixed(1)}%.`;
    } else {
      outcomeReason = `Kualitas interaksi (${candidate.kualitasInteraksi}/100) & rasio bot (${candidate.rasioBotPersen}%) memerlukan evaluasi ulang.`;
    }
  }

  // Sub-scores (0-100 scale)
  const erScore = Math.min(100, Math.round((candidate.engagementRate / 7.0) * 100));
  const qualityScore = Math.min(
    100,
    Math.round(candidate.kualitasInteraksi * 0.7 + candidate.sentimenHistoris * 0.3)
  );
  const fitScore = Math.min(100, Math.round(fitComposite * (topicMatch ? 1 : 0.85)));
  const reachScore = Math.min(
    100,
    Math.round(
      Math.min(100, (Math.log10(Math.max(10000, candidate.pengikut)) - 4) * 45) * 0.5 +
        candidate.konsistensiKonten * 0.5
    )
  );

  const totalWeight =
    weights.engagementRate +
    weights.interactionQuality +
    weights.audienceBrandFit +
    weights.reachConsistency || 100;

  const influenceScore = Math.round(
    (erScore * weights.engagementRate +
      qualityScore * weights.interactionQuality +
      fitScore * weights.audienceBrandFit +
      reachScore * weights.reachConsistency) /
      totalWeight
  );

  // Klasifikasi Tier only for qualified candidates
  let tier: InfluencerTier | null = null;
  if (outcome === 'qualified') {
    if ((influenceScore >= 85 && candidate.pengikut >= 250000) || influenceScore >= 90) {
      tier = 'Tier Utama';
    } else if (influenceScore >= 75 || candidate.pengikut >= 100000) {
      tier = 'Tier Strategis';
    } else {
      tier = 'Tier Komunitas';
    }
  }

  return {
    ...candidate,
    gate1Passed,
    gate2Passed,
    gate3Passed,
    outcome,
    outcomeReason,
    audienceMatchScore,
    topicMatch,
    subScores: {
      erScore,
      qualityScore,
      fitScore,
      reachScore,
    },
    influenceScore,
    tier,
  };
}
