const cases = [
  { id: 'RL-PNCP-0001', scenario: 'PD-QTY-01', decision: 'Request evidence', status: 'open', owner: 'Review queue', time: '14:20 WIB', detail: 'Quantity evidence is incomplete; case remains open.' },
  { id: 'RL-PNCP-0002', scenario: 'PD-CAN-02', decision: 'Request evidence', status: 'open', owner: 'Review queue', time: '14:18 WIB', detail: 'Cancellation proof is incomplete; no write path.' },
  { id: 'RL-PNCP-0003', scenario: 'PD-MUT-03', decision: 'Blocked integrity', status: 'blocked', owner: 'Validation gate', time: '14:17 WIB', detail: 'Payload mutation detected; stopped before queue/task.' },
  { id: 'RL-PNCP-0004', scenario: 'PD-RPL-04', decision: 'Replay rejected', status: 'open', owner: 'Idempotency gate', time: '14:16 WIB', detail: 'Duplicate reference rejected; no second task created.' },
  { id: 'RL-PNCP-0005', scenario: 'PD-REJ-05', decision: 'Reject correction', status: 'open', owner: 'Human review', time: '14:15 WIB', detail: 'Reviewer decision and reason recorded.' },
  { id: 'RL-PNCP-0006', scenario: 'PD-TMO-06', decision: 'Timed out and escalated', status: 'escalated', owner: 'Supervisor', time: '14:14 WIB', detail: 'Timeout has an escalation owner; no orphan task.' }
];

const labels = { open: 'Open', blocked: 'Blocked', escalated: 'Escalated' };
const table = (rows) => `<table class="case-table"><thead><tr><th>Case</th><th>Scenario</th><th>Decision</th><th>Status</th><th>Owner</th><th>Updated</th></tr></thead><tbody>${rows.map(renderRow).join('')}</tbody></table>`;
const renderRow = c => `<tr data-case="${c.id}"><td class="mono">${c.id}</td><td class="scenario">${c.scenario}</td><td>${c.decision}</td><td><span class="status ${c.status}">${labels[c.status]}</span></td><td>${c.owner}</td><td class="mono">${c.time}</td></tr>`;

function renderTables() {
  document.querySelector('#overview-table').innerHTML = table(cases.slice(0, 4));
  const q = document.querySelector('#case-search').value.toLowerCase();
  const status = document.querySelector('#status-filter').value;
  const scenario = document.querySelector('#scenario-filter').value;
  const filtered = cases.filter(c => (!q || `${c.id} ${c.scenario} ${c.decision}`.toLowerCase().includes(q)) && (status === 'all' || c.status === status) && (scenario === 'all' || c.scenario === scenario));
  document.querySelector('#cases-table').innerHTML = filtered.length ? table(filtered) : '<div class="empty">No cases match the selected filters.</div>';
  document.querySelector('#case-count').textContent = `${filtered.length} case${filtered.length === 1 ? '' : 's'}`;
  document.querySelectorAll('[data-case]').forEach(row => row.addEventListener('click', () => openDrawer(cases.find(c => c.id === row.dataset.case))));
}

function openDrawer(c) {
  document.querySelector('#drawer-content').innerHTML = `<span class="eyebrow">CASE DETAIL</span><h2>${c.id}</h2><div class="detail-status"><span class="status ${c.status}">${labels[c.status]}</span></div><div class="detail-grid"><div><span>Scenario</span><strong>${c.scenario}</strong></div><div><span>Decision</span><strong>${c.decision}</strong></div><div><span>Owner</span><strong>${c.owner}</strong></div><div><span>Stock authority</span><strong>false</strong></div><div><span>Queue side effect</span><strong>${c.scenario === 'PD-MUT-03' ? 'None' : 'Controlled'}</strong></div><div><span>Source</span><strong>Public synthetic fixture</strong></div></div><span class="eyebrow">AUDIT TIMELINE</span><div class="timeline"><div class="timeline-item"><strong>Fixture received</strong><span>14:13 WIB · validation input accepted</span></div><div class="timeline-item"><strong>${c.decision}</strong><span>14:14 WIB · deterministic rule applied</span></div><div class="timeline-item"><strong>Ledger record created</strong><span>14:14 WIB · case remains ${c.status}</span></div></div><div class="architecture-note"><strong>Control note</strong><p>${c.detail} This public demo never authorizes inventory or ERP writes.</p></div>`;
  document.querySelector('#case-drawer').classList.add('open'); document.querySelector('#drawer-backdrop').classList.add('open'); document.querySelector('#case-drawer').setAttribute('aria-hidden', 'false');
}
function closeDrawer(){document.querySelector('#case-drawer').classList.remove('open');document.querySelector('#drawer-backdrop').classList.remove('open');document.querySelector('#case-drawer').setAttribute('aria-hidden','true');}
function ensureIntakeView() {
  if (document.querySelector('#view-intake')) return;
  const view = document.createElement('section'); view.id = 'view-intake'; view.className = 'view';
  view.innerHTML = `<div class="intake-layout"><section class="panel"><div class="panel-head"><div><span class="eyebrow">SELF-SERVICE DEMO</span><h2>Validate a recovery case</h2><p class="panel-subtitle">Run one synthetic fixture through the deterministic validation gate. No stock, ERP, or company write is possible.</p></div><span class="notice-code">DEMO ONLY</span></div><form id="intake-form" class="intake-form"><label>Case reference<input id="intake-case-id" required minlength="3" value="WEB-DEMO-001" autocomplete="off" /></label><label>Scenario<select id="intake-scenario"><option value="PD-QTY-01">PD-QTY-01 · quantity evidence</option><option value="PD-CAN-02">PD-CAN-02 · cancellation evidence</option><option value="PD-MUT-03">PD-MUT-03 · integrity mutation</option><option value="PD-RPL-04">PD-RPL-04 · replay attempt</option><option value="PD-REJ-05">PD-REJ-05 · reviewer rejection</option><option value="PD-TMO-06">PD-TMO-06 · timeout escalation</option></select></label><div class="intake-options"><label class="check-row"><input id="intake-evidence" type="checkbox" /> Evidence complete</label><label class="check-row"><input id="intake-integrity" type="checkbox" checked /> Integrity verified</label><label class="check-row"><input id="intake-replay" type="checkbox" /> Replay request</label></div><button class="primary-button" type="submit" id="intake-submit">Run validation</button></form><div id="intake-message" class="form-message" role="status" aria-live="polite"></div></section><section class="panel intake-result-panel"><div class="panel-head"><div><span class="eyebrow">DECISION LEDGER</span><h2>Result</h2></div><span class="pill" id="intake-result-pill">Waiting</span></div><div id="intake-result" class="result-empty">Submit a case to see the deterministic decision, audit ID, and side-effect controls.</div></section></div><section class="panel intake-history"><div class="panel-head"><div><span class="eyebrow">LOCAL AUDIT HISTORY</span><h2>Recent browser runs</h2><p class="panel-subtitle">Stored only in this browser for the public demo; clear it anytime.</p></div><button class="secondary-button" type="button" id="clear-history">Clear history</button></div><div id="intake-history-list" class="history-empty">No local runs yet.</div></section>`;
  document.querySelector('.main').appendChild(view);
  document.querySelector('#intake-form').addEventListener('submit', submitIntake);
  document.querySelector('#clear-history').addEventListener('click', () => { localStorage.removeItem(historyKey); renderHistory(); });
  renderHistory();
}
function activate(view) { ensureIntakeView(); document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view')); document.querySelector(`#view-${view}`).classList.add('active-view'); document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view)); document.querySelector('#view-title').textContent = ({overview:'Operations overview',cases:'Case queue',intake:'Case intake',quality:'Data quality',runs:'Run history',architecture:'System architecture',documentation:'Documentation'})[view]; }

const API_ORIGIN = window.location.hostname.endsWith('vercel.app') ? '' : 'https://recoveryledger-public-pilot.vercel.app';
const historyKey = 'recoveryledger.demo.history.v1';
const decisionStatus = value => value === 'BLOCKED_INTEGRITY' ? 'blocked' : value === 'Timed out and escalated' ? 'escalated' : 'open';
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function getHistory(){ try { return JSON.parse(localStorage.getItem(historyKey) || '[]'); } catch { return []; } }
function setHistory(rows){ localStorage.setItem(historyKey, JSON.stringify(rows.slice(0, 12))); }
function renderHistory(){ const target = document.querySelector('#intake-history-list'); if (!target) return; const rows = getHistory(); if (!rows.length) { target.className = 'history-empty'; target.textContent = 'No local runs yet.'; return; } target.className = 'history-list'; target.innerHTML = rows.map(row => `<div class="history-row"><div><strong>${escapeHtml(row.case_id)}</strong><span>${escapeHtml(row.scenario_code)} · ${escapeHtml(row.decision)}</span></div><span class="status ${decisionStatus(row.decision)}">${escapeHtml(row.case_status)}</span><code>${escapeHtml(row.audit_id)}</code></div>`).join(''); }
function renderResult(body){ const target = document.querySelector('#intake-result'); const pill = document.querySelector('#intake-result-pill'); const state = decisionStatus(body.decision); pill.className = `pill ${state === 'blocked' ? 'blocked-pill' : state === 'escalated' ? 'warning-pill' : 'pass'}`; pill.textContent = body.decision; target.className = 'result-grid'; target.innerHTML = `<div><span>Decision</span><strong>${escapeHtml(body.decision)}</strong></div><div><span>Case status</span><strong>${escapeHtml(body.case_status)}</strong></div><div><span>Audit ID</span><code>${escapeHtml(body.audit_id)}</code></div><div><span>Queue side effect</span><strong>${body.queue_side_effect ? 'Controlled' : 'None'}</strong></div><div><span>Task side effect</span><strong>${body.task_side_effect ? 'Controlled' : 'None'}</strong></div><div><span>Stock authority</span><strong>${body.canExecuteStock === false ? 'false' : 'REJECTED'}</strong></div><div class="result-note"><strong>Claim boundary</strong><p>Mode: ${escapeHtml(body.mode)}. This result is synthetic/read-only and creates no ERP or company write.</p></div>`; }
async function submitIntake(event){ event.preventDefault(); const button = document.querySelector('#intake-submit'); const message = document.querySelector('#intake-message'); const payload = { case_id: document.querySelector('#intake-case-id').value.trim(), scenario_code: document.querySelector('#intake-scenario').value, evidence_complete: document.querySelector('#intake-evidence').checked, integrity_ok: document.querySelector('#intake-integrity').checked, replay: document.querySelector('#intake-replay').checked }; const idempotencyKey = `web-${payload.case_id}-${payload.scenario_code}`; button.disabled = true; button.textContent = 'Creating case…'; message.textContent = 'Registering the fixture in the read-only demo API…'; try { const createResponse = await fetch(`${API_ORIGIN}/api/cases`, {method:'POST', headers:{'content-type':'application/json','x-idempotency-key':idempotencyKey}, body:JSON.stringify(payload)}); const created = await createResponse.json(); if (!createResponse.ok) throw new Error(created.detail || 'Case creation failed'); button.textContent = 'Validating…'; message.textContent = 'Running the deterministic validation gate…'; const response = await fetch(`${API_ORIGIN}/api/validate`, {method:'POST', headers:{'content-type':'application/json','x-idempotency-key':idempotencyKey}, body:JSON.stringify(payload)}); const body = await response.json(); if (!response.ok) throw new Error(body.detail || 'Validation failed'); renderResult(body); const history = getHistory(); setHistory([{...body, checked_at:new Date().toISOString()}, ...history.filter(row => row.audit_id !== body.audit_id)]); renderHistory(); message.textContent = `Case ${created.status}; validation complete. The audit result is available below.`; } catch (error) { message.textContent = `Unable to process this case: ${error.message}`; } finally { button.disabled = false; button.textContent = 'Run validation'; } }

ensureIntakeView();
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => activate(n.dataset.view)));
document.querySelectorAll('[data-view-link]').forEach(n => n.addEventListener('click', () => activate(n.dataset.viewLink)));
document.querySelector('#case-search').addEventListener('input', renderTables); document.querySelector('#status-filter').addEventListener('change', renderTables); document.querySelector('#scenario-filter').addEventListener('change', renderTables);
document.querySelector('#refresh').addEventListener('click', e => { e.currentTarget.textContent = '✓ Updated'; setTimeout(() => e.currentTarget.textContent = '↻ Refresh', 1200); });
document.querySelector('#drawer-close').addEventListener('click', closeDrawer); document.querySelector('#drawer-backdrop').addEventListener('click', closeDrawer);
renderTables();

function openLinkedEvidence() {
  if (window.location.hash === '#pncp-verification') {
    activate('documentation');
    document.getElementById('pncp-verification').scrollIntoView();
  }
}

window.addEventListener('hashchange', openLinkedEvidence);
openLinkedEvidence();
