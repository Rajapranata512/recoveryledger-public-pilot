import crypto from 'node:crypto';

const validScenarios = new Set(['PD-QTY-01', 'PD-CAN-02', 'PD-MUT-03', 'PD-RPL-04', 'PD-REJ-05', 'PD-TMO-06']);
const fixtureCases = ['RL-PNCP-0001','RL-PNCP-0002','RL-PNCP-0003','RL-PNCP-0004','RL-PNCP-0005','RL-PNCP-0006'];

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');
  res.setHeader('access-control-allow-headers', 'content-type');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  const path = (req.url || '').split('?')[0].replace(/^\/api/, '') || '/';
  if (req.method === 'GET' && path === '/health') return json(res, 200, { status: 'ok', scope: 'synthetic-read-only-demo' });
  if (req.method === 'GET' && path === '/ready') return json(res, 200, { enabled: false, configured: false, mode: 'demo-only', secrets_present: false });
  if (req.method === 'GET' && path === '/') return json(res, 200, { service: 'RecoveryLedger Demo API', mode: 'synthetic-demo' });
  if (req.method === 'GET' && path === '/cases') return json(res, 200, { mode: 'synthetic-demo', persistence: 'stateless-demo', cases: fixtureCases.map((case_id, index) => ({case_id, scenario_code: [...validScenarios][index]})) });
  if (req.method === 'GET' && path.startsWith('/cases/')) return json(res, 200, { case_id: decodeURIComponent(path.slice('/cases/'.length)), mode: 'synthetic-demo', status: 'available-for-validation', source: 'public-synthetic-fixture', canExecuteStock: false });
  if (req.method === 'GET' && path.startsWith('/audit/')) return json(res, 200, { audit_id: decodeURIComponent(path.slice('/audit/'.length)), mode: 'synthetic-demo', note: 'Audit details are returned by POST /validate and retained in the browser demo history; no company data is persisted.' });
  if (req.method === 'POST' && path === '/cases') {
    let intake = req.body;
    if (typeof intake === 'string') { try { intake = JSON.parse(intake); } catch { return json(res, 400, { detail: 'Invalid JSON' }); } }
    if (!intake?.case_id || !validScenarios.has(intake?.scenario_code)) return json(res, 422, { detail: 'case_id and a valid scenario_code are required' });
    return json(res, 201, { case_id: intake.case_id, scenario_code: intake.scenario_code, status: 'received', mode: 'synthetic-demo', persistence: 'stateless-demo', idempotency_key_present: Boolean(req.headers['x-idempotency-key']), canExecuteStock: false });
  }
  if (req.method !== 'POST' || path !== '/validate') return json(res, 404, { detail: 'Not found' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return json(res, 400, { detail: 'Invalid JSON' }); }
  }
  body ||= {};
  const { case_id, scenario_code, evidence_complete = false, integrity_ok = true, replay = false } = body;
  if (!case_id || !validScenarios.has(scenario_code)) return json(res, 422, { detail: 'case_id and a valid scenario_code are required' });

  let decision = 'Validated';
  let case_status = 'open';
  if (!integrity_ok) { decision = 'BLOCKED_INTEGRITY'; case_status = 'blocked'; }
  else if (replay) decision = 'REPLAY_REJECTED';
  else if ((scenario_code === 'PD-QTY-01' || scenario_code === 'PD-CAN-02') && !evidence_complete) decision = 'Request evidence';
  else if (scenario_code === 'PD-REJ-05') decision = 'Reject correction';
  else if (scenario_code === 'PD-TMO-06') { decision = 'Timed out and escalated'; case_status = 'escalated'; }

  const source = JSON.stringify({ case_id, scenario_code, evidence_complete, integrity_ok, replay });
  const audit_id = `demo-${crypto.createHash('sha256').update(source).digest('hex').slice(0, 16)}`;
  const noQueue = decision === 'BLOCKED_INTEGRITY' || decision === 'REPLAY_REJECTED';
  return json(res, 200, {
    case_id, scenario_code, decision, case_status, mode: 'synthetic-demo', audit_id,
    queue_side_effect: !noQueue,
    task_side_effect: !noQueue && decision !== 'Timed out and escalated',
    canExecuteStock: false, companyImpactClaimed: false, audit_record_created: true
  });
}
