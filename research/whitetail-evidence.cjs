// Lab-only evidence adapter. Do not import this into the preview or production UI.
const knowledge = require('./whitetail-knowledge.json');
const findings = new Map(knowledge.findings.map(finding => [finding.id, finding]));

const components = Object.freeze({
  terrainDetection: {kind: 'measurement', evidence: ['H-V11-CHANNEL']},
  terrainClassification: {kind: 'hypothesis', evidence: ['H-V11-CHANNEL']},
  habitatStructure: {kind: 'measurement', evidence: ['G-PA-BROWSE']},
  potentialBedding: {kind: 'hypothesis', evidence: ['B-DFS-COVER']},
  potentialFeeding: {kind: 'hypothesis', evidence: ['C-PA-FORAGE']},
  potentialCorridors: {kind: 'hypothesis', evidence: ['H-PA-DISPERSAL', 'H-V11-CHANNEL']},
  seasonalBehavior: {kind: 'hypothesis', evidence: ['A-WI-AGE', 'E-MD-EXCURSION']},
  huntingPressure: {kind: 'hypothesis', evidence: ['D-GA-HUNTERS']},
  accessDifficulty: {kind: 'hypothesis', evidence: ['D-GA-HUNTERS', 'I-NWS-THERMAL']},
  wind: {kind: 'hypothesis', evidence: ['F-OK-WEATHER', 'I-NWS-THERMAL']},
});
const coverageStates = new Set(['available', 'partial', 'stale', 'unavailable']);
const observationTypes = new Set(['deer', 'buck', 'bed', 'rub', 'scrape', 'track', 'trail', 'feeding', 'hunter', 'access']);

function assembleEvidence(input = {}) {
  const channels = Object.fromEntries(Object.entries(components).map(([key, rule]) => {
    const provided = input[key];
    const state = provided?.status ?? 'unavailable';
    if (!coverageStates.has(state)) throw Error('Unknown coverage status for '+key);
    if (state !== 'unavailable' && (!provided?.source || !provided?.observedAt ||
        !Number.isFinite(Date.parse(provided.observedAt)))) {
      throw Error('A source and source date are required for '+key);
    }
    return [key, {
      category: rule.kind,
      status: state,
      source: state === 'unavailable' ? null : provided.source,
      observedAt: state === 'unavailable' ? null : provided.observedAt,
      evidenceIds: rule.evidence.map(id => findings.get(id).id),
      scope: rule.kind === 'hypothesis' ? 'unvalidated' : 'source measurement only',
    }];
  }));
  return {
    version: 1,
    evidenceVersion: knowledge.schemaVersion,
    channels,
    dataCompleteness: Object.fromEntries(Object.entries(channels).map(([key, record]) => [key, record.status])),
  };
}

// Deliberately no account connection, coordinates, model fitting or persistence.
function summarizeSyntheticVisits(visits) {
  const ids = new Set();
  return visits.map(visit => {
    if (visit.synthetic !== true || typeof visit.id !== 'string' || !visit.id || ids.has(visit.id)) {
      throw Error('Supply uniquely identified synthetic visits only');
    }
    ids.add(visit.id);
    const effort = Number.isFinite(visit.effortMinutes) && visit.effortMinutes > 0 ? visit.effortMinutes : null;
    const detections = visit.detections.map(record => {
      if (!observationTypes.has(record.type) || !['low', 'medium', 'high'].includes(record.confidence)) {
        throw Error('Specify an observation type and confidence');
      }
      return {type: record.type, confidence: record.confidence};
    });
    return {
      id: visit.id,
      effortMinutes: effort,
      detections,
      outcome: detections.length ? 'observations-recorded' : effort ? 'no-detection-with-recorded-effort' : 'unknown',
    };
  });
}

module.exports = {assembleEvidence, summarizeSyntheticVisits};
