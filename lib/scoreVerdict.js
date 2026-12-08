import { SCORE_WEIGHTS, VERDICT_THRESHOLDS, OVERRIDE_SCORE } from './config';

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getVerdictLabel(score) {
  if (score <= VERDICT_THRESHOLDS.fine) return 'fine';
  if (score <= VERDICT_THRESHOLDS.suspicious) return 'suspicious';
  return 'scam';
}

function getConfidence(rulesScore, aiRiskScore) {
  if (typeof aiRiskScore !== 'number') return 'medium';
  const difference = Math.abs(rulesScore - aiRiskScore);
  if (difference <= 15) return 'high';
  if (difference <= 35) return 'medium';
  return 'low';
}

function getSummary(label, override, confidence) {
  if (confidence === 'low') {
    return "I'm not sure. The warning signs and automated assessment do not agree, so verify this message yourself before taking action. Contact the organisation using a number or website you find independently.";
  }
  if (override === 'official-domain-no-flags') {
    return 'The link uses a registered official website and no common warning signs were found. This is not proof that the message is genuine, so open the organisation’s app or website yourself to verify it.';
  }
  if (label === 'fine') {
    return 'We did not find many common warning signs in this message. That does not prove it is genuine, so check unexpected requests independently.';
  }
  if (label === 'suspicious') {
    return 'This message has some warning signs. Avoid clicking links or sharing details until you have checked with the organisation another way.';
  }
  return 'This message has several strong warning signs. Do not click links, reply, or send money. Check with the organisation using its official website.';
}

/**
 * Combines deterministic rules and an optional AI score, then applies the
 * hard overrides defined in the project specification.
 */
export function scoreVerdict({
  rulesScore = 0,
  aiRiskScore,
  redFlags = [],
  linkAnalysis = {},
  categoryId = 'general'
}) {
  const safeRulesScore = clampScore(rulesScore);
  const hasAiScore = Number.isInteger(aiRiskScore) && aiRiskScore >= 0 && aiRiskScore <= 100;
  const blendedScore = hasAiScore
    ? clampScore(SCORE_WEIGHTS.rules * safeRulesScore + SCORE_WEIGHTS.ai * aiRiskScore)
    : safeRulesScore;

  let score = blendedScore;
  let override = null;
  let overrideReason = null;

  const hasGiftOrCryptoRequest = redFlags.some((flag) => [
    'gift-card-payment', 'crypto-payment'
  ].includes(flag.id));
  const hasPreInspectionPayment = redFlags.some((flag) => flag.id === 'rental-before-inspection');

  if (linkAnalysis.hasLookalike) {
    score = Math.max(score, OVERRIDE_SCORE.likelyScam);
    override = 'official-domain-lookalike';
    overrideReason = 'A message link imitates a registered official sender domain.';
  } else if (hasGiftOrCryptoRequest || hasPreInspectionPayment) {
    score = Math.max(score, OVERRIDE_SCORE.likelyScam);
    override = hasGiftOrCryptoRequest ? 'high-risk-payment-method' : 'payment-before-inspection';
    overrideReason = hasGiftOrCryptoRequest
      ? 'The message requests gift cards or cryptocurrency.'
      : 'The message requests rent or a bond before an inspection.';
  } else if (linkAnalysis.hasOfficialDomain && redFlags.length === 0) {
    score = Math.min(score, OVERRIDE_SCORE.probablyFine);
    override = 'official-domain-no-flags';
    overrideReason = 'The message contains a registered official domain and no known rules matched.';
  }

  score = clampScore(score);
  const label = getVerdictLabel(score);
  const confidence = getConfidence(safeRulesScore, hasAiScore ? aiRiskScore : undefined);

  return {
    label,
    confidence,
    score,
    rulesScore: safeRulesScore,
    ...(hasAiScore ? { aiRiskScore } : {}),
    override,
    overrideReason,
    category: categoryId,
    summary: getSummary(label, override, confidence)
  };
}
