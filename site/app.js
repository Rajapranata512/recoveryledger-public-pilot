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
function activate(view) { document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view')); document.querySelector(`#view-${view}`).classList.add('active-view'); document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view)); document.querySelector('#view-title').textContent = ({overview:'Operations overview',cases:'Case queue',quality:'Data quality',runs:'Run history',architecture:'System architecture',documentation:'Documentation'})[view]; }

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
