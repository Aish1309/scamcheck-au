import signals from '../data/signals.json';
import categories from '../data/categories.json';
import { analyseLinks, extractMessageDetails } from './analyseLinks';
import { scoreVerdict } from './scoreVerdict';

function detectCategory(message, claimedSender = 'unknown') {
  const text = message.toLowerCase();
  const senderCategory = {
    'australia-post': 'delivery',
    government: 'government-impersonation',
    bank: 'banking-payment',
    family: 'family-impersonation',
    employer: 'job-employment'
  }[claimedSender];

  if (senderCategory) {
    const match = categories.find((category) => category.id === senderCategory);
    if (match) return match;
  }

  const ranked = categories.map((category) => ({
    category,
    score: category.keywords.reduce((total, keyword) => total + (text.includes(keyword.toLowerCase()) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);

  return ranked[0]?.score > 0 ? ranked[0].category : {
    id: 'general',
    name: 'General message',
    whatToDo: ['If the message was unexpected, contact the sender using details you already trust.'],
    reportTo: ['Scamwatch', 'ReportCyber']
  };
}

function matchSignals(message, categoryId) {
  const matches = [];
  for (const signal of signals) {
    if (signal.appliesTo?.length && !signal.appliesTo.includes(categoryId)) continue;
    let matched = false;
    if (signal.type === 'regex' || signal.type === 'keyword' || signal.type === 'link') {
      try {
        matched = new RegExp(signal.pattern, 'i').test(message);
      } catch {
        matched = false;
      }
    }
    if (matched) {
      matches.push({
        id: signal.id,
        label: signal.label,
        explanation: signal.explanation,
        weight: signal.weight,
        source: 'rules'
      });
    }
  }
  return matches;
}

export function runRules(message, claimedSender = 'unknown', options = {}) {
  let category = detectCategory(message, claimedSender);
  if (category.id === 'general' && options.aiCategoryId) {
    category = categories.find((item) => item.id === options.aiCategoryId) || category;
  }

  const signalMatches = matchSignals(message, category.id);
  const linkAnalysis = analyseLinks(message, claimedSender);
  const filteredSignals = linkAnalysis.hasOfficialDomain
    ? signalMatches.filter((signal) => signal.id !== 'link-in-message')
    : signalMatches;
  const rulesRedFlags = [...filteredSignals, ...linkAnalysis.redFlags];

  if (options.injectionDetected) {
    rulesRedFlags.push({
      id: 'prompt-injection',
      label: 'Text attempts to manipulate automated tools',
      explanation: 'The message contains instructions aimed at automated analysis. Those instructions were ignored.',
      weight: 35,
      source: 'rules'
    });
  }

  const rulesScore = Math.min(100, rulesRedFlags.reduce((total, flag) => total + (flag.weight || 0), 0));
  const extracted = extractMessageDetails(message, claimedSender);
  const scored = scoreVerdict({
    rulesScore,
    aiRiskScore: options.aiRiskScore,
    redFlags: rulesRedFlags,
    linkAnalysis,
    categoryId: category.id
  });

  const combinedRedFlags = [
    ...rulesRedFlags,
    ...(options.aiExtraRedFlags || []).map((flag, index) => ({
      id: `ai-extra-${index + 1}`,
      label: flag.label,
      explanation: flag.explanation,
      weight: 0,
      source: 'ai'
    }))
  ];

  const nextSteps = scored.confidence === 'low'
    ? [
        'Do not click links or share personal details.',
        'Contact the organisation using details from its official website.',
        'Check the message independently before taking action.'
      ]
    : scored.label === 'fine'
      ? [...(category.whatToDo || []), 'This result is not proof that the message is genuine. Verify unexpected requests independently.']
      : [...(category.whatToDo || []), 'If you shared payment or login details, contact your bank or service provider straight away.'];

  return {
    ...scored,
    category: category.id,
    categoryName: category.name,
    summary: scored.confidence === 'low'
      ? scored.summary
      : (options.aiSummary || scored.summary),
    redFlags: combinedRedFlags.map(({ id, label, explanation, source }) => ({ id, label, explanation, source })),
    nextSteps,
    reportTo: scored.label === 'fine' ? [] : (category.reportTo || ['Scamwatch', 'ReportCyber']),
    extracted,
    linkAnalysis: {
      urls: linkAnalysis.urls,
      officialDomains: linkAnalysis.officialDomains,
      lookalikes: linkAnalysis.lookalikes,
      suspiciousDomains: linkAnalysis.suspiciousDomains,
      shorteners: linkAnalysis.shorteners
    },
    mode: options.mode || 'rules-only'
  };
}
