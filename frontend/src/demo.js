// The public demo at /demo. It answers the same requests as the Django API, but from sample
// data kept in this browser tab, so it opens at once and never touches the real server.
// The rules here copy the backend: leads/assignment.py, leads/services.py, ai/services.py.
const KEY = "buildflow_demo";

const STAGES = { new: "New Lead", contacted: "Contacted", site_visit_scheduled: "Site Visit Scheduled", site_visit_completed: "Site Visit Completed", proposal_sent: "Proposal Sent", negotiation: "Negotiation", won: "Won", lost: "Lost" };
const PROJECTS = { residential: "Residential House", office: "Office Interior", commercial: "Commercial", renovation: "Renovation", villa: "Villa Construction" };
const TIMELINES = { immediate: "Immediate", one_month: "1 Month", three_months: "3 Months", not_decided: "Not Decided" };
const ACTIVITY = { call: "Call", email: "Email", meeting: "Meeting", note: "Note", proposal: "Proposal", stage_changed: "Stage Changed", assigned: "Assigned" };
const SOURCES = ["Facebook Ads", "Instagram Ads", "Referral", "Walk-in", "Website Form"].map((name, i) => ({ id: i + 1, name, is_active: true }));
const LOST_REASONS = ["Budget mismatch", "Competitor Selected", "No Response", "Too Expensive"].map((name, i) => ({ id: i + 1, name, is_active: true }));
const HIGH_BUDGET = 2500000;

const daysAgo = (days) => new Date(Date.now() - days * 864e5).toISOString();
const dateIn = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

function person(id, first, last, role, cities = "") {
  const username = first.toLowerCase();
  return { id, username, first_name: first, last_name: last, email: `${username}@urbannest.example`, role, city_coverage: cities, team_visibility: role !== "executive", is_active: true, organization_detail: { id: 1, name: "UrbanNest Constructions" } };
}

function seed() {
  const db = {
    seq: 100, lastRoundRobin: null, activities: [], proposals: [], meetings: [], emails: [], clients: [], leads: [],
    users: [person(1, "Rajat", "Malhotra", "admin"), person(2, "Leena", "Fernandes", "manager"), person(3, "Aarti", "Verma", "executive", "Indore, Bhopal"), person(4, "Rohan", "Desai", "executive", "Raipur, Bilaspur"), person(5, "Sameer", "Khan", "executive", "Nagpur, Pune")],
  };
  // name, city, project, budget, timeline, stage, source, owner, days ago, note, extra
  const rows = [
    ["Vikram Sethi", "Raipur", "commercial", 12000000, "one_month", "won", 3, 4, 74, "Ground plus two floors, showroom below and offices above.", { deal_value: 11800000, won_date: daysAgo(20) }],
    ["Nandini Rao", "Bhopal", "renovation", 1400000, "immediate", "won", 5, 3, 61, "Kitchen and two bathrooms. Wants premium fittings.", { deal_value: 1450000, won_date: daysAgo(12) }],
    ["Yusuf Ali", "Pune", "office", 3200000, "one_month", "won", 1, 5, 55, "40 seats, two meeting rooms and a pantry.", { deal_value: 3050000, won_date: daysAgo(6) }],
    ["Harish Chandra", "Indore", "renovation", 700000, "three_months", "lost", 2, 3, 48, "Asked for three quotes.", { lost_reason: 4 }],
    ["Pooja Bansal", "Nagpur", "residential", 2600000, "not_decided", "lost", 1, 5, 40, "Plot papers were not ready.", { lost_reason: 3 }],
    ["Anil Gupta", "Nagpur", "residential", 4600000, "three_months", "negotiation", 5, 5, 30, "Wants the price fixed for steel and cement."],
    ["Farah Siddiqui", "Indore", "office", 2200000, "one_month", "proposal_sent", 3, 3, 22, "Dental clinic with three chairs and a waiting area."],
    ["Deepak Nair", "Pune", "villa", 9500000, "three_months", "site_visit_completed", 1, 5, 17, "Plot size: 3200 sq ft. Road access: good. Wants premium finish.", { site_visit_date: dateIn(-3), site_visit_engineer: "Amit" }],
    ["Sunil Patel", "Bilaspur", "residential", 3800000, "one_month", "site_visit_scheduled", 2, 4, 11, "Owns the plot. Interested in a 3BHK duplex.", { site_visit_date: dateIn(2), site_visit_engineer: "Amit" }],
    ["Ritu Malhotra", "Bhopal", "residential", 5200000, "not_decided", "contacted", 5, 3, 8, "Wants to see a finished house first."],
    ["Karan Joshi", "Pune", "renovation", 900000, "immediate", "contacted", 3, 5, 5, "Water leakage on the terrace, needs work before the rains."],
    ["Manish Tiwari", "Raipur", "office", 1800000, "three_months", "new", 1, 4, 2, "Filled the form on the website."],
    ["Shruti Kulkarni", "Indore", "villa", 8500000, "one_month", "new", 2, 3, 1, "Asked for a call after 6 pm. Wants premium finish."],
    ["Gaurav Mishra", "Jabalpur", "commercial", 6000000, "immediate", "new", 4, null, 0.2, "Walked in to the office. Needs a warehouse."],
  ];
  rows.forEach(([name, city, project_type, budget, timeline, stage, source, assigned_to, age, notes, extra], i) => {
    const id = i + 1;
    db.leads.push({
      id, name, city, project_type, budget, timeline, stage, source, assigned_to, notes, phone: `+91 90000 000${String(id).padStart(2, "0")}`, email: `${name.split(" ")[0].toLowerCase()}@example.com`,
      site_visit_date: null, site_visit_engineer: "", deal_value: null, won_date: null, lost_reason: null, created_at: daysAgo(age),
      assignment_method: assigned_to ? "city_match" : "", assignment_reason: assigned_to ? `Matched lead city '${city}' with salesperson city coverage.` : "", ...extra,
    });
    log(db, id, "note", "Lead created.", age);
    if (assigned_to) log(db, id, "assigned", `Lead assigned to ${db.users.find((u) => u.id === assigned_to).email}.`, age - 0.05);
    if (stage !== "new") log(db, id, "call", notes, age * 0.8);
    if (["proposal_sent", "negotiation", "won"].includes(stage)) {
      const output = proposalFor(db.leads[i]);
      db.proposals.push({ id: ++db.seq, lead: id, title: output.title, proposal_text: output.proposal_text, amount: budget, status: stage === "proposal_sent" ? "draft" : "approved", created_at: daysAgo(age * 0.5) });
      log(db, id, "proposal", `Proposal draft created: ${output.title}.`, age * 0.5);
    }
    if (stage === "won") {
      log(db, id, "stage_changed", "Stage changed from Negotiation to Won.", (Date.now() - new Date(extra.won_date)) / 864e5);
      db.clients.push({ id: ++db.seq, lead: id, name, project_value: extra.deal_value, project_type });
    }
    if (stage === "lost") log(db, id, "stage_changed", "Stage changed from Contacted to Lost.", age * 0.6);
    if (["site_visit_scheduled", "contacted", "proposal_sent"].includes(stage)) {
      db.emails.unshift({ id: ++db.seq, lead: id, recipient: db.leads[i].email, subject: `Next steps for your ${PROJECTS[project_type]}`, body: followUpFor(db.leads[i]).email_message, status: stage === "contacted" ? "draft" : "sent" });
    }
  });
  db.activities.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return db;
}

export const demoUser = () => (sessionStorage.getItem(KEY) ? { id: 1, email: "rajat@urbannest.example", role: "admin" } : null);
export const startDemo = () => sessionStorage.setItem(KEY, JSON.stringify(seed()));
export const endDemo = () => sessionStorage.removeItem(KEY);

function log(db, lead, type, description, age) {
  const entry = { id: ++db.seq, lead, type, type_label: ACTIVITY[type], description, created_at: daysAgo(age || 0) };
  if (age === undefined) db.activities.unshift(entry);
  else db.activities.push(entry);
}

function fail(data, status = 400) {
  throw Object.assign(new Error("Demo request refused"), { response: { status, data } });
}

function leadView(db, lead) {
  return {
    ...lead, stage_label: STAGES[lead.stage], project_type_label: PROJECTS[lead.project_type], timeline_label: TIMELINES[lead.timeline],
    source_detail: SOURCES.find((s) => s.id === lead.source), assigned_to_detail: db.users.find((u) => u.id === lead.assigned_to) || null, lost_reason_detail: LOST_REASONS.find((r) => r.id === lead.lost_reason) || null,
  };
}

const proposalView = (p) => ({ ...p, status_label: p.status === "approved" ? "Approved" : "Draft" });
const emailView = (e) => ({ ...e, status_label: e.status === "sent" ? "Sent" : "Draft" });
const percent = (part, total) => (total ? Math.round((part / total) * 10000) / 100 : 0);
const sum = (leads) => leads.reduce((total, lead) => total + Number(lead.deal_value || 0), 0);
const isOpen = (lead) => !["won", "lost"].includes(lead.stage);

function autoAssign(db, lead) {
  const team = db.users.filter((u) => u.role === "executive");
  const city = (lead.city || "").trim().toLowerCase();
  const match = city && team.find((u) => u.city_coverage.toLowerCase().split(",").some((c) => c.trim() === city));
  if (match) return [match, "city_match", `Matched lead city '${lead.city}' with salesperson city coverage.`];
  if (Number(lead.budget) >= HIGH_BUDGET) {
    const rate = (u) => {
      const mine = db.leads.filter((l) => l.assigned_to === u.id);
      return mine.length ? mine.filter((l) => l.stage === "won").length / mine.length : 0;
    };
    return [[...team].sort((a, b) => rate(b) - rate(a))[0], "high_budget_conversion", "High budget lead assigned to the best current converter."];
  }
  const next = team[(team.findIndex((u) => u.id === db.lastRoundRobin) + 1) % team.length];
  db.lastRoundRobin = next.id;
  return [next, "round_robin", "No city or budget match, so lead assigned by round robin."];
}

function addLead(db, data) {
  if (data.budget && Number(data.budget) <= 0) fail({ budget: ["Budget must be greater than zero."] });
  const lead = {
    site_visit_date: null, site_visit_engineer: "", deal_value: null, won_date: null, lost_reason: null, notes: "", ...data,
    id: ++db.seq, stage: "new", created_at: daysAgo(0), assignment_method: data.assigned_to ? "manual" : "", assignment_reason: data.assigned_to ? "Chosen when the lead was added." : "",
  };
  if (!lead.assigned_to && data.auto !== false) {
    const [user, method, reason] = autoAssign(db, lead);
    Object.assign(lead, { assigned_to: user.id, assignment_method: method, assignment_reason: reason });
  }
  db.leads.push(lead);
  log(db, lead.id, "note", "Lead created.");
  return lead;
}

function moveStage(db, lead, { stage, deal_value, lost_reason }) {
  const proposals = db.proposals.filter((p) => p.lead === lead.id);
  if (lead.stage === "won") fail(["Won leads are converted to clients and cannot be moved from this action."]);
  if (stage === "won" && !proposals.some((p) => p.status === "approved")) fail(["Won leads require an approved proposal."]);
  if (stage === "proposal_sent" && !proposals.length) fail(["Proposal Sent requires at least one proposal draft."]);
  log(db, lead.id, "stage_changed", `Stage changed from ${STAGES[lead.stage]} to ${STAGES[stage]}.`);
  Object.assign(lead, { stage, lost_reason: stage === "lost" ? lost_reason : null });
  if (stage === "won") {
    Object.assign(lead, { deal_value: Number(deal_value), won_date: daysAgo(0) });
    db.clients.unshift({ id: ++db.seq, lead: lead.id, name: lead.name, project_value: lead.deal_value, project_type: lead.project_type });
  }
  return leadView(db, lead);
}

function scoreFor(lead) {
  const budget = Number(lead.budget || 0);
  let score = 45;
  if (budget >= 5000000) score += 25;
  else if (budget >= 1000000) score += 15;
  if (["immediate", "one_month"].includes(lead.timeline)) score += 15;
  if (["site_visit_scheduled", "site_visit_completed", "proposal_sent", "negotiation"].includes(lead.stage)) score += 10;
  if ((lead.notes || "").toLowerCase().includes("premium")) score += 5;
  return { score: Math.min(score, 95), reason: "Score based on budget, timeline urgency, engagement stage, and notes.", recommended_action: "Send a tailored follow-up and move toward proposal approval." };
}

function followUpFor(lead) {
  const project = PROJECTS[lead.project_type];
  return {
    email_message: `Hi ${lead.name}, thank you for discussing ${project} with UrbanNest Constructions. We can prepare a clear estimate and next-step plan after confirming your site details and timeline.`,
    call_script: `Confirm ${lead.name}'s project scope, budget comfort, timeline, site visit availability, and decision process.`,
    whatsapp_text: `Hi ${lead.name}, thanks for your interest in UrbanNest. I can share the next steps and estimate for your ${project}. What time is good for a quick call?`,
  };
}

function proposalFor(lead) {
  const project = PROJECTS[lead.project_type];
  return {
    title: `${project} Proposal for ${lead.name}`,
    amount: Number(lead.budget || 0),
    proposal_text: [
      `Project Understanding\nUrbanNest understands that ${lead.name} is planning ${project}.`,
      "Scope of Work\nSite assessment, planning support, material coordination, execution milestones, and final handover.",
      "Estimated Timeline\nTimeline will be finalized after site visit and scope confirmation.",
      `Price Estimate\nIndicative estimate: Rs. ${Number(lead.budget || 0).toLocaleString("en-IN")}.`,
      "Terms and Assumptions\nFinal pricing depends on site condition, selected materials, and approved drawings.",
      "Next Steps\nApprove the draft scope and schedule a site visit.",
    ].join("\n\n"),
  };
}

/** One-page PDF of a proposal, written by hand so the demo needs no PDF library. */
function proposalPdf(proposal) {
  const lines = proposal.proposal_text.split("\n").flatMap((line) => line.match(/.{1,88}(\s|$)/g) || [""]);
  const text = ["UrbanNest Constructions", proposal.title, "", ...lines, "", "Sample proposal from the BuildFlow CRM demo."]
    .map((line) => `(${line.trim().replace(/[^\x20-\x7e]/g, "?").replace(/[\\()]/g, "\\$&")}) Tj T*`).join("\n");
  const stream = `BT /F1 11 Tf 16 TL 56 780 Td\n${text}\nET`;
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>", `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  return new Blob([`${pdf}xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${pdf.length}\n%%EOF`], { type: "application/pdf" });
}

async function importCsv(db, form) {
  const file = form.get("file");
  if (!/\.csv$/i.test(file.name)) fail({ file: ["The demo reads .csv files. In Excel, use Save As and pick CSV."] });
  const rows = (await file.text()).replace(/^\uFEFF/, "").split(/\r?\n/).filter((row) => row.trim())
    .map((row) => [...row.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1]?.replaceAll('""', '"') ?? m[2]).trim()));
  const headers = (rows.shift() || []).map((h) => h.toLowerCase());
  const summary = { created: 0, skipped: 0, errors: [] };
  rows.slice(0, 200).forEach((cells, i) => {
    const pick = (...names) => cells[headers.findIndex((h) => names.includes(h))] || "";
    const name = pick("name", "full name", "full_name");
    const phone = pick("phone", "mobile");
    const reason = !name || !phone ? "Name and phone are required." : db.leads.some((l) => l.phone === phone) ? "This phone number is already in the CRM." : "";
    if (reason) {
      summary.skipped += 1;
      summary.errors.push({ row: i + 2, reason });
      return;
    }
    const key = (labels, text, fallback) => Object.keys(labels).find((k) => k === text.toLowerCase() || labels[k].toLowerCase() === text.toLowerCase()) || fallback;
    addLead(db, {
      name, phone, email: pick("email"), city: pick("city"), notes: pick("notes"), budget: Number(pick("budget").replace(/[^\d.]/g, "")) || null,
      project_type: key(PROJECTS, pick("project type", "project_type"), "residential"), timeline: key(TIMELINES, pick("timeline"), "not_decided"),
      source: SOURCES.find((s) => s.name.toLowerCase() === pick("source").toLowerCase())?.id || Number(form.get("default_source")) || 5,
      assigned_to: Number(form.get("assigned_to")) || null, auto: form.get("auto_assign") !== "false",
    });
    summary.created += 1;
  });
  return summary;
}

const find = (list, id) => list.find((item) => item.id === Number(id)) || fail({ detail: "Not found." }, 404);
const newest = (list) => [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));

const ROUTES = [
  ["get", "/leads", ({ db, query }) => {
    const all = newest(db.leads).filter((l) => !query.get("stage") || l.stage === query.get("stage"));
    const size = Number(query.get("page_size")) || 20;
    const page = Number(query.get("page")) || 1;
    return { count: all.length, next: page * size < all.length ? "more" : null, results: all.slice((page - 1) * size, page * size).map((l) => leadView(db, l)) };
  }],
  ["post", "/leads", ({ db, body }) => leadView(db, addLead(db, body))],
  ["post", "/leads/import-file", ({ db, body }) => importCsv(db, body)],
  ["get", "/leads/:id", ({ db, id }) => ({ ...leadView(db, find(db.leads, id)), activities: db.activities.filter((a) => a.lead === Number(id)) })],
  ["patch", "/leads/:id/stage", ({ db, id, body }) => moveStage(db, find(db.leads, id), body)],
  ["patch", "/leads/:id/assign", ({ db, id, body }) => {
    const lead = find(db.leads, id);
    const user = find(db.users, body.assigned_to);
    if (user.role !== "executive") fail({ detail: "Leads can only be assigned to sales executives." });
    Object.assign(lead, { assigned_to: user.id, assignment_method: "manual", assignment_reason: `Manually assigned by ${demoUser().email}.` });
    log(db, lead.id, "assigned", `Lead assigned to ${user.email}.`);
    return leadView(db, lead);
  }],
  ["post", "/leads/:id/contact", ({ db, id, body }) => {
    const lead = find(db.leads, id);
    Object.assign(lead, { stage: "contacted", notes: `${lead.notes}\n${body.note || ""}`.trim() });
    log(db, lead.id, "call", body.note || "Lead contacted.");
    return leadView(db, lead);
  }],
  ["post", "/leads/:id/schedule-site-visit", ({ db, id, body }) => {
    const lead = find(db.leads, id);
    Object.assign(lead, { stage: "site_visit_scheduled", site_visit_date: body.site_visit_date, site_visit_engineer: body.site_visit_engineer });
    log(db, lead.id, "meeting", `Site visit scheduled for ${body.site_visit_date} with ${body.site_visit_engineer}.`);
    return leadView(db, lead);
  }],
  ["post", "/leads/:id/complete-site-visit", ({ db, id, body }) => {
    const lead = find(db.leads, id);
    Object.assign(lead, { stage: "site_visit_completed", notes: `${lead.notes}\n${body.note}`.trim() });
    log(db, lead.id, "meeting", body.note);
    return leadView(db, lead);
  }],
  ["post", "/leads/:id/reopen", ({ db, id, body }) => {
    const view = moveStage(db, find(db.leads, id), { stage: "contacted" });
    log(db, Number(id), "note", body.note);
    return view;
  }],
  ["get", "/lead-sources", () => SOURCES],
  ["get", "/lost-reasons", () => LOST_REASONS],
  ["get", "/clients", ({ db }) => db.clients],
  ["get", "/users", ({ db }) => db.users],
  ["post", "/users", ({ db, body }) => {
    if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) fail({ email: ["A user with this email already exists."] });
    const user = { ...person(++db.seq, body.username, "", body.role, body.city_coverage), first_name: body.first_name, last_name: body.last_name, username: body.username, email: body.email };
    db.users.push(user);
    return user;
  }],
  ["get", "/proposals", ({ db, query }) => newest(db.proposals).filter((p) => p.lead === Number(query.get("lead"))).map(proposalView)],
  ["post", "/proposals", ({ db, body }) => {
    const proposal = { ...body, id: ++db.seq, status: "draft", created_at: daysAgo(0) };
    db.proposals.push(proposal);
    log(db, body.lead, "proposal", `Proposal draft created: ${body.title}.`);
    return proposalView(proposal);
  }],
  ["patch", "/proposals/:id/approve", ({ db, id }) => {
    const proposal = find(db.proposals, id);
    proposal.status = "approved";
    log(db, proposal.lead, "proposal", `Proposal approved: ${proposal.title}.`);
    return proposalView(proposal);
  }],
  ["get", "/proposals/:id/pdf", ({ db, id }) => proposalPdf(find(db.proposals, id))],
  ["get", "/meetings", ({ db, query }) => newest(db.meetings).filter((m) => m.lead === Number(query.get("lead")))],
  ["post", "/meetings", ({ db, body }) => {
    const meeting = { ...body, id: ++db.seq, created_at: daysAgo(0), summary: body.raw_notes.slice(0, 240), action_items: ["Prepare estimate", "Confirm site visit", "Share material options"], risks: ["Budget and finish quality may need alignment"], next_follow_up_date: "Within 3 days" };
    db.meetings.push(meeting);
    log(db, body.lead, "meeting", "Meeting notes summarized with AI.");
    return meeting;
  }],
  ["get", "/communications/emails", ({ db }) => db.emails.map(emailView)],
  ["post", "/communications/emails", ({ db, body }) => {
    const email = { ...body, id: ++db.seq, status: "draft" };
    db.emails.unshift(email);
    return emailView(email);
  }],
  ["post", "/communications/emails/:id/send", ({ db, id }) => {
    const email = find(db.emails, id);
    email.status = "sent";
    log(db, email.lead, "email", `Email sent to ${email.recipient} (demo, no real email).`);
    return emailView(email);
  }],
  ["post", "/ai/score-lead", ({ db, body }) => aiReply(body, scoreFor(find(db.leads, body.lead_id)))],
  ["post", "/ai/follow-up", ({ db, body }) => aiReply(body, followUpFor(find(db.leads, body.lead_id)))],
  ["post", "/ai/proposal", ({ db, body }) => aiReply(body, proposalFor(find(db.leads, body.lead_id)))],
  ["get", "/dashboard/overview", ({ db }) => {
    const won = db.leads.filter((l) => l.stage === "won");
    return { total_leads: db.leads.length, active_leads: db.leads.filter(isOpen).length, conversion_rate: percent(won.length, db.leads.length), estimated_revenue: sum(won), recent_activities: db.activities.slice(0, 8) };
  }],
  ["get", "/dashboard/sources", ({ db }) => SOURCES.map((s) => ({ source: s.name, count: db.leads.filter((l) => l.source === s.id).length })).filter((s) => s.count).sort((a, b) => b.count - a.count)],
  ["get", "/dashboard/funnel", ({ db }) => Object.entries(STAGES).map(([stage, label]) => ({ stage, label, count: db.leads.filter((l) => l.stage === stage).length }))],
  ["get", "/dashboard/sales-performance", ({ db }) => db.users.filter((u) => u.role === "executive").map((u) => {
    const mine = db.leads.filter((l) => l.assigned_to === u.id);
    const won = mine.filter((l) => l.stage === "won");
    return {
      id: u.id, name: `${u.first_name} ${u.last_name}`.trim() || u.email, email: u.email, city_coverage: u.city_coverage, assigned_leads: mine.length, active_leads: mine.filter(isOpen).length, won_leads: won.length,
      lost_leads: mine.filter((l) => l.stage === "lost").length, conversion_rate: percent(won.length, mine.length), contact_rate: percent(mine.filter((l) => !["new", "lost"].includes(l.stage)).length, mine.length), revenue: sum(won),
    };
  })],
].map(([method, path, handle]) => [method, new RegExp(`^${path.replace(":id", "(\\d+)")}$`), handle]);

const aiReply = (body, output) => ({ provider: "sample reply", fallback_used: false, input_snapshot: { lead_id: body.lead_id }, output });

/** Stands in for the network: axios calls this instead of the server while the demo is open. */
export async function demoAdapter(config) {
  const url = new URL(config.url, "http://demo");
  const path = url.pathname.replace(/\/$/, "");
  const db = JSON.parse(sessionStorage.getItem(KEY));
  const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
  if (path.startsWith("/ai/") || path === "/meetings") await new Promise((done) => setTimeout(done, config.method === "post" ? 700 : 0));
  for (const [method, pattern, handle] of ROUTES) {
    const match = method === config.method && path.match(pattern);
    if (!match) continue;
    const data = await handle({ db, id: match[1], query: url.searchParams, body });
    if (method !== "get") sessionStorage.setItem(KEY, JSON.stringify(db));
    return { data, status: 200, statusText: "OK", headers: {}, config };
  }
  return fail({ detail: `The demo has no answer for ${config.method} ${path}.` }, 404);
}
