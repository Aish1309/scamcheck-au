import { domainToASCII } from 'node:url';
import officialSenders from '../data/officialSenders.json';
import { CLAIMED_SENDER_GROUPS, LIMITS, SUSPICIOUS_TLDS, URL_SHORTENERS } from './config';

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s<>{}\[\]"']+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com\.au|net\.au|org\.au|gov\.au|edu\.au|com|net|org|info|biz|top|xyz|click|shop|online|site|co)\b(?:\/[^\s<>{}\[\]"']*)?/gi;
const TRAILING_PUNCTUATION = /[),.;!?]+$/;

function normaliseHostname(hostname) {
  return domainToASCII(String(hostname || '').toLowerCase().replace(/^www\./, '').replace(/\.$/, ''));
}

function parseUrl(raw) {
  const cleaned = raw.replace(TRAILING_PUNCTUATION, '');
  const candidate = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return {
      raw: cleaned,
      hostname: normaliseHostname(parsed.hostname),
      protocol: parsed.protocol,
      path: parsed.pathname
    };
  } catch {
    return null;
  }
}

function isDomainOrSubdomain(hostname, domain) {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

function levenshtein(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const saved = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      previous = saved;
    }
  }
  return row[b.length];
}

function getBaseLabel(hostname) {
  const labels = hostname.split('.').filter(Boolean);
  return labels.length > 1 ? labels[0] : hostname;
}

function findOfficialMatch(hostname) {
  for (const sender of officialSenders) {
    const trustedDomains = [
      ...(sender.domains || []),
      ...(sender.trustedSubdomains || [])
    ];
    if (trustedDomains.some((domain) => isDomainOrSubdomain(hostname, domain))) {
      return sender;
    }
  }
  return null;
}

function findLookalike(hostname) {
  const candidateLabel = getBaseLabel(hostname).replace(/[^a-z0-9]/g, '');
  for (const sender of officialSenders) {
    for (const domain of sender.domains || []) {
      const officialLabel = getBaseLabel(domain).replace(/[^a-z0-9]/g, '');
      const hasBrandToken = candidateLabel.includes(officialLabel) || officialLabel.includes(candidateLabel);
      const distance = levenshtein(candidateLabel, officialLabel);
      const closeTypo = officialLabel.length >= 5 && distance > 0 && distance <= Math.max(2, Math.floor(officialLabel.length * 0.25));

      if (hasBrandToken || closeTypo) {
        return {
          sender,
          officialDomain: domain,
          reason: hasBrandToken ? 'The address contains an organisation name but does not use its registered domain.' : 'The address is very similar to an organisation’s registered domain.'
        };
      }
    }
  }
  return null;
}

export function extractMessageDetails(message, selectedSender = 'unknown') {
  const urls = [...new Set((message.match(URL_PATTERN) || []).map((value) => value.replace(TRAILING_PUNCTUATION, '')))];
  const parsedUrls = urls.slice(0, LIMITS.extractedUrls).map(parseUrl).filter(Boolean);
  const phoneNumbers = [...new Set(message.match(/(?:\+61\s?|0)(?:\d[\s().-]?){8,10}\d/g) || [])].slice(0, 10);
  const moneyAmounts = [...new Set(message.match(/(?:A\$|AU\$|\$)\s?\d[\d,]*(?:\.\d{2})?|\b\d[\d,]*(?:\.\d{2})?\s?(?:AUD|dollars?)\b/gi) || [])].slice(0, 10);

  const lower = message.toLowerCase();
  let detectedSender = selectedSender;
  if (detectedSender === 'unknown') {
    if (/\baustralia post|\bauspost\b/.test(lower)) detectedSender = 'australia-post';
    else if (/\b(mygov|ato|medicare|centrelink|services australia)\b/.test(lower)) detectedSender = 'government';
    else if (/\b(commbank|commonwealth bank|nab|anz|westpac|bank)\b/.test(lower)) detectedSender = 'bank';
    else if (/\b(hi mum|hi mom|hi dad|new number|lost my phone)\b/.test(lower)) detectedSender = 'family';
    else if (/\b(recruiter|job offer|employment offer|hiring manager)\b/.test(lower)) detectedSender = 'employer';
  }

  return {
    urls: parsedUrls.map((url) => ({ url: url.raw, domain: url.hostname })),
    phoneNumbers,
    moneyAmounts,
    claimedSender: detectedSender
  };
}

export function analyseLinks(message, claimedSender = 'unknown') {
  const details = extractMessageDetails(message);
  const redFlags = [];
  const officialDomains = [];
  const lookalikes = [];
  const suspiciousDomains = [];
  const shorteners = [];

  for (const url of details.urls) {
    const match = findOfficialMatch(url.domain);
    if (match) {
      officialDomains.push({ domain: url.domain, senderId: match.id, senderName: match.name });
      continue;
    }

    const lookalike = findLookalike(url.domain);
    if (lookalike) {
      lookalikes.push({
        domain: url.domain,
        senderId: lookalike.sender.id,
        senderName: lookalike.sender.name,
        officialDomain: lookalike.officialDomain
      });
      redFlags.push({
        id: `lookalike-domain-${lookalikes.length}`,
        label: `The link is not the official ${lookalike.sender.name} website`,
        explanation: `${lookalike.reason} The official domain listed for ${lookalike.sender.name} is ${lookalike.officialDomain}.`,
        weight: 45,
        source: 'link'
      });
    }

    const tld = url.domain.split('.').pop();
    if (SUSPICIOUS_TLDS.includes(tld)) {
      suspiciousDomains.push(url.domain);
      redFlags.push({
        id: `unusual-tld-${url.domain}`,
        label: 'The link uses an unusual website ending',
        explanation: `The address ends in “.${tld}”. This does not prove it is a scam, but it is unusual for the organisation being claimed.`,
        weight: 15,
        source: 'link'
      });
    }

    if (URL_SHORTENERS.includes(url.domain)) {
      shorteners.push(url.domain);
      redFlags.push({
        id: `short-link-${url.domain}`,
        label: 'The link hides its destination',
        explanation: 'A shortened link conceals the website you would reach. Do not open it unless you can verify the destination independently.',
        weight: 15,
        source: 'link'
      });
    }
  }

  const claimedIds = [];
  if (claimedSender !== 'unknown') {
    claimedIds.push(...(CLAIMED_SENDER_GROUPS[claimedSender] || []));
  }

  if (claimedIds.length && details.urls.length) {
    const matchingClaimedOfficial = officialDomains.some((entry) => claimedIds.includes(entry.senderId));
    const claimedBrandLookalike = lookalikes.some((entry) => claimedIds.includes(entry.senderId));
    const anyOtherOfficial = officialDomains.length > 0 && !matchingClaimedOfficial;
    if (claimedBrandLookalike) {
      // A specific lookalike finding already exists; no duplicate mismatch warning.
    } else if (anyOtherOfficial) {
      redFlags.push({
        id: 'claimed-sender-domain-mismatch',
        label: 'The link does not match the sender you selected',
        explanation: 'The message claims to be from one organisation, but its link belongs to a different registered organisation. Check the message independently.',
        weight: 20,
        source: 'link'
      });
    }
  }

  return {
    ...details,
    redFlags,
    officialDomains,
    lookalikes,
    suspiciousDomains,
    shorteners,
    hasLookalike: lookalikes.length > 0,
    hasOfficialDomain: officialDomains.length > 0
  };
}

