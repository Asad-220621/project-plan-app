const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const Datastore = require('nedb-promises');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const JWT_SECRET = process.env.JWT_SECRET || 'pp-jwt-secret-2026-change-on-render';
const PORT = process.env.PORT || 3000;

// ── ensure db directory ────────────────────────────────────
const dbDir = path.join(__dirname, 'db');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir);

// ── NeDB datastores (pure JS, no compilation needed) ───────
const db = {
  users:       Datastore.create({ filename: path.join(dbDir, 'users.db'),       autoload: true }),
  deliverables:Datastore.create({ filename: path.join(dbDir, 'deliverables.db'),autoload: true }),
  risks:       Datastore.create({ filename: path.join(dbDir, 'risks.db'),        autoload: true }),
  milestones:  Datastore.create({ filename: path.join(dbDir, 'milestones.db'),   autoload: true }),
  settings:    Datastore.create({ filename: path.join(dbDir, 'settings.db'),     autoload: true }),
  activity:    Datastore.create({ filename: path.join(dbDir, 'activity.db'),     autoload: true }),
};

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ═══════════════════════════════════════════════════════════
//  SEED DATA
// ═══════════════════════════════════════════════════════════
async function seedData() {
  // Admin user
  const userCount = await db.users.count({});
  if (userCount === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    await db.users.insert({ username: 'admin', password: hash, role: 'admin', createdAt: now() });
    console.log('✅ Default admin: admin / admin123');
  }

  // Page settings
  const settingsCount = await db.settings.count({});
  if (settingsCount === 0) {
    await db.settings.insert({
      _id: 'main',
      title: 'IT INFRASTRUCTURE|MODERNIZATION',
      subtitle: 'Enterprise Migration Program — Phases I · II · III',
      badges: [
        { lbl: 'Deliverables', auto: 'count',    on: true },
        { lbl: 'Complete',     auto: 'complete',  on: true },
        { lbl: 'Progress',     auto: 'pct',       on: true },
        { lbl: 'Budget Est.',  auto: 'budget',    on: true },
      ]
    });
  }

  // Deliverables
  const dCount = await db.deliverables.count({});
  if (dCount === 0) {
    const deliverables = [
      { seq:1,  phase:"Phase I",   task:"1.0  Project Kickoff – Phase I",              start_date:"2026-03-02", end_date:"2026-03-06", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"—",        tools:"MS Teams, Project Charter",     notes:"Stakeholder alignment; charter sign-off",                    budget:0    },
      { seq:2,  phase:"Phase I",   task:"1.1  Data Audit & Clean-Up",                  start_date:"2026-03-02", end_date:"2026-03-20", owner:"IT Admin / PM",       priority:"High",     status:"Not Started", pct:0, deps:"1.0",      tools:"PowerShell scripts",            notes:"Classify all data; remove obsolete files",                   budget:2500 },
      { seq:3,  phase:"Phase I",   task:"1.2  SharePoint Architecture Design",         start_date:"2026-03-09", end_date:"2026-03-20", owner:"SharePoint Admin",    priority:"High",     status:"Not Started", pct:0, deps:"1.1",      tools:"Microsoft 365 Admin",           notes:"Define site hierarchy, libraries, permissions",              budget:1500 },
      { seq:4,  phase:"Phase I",   task:"1.3  BitTitan Migration – Pilot",             start_date:"2026-03-23", end_date:"2026-04-03", owner:"BitTitan / IT",       priority:"High",     status:"Not Started", pct:0, deps:"1.2",      tools:"BitTitan MigrationWiz",         notes:"Pilot migration; validate integrity",                        budget:3000 },
      { seq:5,  phase:"Phase I",   task:"1.4  BitTitan Migration – Full Production",   start_date:"2026-04-06", end_date:"2026-05-01", owner:"BitTitan / IT",       priority:"Critical", status:"Not Started", pct:0, deps:"1.3",      tools:"BitTitan MigrationWiz",         notes:"Full delta sync; final cutover",                             budget:8000 },
      { seq:6,  phase:"Phase I",   task:"1.5  Security & AI Governance Policies",      start_date:"2026-04-13", end_date:"2026-05-01", owner:"Security Admin",      priority:"Critical", status:"Not Started", pct:0, deps:"1.2",      tools:"Purview, DLP, Sensitivity Labels",notes:"Apply labels, DLP, Copilot governance",                     budget:2000 },
      { seq:7,  phase:"Phase I",   task:"1.6  SharePoint Backup Configuration",        start_date:"2026-04-20", end_date:"2026-05-08", owner:"IT Admin",            priority:"High",     status:"Not Started", pct:0, deps:"1.4",      tools:"Veeam / Datto BCDR",            notes:"Configure backup policies; test restore",                    budget:1800 },
      { seq:8,  phase:"Phase I",   task:"1.7  User Training – SharePoint & Teams",     start_date:"2026-03-30", end_date:"2026-05-22", owner:"L&D / IT",            priority:"High",     status:"Not Started", pct:0, deps:"1.3",      tools:"MS Teams, SharePoint",          notes:"Navigation, co-authoring, Teams sync, Copilot basics",       budget:3500 },
      { seq:9,  phase:"Phase I",   task:"1.8  Post-Migration Validation & UAT",        start_date:"2026-05-11", end_date:"2026-05-22", owner:"IT + Business",       priority:"High",     status:"Not Started", pct:0, deps:"1.4,1.5",  tools:"Checklist / Ticketing",         notes:"User acceptance testing; sign-off required",                 budget:500  },
      { seq:10, phase:"Phase I",   task:"1.9  File Server Decommission",               start_date:"2026-05-25", end_date:"2026-06-05", owner:"IT Admin",            priority:"Medium",   status:"Not Started", pct:0, deps:"1.8",      tools:"Windows Server",                notes:"Retire file servers after 30-day freeze period",             budget:0    },
      { seq:11, phase:"Phase I",   task:"1.10 Phase I Complete – Sign Off",            start_date:"2026-06-08", end_date:"2026-06-12", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"1.9",      tools:"—",                             notes:"Formal phase closure; lessons learned",                      budget:0    },
      { seq:12, phase:"Phase II",  task:"2.0  Project Kickoff – Phase II",             start_date:"2026-06-15", end_date:"2026-06-19", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"1.10",     tools:"MS Teams",                      notes:"Phase II stakeholder kick-off",                              budget:0    },
      { seq:13, phase:"Phase II",  task:"2.1  Entra ID Tenant Configuration",          start_date:"2026-06-15", end_date:"2026-06-26", owner:"Identity Admin",      priority:"Critical", status:"Not Started", pct:0, deps:"2.0",      tools:"Entra ID / Azure AD",           notes:"Configure tenant, domains, hybrid settings",                budget:2000 },
      { seq:14, phase:"Phase II",  task:"2.2  PowerSync Pro – Identity Migration",     start_date:"2026-06-22", end_date:"2026-07-03", owner:"Identity Admin",      priority:"Critical", status:"Not Started", pct:0, deps:"2.1",      tools:"PowerSync Pro",                 notes:"AD object sync; UPN mapping; pilot run",                     budget:4000 },
      { seq:15, phase:"Phase II",  task:"2.3  Intune MDM – Baseline Policies",         start_date:"2026-06-29", end_date:"2026-07-10", owner:"Endpoint Admin",      priority:"High",     status:"Not Started", pct:0, deps:"2.1",      tools:"Intune / Endpoint Manager",     notes:"Configure compliance, config profiles, app deploy",          budget:2500 },
      { seq:16, phase:"Phase II",  task:"2.4  Autopilot Enrollment – Pilot",           start_date:"2026-07-13", end_date:"2026-07-24", owner:"Endpoint Admin",      priority:"High",     status:"Not Started", pct:0, deps:"2.3",      tools:"Windows Autopilot",             notes:"Pilot device enrollment; Entra join testing",                budget:1000 },
      { seq:17, phase:"Phase II",  task:"2.5  Computer Migration – Full Rollout",      start_date:"2026-07-27", end_date:"2026-09-04", owner:"IT Helpdesk + Admin", priority:"Critical", status:"Not Started", pct:0, deps:"2.4",      tools:"Autopilot, Intune, PowerSync Pro",notes:"Phased device migration; profile transfer",                 budget:8000 },
      { seq:18, phase:"Phase II",  task:"2.6  Conditional Access Policies",            start_date:"2026-08-10", end_date:"2026-09-04", owner:"Security Admin",      priority:"Critical", status:"Not Started", pct:0, deps:"2.5",      tools:"Entra ID, Conditional Access",  notes:"MFA enforcement, compliant device, geo-restrictions",        budget:1500 },
      { seq:19, phase:"Phase II",  task:"2.7  Legacy App Compatibility Remediation",   start_date:"2026-08-03", end_date:"2026-08-28", owner:"App Team / IT",       priority:"High",     status:"Not Started", pct:0, deps:"2.4",      tools:"Azure App Proxy, SSPR",         notes:"Resolve apps incompatible with modern auth",                 budget:3000 },
      { seq:20, phase:"Phase II",  task:"2.8  Local Active Directory Decommission",    start_date:"2026-09-07", end_date:"2026-09-18", owner:"Identity Admin",      priority:"High",     status:"Not Started", pct:0, deps:"2.6,2.7",  tools:"Windows Server, AD DS",         notes:"Remove AD DS roles; DNS cleanup; DC retirement",             budget:0    },
      { seq:21, phase:"Phase II",  task:"2.9  Domain Controller Server Decommission",  start_date:"2026-09-21", end_date:"2026-09-25", owner:"IT Admin",            priority:"Medium",   status:"Not Started", pct:0, deps:"2.8",      tools:"Windows Server",                notes:"Retire domain controllers",                                  budget:0    },
      { seq:22, phase:"Phase II",  task:"2.10 Phase II Complete – Sign Off",           start_date:"2026-09-28", end_date:"2026-10-02", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"2.9",      tools:"—",                             notes:"Formal phase closure; zero on-prem identity infra",          budget:0    },
      { seq:23, phase:"Phase III", task:"3.0  Project Kickoff – Phase III",            start_date:"2026-10-05", end_date:"2026-10-09", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"2.10",     tools:"—",                             notes:"Confirm scope; HyperV vs SaaS decision gate",                budget:0    },
      { seq:24, phase:"Phase III", task:"3.1  HyperV vs Full SaaS – Decision Gate",   start_date:"2026-10-05", end_date:"2026-10-23", owner:"IT Manager / Finance",priority:"Critical", status:"Not Started", pct:0, deps:"3.0",      tools:"Excel, Cost Model",             notes:"TCO analysis: hardware, backup, licensing, mgmt cost",       budget:1000 },
      { seq:25, phase:"Phase III", task:"3.2  Local Management & Cloud Print Server",  start_date:"2026-10-12", end_date:"2026-10-30", owner:"IT Admin",            priority:"High",     status:"Not Started", pct:0, deps:"3.0",      tools:"Windows Server, Azure",         notes:"Build mgmt server; configure Azure Cloud Print proxy",       budget:4000 },
      { seq:26, phase:"Phase III", task:"3.3  VMPS – Azure Universal Print",           start_date:"2026-10-12", end_date:"2026-10-30", owner:"IT Admin",            priority:"High",     status:"Not Started", pct:0, deps:"3.2",      tools:"Azure Universal Print",         notes:"Migrate print queues; deploy print connectors",              budget:2000 },
      { seq:27, phase:"Phase III", task:"3.4  MRI02 (Spreadsheet Server) Migration",  start_date:"2026-10-26", end_date:"2026-11-27", owner:"IT + App Vendor",     priority:"High",     status:"Not Started", pct:0, deps:"3.1",      tools:"Vendor SaaS / HyperV",          notes:"Migrate to vendor cloud (preferred) or HyperV host",         budget:6000 },
      { seq:28, phase:"Phase III", task:"3.5  GlobalSearch01 Migration",               start_date:"2026-11-09", end_date:"2026-12-11", owner:"IT + App Vendor",     priority:"High",     status:"Not Started", pct:0, deps:"3.1",      tools:"Vendor SaaS / HyperV + Axcient",notes:"Migrate to vendor SaaS or HyperV",                           budget:5000 },
      { seq:29, phase:"Phase III", task:"3.6  HyperV Host Setup & Axcient Backup",     start_date:"2026-10-19", end_date:"2026-11-06", owner:"IT Admin",            priority:"Medium",   status:"Not Started", pct:0, deps:"3.1",      tools:"HyperV, Axcient",               notes:"Only if HyperV route chosen; provision host + backup",        budget:8000 },
      { seq:30, phase:"Phase III", task:"3.7  Post-Migration Testing & UAT",           start_date:"2026-12-14", end_date:"2026-12-18", owner:"IT + Business",       priority:"High",     status:"Not Started", pct:0, deps:"3.4,3.5",  tools:"Checklist / Ticketing",         notes:"Validate all workloads; user acceptance sign-off",           budget:500  },
      { seq:31, phase:"Phase III", task:"3.8  Final Decommission – All Legacy Servers",start_date:"2026-12-21", end_date:"2027-01-01", owner:"IT Admin",            priority:"High",     status:"Not Started", pct:0, deps:"3.7",      tools:"—",                             notes:"Retire all remaining on-prem servers",                       budget:0    },
      { seq:32, phase:"Phase III", task:"3.9  Final Documentation & Knowledge Base",   start_date:"2027-01-04", end_date:"2027-01-15", owner:"IT Admin / PM",       priority:"Medium",   status:"Not Started", pct:0, deps:"3.8",      tools:"Confluence / SharePoint",       notes:"As-built docs, runbooks, architecture diagrams",             budget:1500 },
      { seq:33, phase:"Phase III", task:"3.10 Project Complete – Executive Sign Off",  start_date:"2027-01-18", end_date:"2027-01-22", owner:"Project Manager",     priority:"Critical", status:"Not Started", pct:0, deps:"3.9",      tools:"—",                             notes:"Final lessons learned; handover to operations",              budget:0    },
    ];
    for (const d of deliverables) {
      await db.deliverables.insert({ ...d, updated_by: 'System', updated_at: now() });
    }
  }

  // Risks
  const rCount = await db.risks.count({});
  if (rCount === 0) {
    const risks = [
      { seq:1,  phase:"Phase I",   risk:"AI Copilot oversharing via SharePoint",         impact:"High",   likelihood:"Medium", mitigation:"Sensitivity labels + DLP before enabling Copilot; permissions audit", level:"High"   },
      { seq:2,  phase:"Phase I",   risk:"Data loss during file migration",                impact:"High",   likelihood:"Low",    mitigation:"Full pre-migration backup; BitTitan delta sync; validation checksums",  level:"Medium" },
      { seq:3,  phase:"Phase I",   risk:"User resistance / low adoption",                 impact:"Medium", likelihood:"Medium", mitigation:"Change management; Champions program; phased rollout",                  level:"Medium" },
      { seq:4,  phase:"Phase II",  risk:"Legacy apps incompatible with Entra ID",         impact:"High",   likelihood:"Medium", mitigation:"App compatibility audit pre-migration; hybrid join fallback",           level:"High"   },
      { seq:5,  phase:"Phase II",  risk:"Identity sync failure with PowerSync Pro",       impact:"High",   likelihood:"Low",    mitigation:"Phased rollout; rollback plan; dual-running for 30 days",               level:"Medium" },
      { seq:6,  phase:"Phase II",  risk:"GPO gaps in Intune MDM",                         impact:"Medium", likelihood:"Medium", mitigation:"GPO-to-Intune mapping exercise; ADMX templates in Intune",              level:"Medium" },
      { seq:7,  phase:"Phase III", risk:"Vendor SaaS unavailable for MRI02/GlobalSearch", impact:"High",   likelihood:"Medium", mitigation:"Vendor SaaS feasibility check Month 1; HyperV backup plan ready",      level:"High"   },
      { seq:8,  phase:"Phase III", risk:"Azure Cloud Print latency issues",               impact:"Medium", likelihood:"Low",    mitigation:"Local proxy server mitigates latency; pilot testing before rollout",    level:"Low"    },
      { seq:9,  phase:"All",       risk:"Scope creep / timeline overrun",                 impact:"Medium", likelihood:"Medium", mitigation:"Strict change control; weekly status cadence; clear phase gates",       level:"Medium" },
      { seq:10, phase:"All",       risk:"Key personnel unavailability",                   impact:"Medium", likelihood:"Low",    mitigation:"Cross-training; documented runbooks; vendor support SLAs",              level:"Low"    },
    ];
    for (const r of risks) {
      await db.risks.insert({ ...r, updated_by: 'System', updated_at: now() });
    }
  }

  // Milestones
  const mCount = await db.milestones.count({});
  if (mCount === 0) {
    const milestones = [
      { seq:1,  date_label:"Month 1, Week 1",  title:"Project Kickoff",                        description:"Stakeholder alignment; project charter sign-off; team onboarding",                         phase:"p1" },
      { seq:2,  date_label:"Month 1, Week 3",  title:"Data Audit Complete",                    description:"File server inventory done; redundant data removed; classification applied",               phase:"p1" },
      { seq:3,  date_label:"Month 2, Week 2",  title:"SharePoint Structure Live",              description:"SharePoint sites, libraries, and permissions configured; ready for migration",             phase:"p1" },
      { seq:4,  date_label:"Month 3, Week 1",  title:"MILESTONE: Migration Cutover",           description:"BitTitan final delta sync; users moved to SharePoint; file server read-only",             phase:"p1" },
      { seq:5,  date_label:"Month 4, Week 2",  title:"MILESTONE: Phase I Complete",            description:"Training complete; security policies active; file servers decommissioned",                 phase:"p1" },
      { seq:6,  date_label:"Month 4, Week 3",  title:"Phase II Kickoff",                       description:"Entra ID tenant review; PowerSync Pro configuration begins",                              phase:"p2" },
      { seq:7,  date_label:"Month 5, Week 3",  title:"Pilot Group Enrolled in Intune",         description:"20 pilot devices migrated to Entra join; feedback collected and applied",                 phase:"p2" },
      { seq:8,  date_label:"Month 7, Week 2",  title:"MILESTONE: All Devices Enrolled",        description:"100% device enrollment; Conditional Access policies enforced org-wide",                   phase:"p2" },
      { seq:9,  date_label:"Month 8, Week 2",  title:"MILESTONE: Phase II Complete",           description:"Local AD and domain controllers fully decommissioned",                                     phase:"p2" },
      { seq:10, date_label:"Month 8, Week 3",  title:"Phase III Kickoff + Decision Gate",      description:"HyperV vs Full SaaS decision confirmed; vendor feasibility results reviewed",             phase:"p3" },
      { seq:11, date_label:"Month 9, Week 2",  title:"Azure Cloud Print Live",                 description:"Universal Print deployed; local proxy operational; VMPS retired",                         phase:"p3" },
      { seq:12, date_label:"Month 11, Week 1", title:"MILESTONE: MRI02 & GlobalSearch Migrated",description:"Both workloads live on new platform; validation complete",                              phase:"p3" },
      { seq:13, date_label:"Month 12, Week 2", title:"PROJECT COMPLETE",                       description:"All servers decommissioned; full cloud/SaaS environment live; documentation finalized",   phase:"p3" },
    ];
    for (const m of milestones) {
      await db.milestones.insert({ ...m, updated_by: 'System', updated_at: now() });
    }
  }
}

// ═══════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════
function now() { return new Date().toISOString().replace('T', ' ').substring(0, 19); }

async function logActivity(user, action, entityType, entityId, details) {
  await db.activity.insert({ user_name: user, action, entity_type: entityType, entity_id: entityId, details, ts: now() });
}

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(msg); });
}

function authMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid or expired token' }); }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// ═══════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const user = await db.users.findOne({ username: username.trim().toLowerCase() });
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid username or password' });
  const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, maxAge: 7 * 86400000, sameSite: 'lax' });
  res.json({ ok: true, token, user: { id: user._id, username: user.username, role: user.role } });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

app.get('/api/auth/me', authMiddleware, (req, res) => res.json({ user: req.user }));

// ── Users ──────────────────────────────────────────────────
app.get('/api/users', authMiddleware, adminOnly, async (req, res) => {
  const users = await db.users.find({}, { password: 0 });
  res.json(users.sort((a, b) => a.username.localeCompare(b.username)));
});

app.post('/api/users', authMiddleware, adminOnly, async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const exists = await db.users.findOne({ username: username.trim().toLowerCase() });
  if (exists) return res.status(409).json({ error: 'Username already exists' });
  const hash = bcrypt.hashSync(password, 10);
  const newUser = await db.users.insert({ username: username.trim().toLowerCase(), password: hash, role: role || 'editor', createdAt: now() });
  await logActivity(req.user.username, 'created_user', 'user', newUser._id, `Created user: ${username}`);
  res.json({ ok: true, id: newUser._id });
});

app.delete('/api/users/:id', authMiddleware, adminOnly, async (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: "Can't delete yourself" });
  await db.users.remove({ _id: req.params.id });
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════
//  DATA — GET ALL
// ═══════════════════════════════════════════════════════════
app.get('/api/all', authMiddleware, async (req, res) => {
  const [deliverables, risks, milestones, settingsArr, activityLog] = await Promise.all([
    db.deliverables.find({}).then(r => r.sort((a,b) => a.seq - b.seq)),
    db.risks.find({}).then(r => r.sort((a,b) => a.seq - b.seq)),
    db.milestones.find({}).then(r => r.sort((a,b) => a.seq - b.seq)),
    db.settings.find({ _id: 'main' }),
    db.activity.find({}).then(r => r.sort((a,b) => b.ts.localeCompare(a.ts)).slice(0, 60)),
  ]);
  res.json({ deliverables, risks, milestones, pageSettings: settingsArr[0] || {}, activityLog });
});

// ═══════════════════════════════════════════════════════════
//  DELIVERABLES
// ═══════════════════════════════════════════════════════════
app.post('/api/deliverables', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username;
  const maxSeq = await db.deliverables.find({}).then(r => r.length ? Math.max(...r.map(x => x.seq || 0)) : 0);
  const row = await db.deliverables.insert({ ...d, seq: maxSeq + 1, updated_by: user, updated_at: now() });
  await logActivity(user, 'created', 'deliverable', row._id, `Added: ${d.task}`);
  broadcast({ type: 'deliverable_created', data: row, by: user });
  res.json(row);
});

app.put('/api/deliverables/:id', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username, id = req.params.id;
  const old = await db.deliverables.findOne({ _id: id });
  if (!old) return res.status(404).json({ error: 'Not found' });
  await db.deliverables.update({ _id: id }, { $set: { ...d, updated_by: user, updated_at: now() } });
  const row = await db.deliverables.findOne({ _id: id });
  const changes = [];
  if (old.status !== d.status) changes.push(`status: "${old.status}" → "${d.status}"`);
  if (old.pct !== (d.pct || 0)) changes.push(`progress: ${old.pct}% → ${d.pct || 0}%`);
  if (old.owner !== d.owner) changes.push(`owner: "${old.owner}" → "${d.owner}"`);
  await logActivity(user, 'updated', 'deliverable', id, changes.length ? changes.join(' | ') : `Edited: ${d.task}`);
  broadcast({ type: 'deliverable_updated', data: row, by: user, changes });
  res.json(row);
});

app.patch('/api/deliverables/:id/status', authMiddleware, async (req, res) => {
  const { status, pct } = req.body, user = req.user.username, id = req.params.id;
  const old = await db.deliverables.findOne({ _id: id });
  if (!old) return res.status(404).json({ error: 'Not found' });
  await db.deliverables.update({ _id: id }, { $set: { status, pct: pct ?? old.pct, updated_by: user, updated_at: now() } });
  const row = await db.deliverables.findOne({ _id: id });
  const changes = [];
  if (old.status !== status) changes.push(`status: "${old.status}" → "${status}"`);
  if (pct !== undefined && old.pct !== pct) changes.push(`progress: ${old.pct}% → ${pct}%`);
  await logActivity(user, 'status_update', 'deliverable', id, changes.join(' | '));
  broadcast({ type: 'deliverable_updated', data: row, by: user, changes });
  res.json(row);
});

app.delete('/api/deliverables/:id', authMiddleware, async (req, res) => {
  const id = req.params.id, user = req.user.username;
  const row = await db.deliverables.findOne({ _id: id });
  await db.deliverables.remove({ _id: id });
  await logActivity(user, 'deleted', 'deliverable', id, `Deleted: ${row?.task}`);
  broadcast({ type: 'deliverable_deleted', id, by: user });
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════
//  RISKS
// ═══════════════════════════════════════════════════════════
app.post('/api/risks', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username;
  const maxSeq = await db.risks.find({}).then(r => r.length ? Math.max(...r.map(x => x.seq || 0)) : 0);
  const row = await db.risks.insert({ ...d, seq: maxSeq + 1, updated_by: user, updated_at: now() });
  await logActivity(user, 'created', 'risk', row._id, `Added risk: ${d.risk}`);
  broadcast({ type: 'risk_created', data: row, by: user });
  res.json(row);
});

app.put('/api/risks/:id', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username, id = req.params.id;
  await db.risks.update({ _id: id }, { $set: { ...d, updated_by: user, updated_at: now() } });
  const row = await db.risks.findOne({ _id: id });
  await logActivity(user, 'updated', 'risk', id, `Updated risk: ${d.risk}`);
  broadcast({ type: 'risk_updated', data: row, by: user });
  res.json(row);
});

app.delete('/api/risks/:id', authMiddleware, async (req, res) => {
  const id = req.params.id, user = req.user.username;
  const row = await db.risks.findOne({ _id: id });
  await db.risks.remove({ _id: id });
  await logActivity(user, 'deleted', 'risk', id, `Deleted risk: ${row?.risk}`);
  broadcast({ type: 'risk_deleted', id, by: user });
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════
//  MILESTONES
// ═══════════════════════════════════════════════════════════
app.post('/api/milestones', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username;
  const maxSeq = await db.milestones.find({}).then(r => r.length ? Math.max(...r.map(x => x.seq || 0)) : 0);
  const row = await db.milestones.insert({ ...d, seq: maxSeq + 1, updated_by: user, updated_at: now() });
  await logActivity(user, 'created', 'milestone', row._id, `Added milestone: ${d.title}`);
  broadcast({ type: 'milestone_created', data: row, by: user });
  res.json(row);
});

app.put('/api/milestones/:id', authMiddleware, async (req, res) => {
  const d = req.body, user = req.user.username, id = req.params.id;
  await db.milestones.update({ _id: id }, { $set: { ...d, updated_by: user, updated_at: now() } });
  const row = await db.milestones.findOne({ _id: id });
  await logActivity(user, 'updated', 'milestone', id, `Updated: ${d.title}`);
  broadcast({ type: 'milestone_updated', data: row, by: user });
  res.json(row);
});

app.delete('/api/milestones/:id', authMiddleware, async (req, res) => {
  const id = req.params.id, user = req.user.username;
  const row = await db.milestones.findOne({ _id: id });
  await db.milestones.remove({ _id: id });
  await logActivity(user, 'deleted', 'milestone', id, `Deleted: ${row?.title}`);
  broadcast({ type: 'milestone_deleted', id, by: user });
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════
//  PAGE SETTINGS
// ═══════════════════════════════════════════════════════════
app.put('/api/settings', authMiddleware, adminOnly, async (req, res) => {
  const d = req.body, user = req.user.username;
  await db.settings.update({ _id: 'main' }, { $set: { title: d.title, subtitle: d.subtitle, badges: d.badges } }, { upsert: true });
  const row = await db.settings.findOne({ _id: 'main' });
  await logActivity(user, 'updated', 'settings', 'main', 'Page settings updated');
  broadcast({ type: 'settings_updated', data: row, by: user });
  res.json(row);
});

// ── Activity log ───────────────────────────────────────────
app.get('/api/activity', authMiddleware, async (req, res) => {
  const logs = await db.activity.find({});
  res.json(logs.sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 100));
});

// ── WebSocket ping ─────────────────────────────────────────
wss.on('connection', ws => {
  ws.on('message', msg => {
    try { const d = JSON.parse(msg); if (d.type === 'ping') ws.send(JSON.stringify({ type: 'pong' })); } catch {}
  });
  ws.on('error', () => {});
});

// ── SPA fallback ───────────────────────────────────────────
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// ═══════════════════════════════════════════════════════════
//  START
// ═══════════════════════════════════════════════════════════
seedData().then(() => {
  server.listen(PORT, () => {
    console.log(`\n✅ Project Plan App running → http://localhost:${PORT}`);
    console.log(`👤 Login: admin / admin123`);
    console.log(`📡 WebSocket real-time sync active`);
    console.log(`\n⚠️  To share with your global team, see README.md\n`);
  });
}).catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});
