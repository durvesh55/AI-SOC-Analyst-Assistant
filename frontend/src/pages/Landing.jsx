import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import "./landing.css";

/* ------------------------------------------------------------------ data */
const GITHUB = "https://github.com/durvesh55/AI-SOC-Analyst-Assistant";

const FEED = [
  { sev: "Critical", title: "Encoded PowerShell spawned by winword.exe", host: "ws-fin-07", tech: "T1059.001", tactic: "Execution" },
  { sev: "High", title: "47 failed SSH logins for root in 5 minutes", host: "srv-ssh-01", tech: "T1110", tactic: "Credential Access" },
  { sev: "High", title: "Phishing attachment invoice.docm reported", host: "mail-gw", tech: "T1566", tactic: "Initial Access" },
  { sev: "Critical", title: "mimikatz touching lsass.exe on domain controller", host: "dc-02", tech: "T1003", tactic: "Credential Access" },
  { sev: "Medium", title: "Port scan across 40 internal hosts", host: "ws-dev-11", tech: "T1046", tactic: "Discovery" },
  { sev: "High", title: "SQL injection against customer portal", host: "web-portal-01", tech: "T1190", tactic: "Initial Access" },
  { sev: "Critical", title: "4.2 GB upload to unsanctioned cloud storage", host: "ws-eng-03", tech: "T1567", tactic: "Exfiltration" },
  { sev: "Medium", title: "Impossible travel: India and Brazil in 20 min", host: "vpn-gw", tech: "T1078", tactic: "Initial Access" },
  { sev: "Low", title: "Off-hours VPN login from a known device", host: "vpn-gw", tech: "T1078", tactic: "Initial Access" },
  { sev: "High", title: "Security event log cleared on app server", host: "app-srv-09", tech: "T1070", tactic: "Defense Evasion" },
];

// The real rule set from backend/app/services/mitre.py, grouped by tactic in ATT&CK order.
const COVERAGE = [
  ["Initial Access", ["T1078", "T1566", "T1190"]],
  ["Execution", ["T1204", "T1059.001"]],
  ["Persistence", ["T1505.003", "T1053", "T1547"]],
  ["Privilege Escalation", ["T1068", "T1548"]],
  ["Defense Evasion", ["T1070", "T1562"]],
  ["Credential Access", ["T1110", "T1003"]],
  ["Discovery", ["T1046"]],
  ["Lateral Movement", ["T1021"]],
  ["Collection", []],
  ["Exfiltration", ["T1048", "T1567"]],
  ["Command and Control", ["T1071"]],
  ["Impact", ["T1486", "T1498"]],
];

const QUEUE = [
  ["Critical", "Encoded PowerShell from winword.exe", "priya", "Investigating"],
  ["Critical", "mimikatz touching lsass.exe", "alex", "Investigating"],
  ["High", "47 failed SSH logins for root", "priya", "New"],
  ["High", "Event log cleared on app-srv-09", "-", "New"],
  ["High", "SQL injection on customer portal", "sam", "Investigating"],
  ["Medium", "Impossible travel on vpn-gw", "alex", "New"],
  ["Medium", "Port scan across 40 hosts", "sam", "Resolved"],
  ["Low", "Off-hours VPN login, known device", "priya", "False positive"],
];

const BARS = [["Critical", 3, "var(--crit)"], ["High", 7, "var(--high)"], ["Medium", 5, "var(--med)"], ["Low", 2, "var(--low)"]];

const TIMELINE = [
  ["09:12", "Alert linked", "ALT-000014"],
  ["09:13", "Case opened", "priya"],
  ["09:20", "Note added", "Macro confirmed"],
  ["09:41", "Closed", "True positive"],
];

const AUDIT_ROWS = [
  ["09:12:04", "priya", "alert.assign"],
  ["09:13:41", "priya", "case.create"],
  ["09:41:52", "alex", "case.close"],
  ["09:42:10", "alex", "report.generate"],
];

const REPORT = ["Alert summary", "Investigator notes", "ATT&CK mapping (suggested)", "Timeline", "Findings and conclusion"];

const SUMMARY = "Encoded PowerShell was launched by winword.exe on ws-fin-07 right after a macro-enabled attachment was opened. This matches Phishing (T1566) leading to Execution (T1059.001). Suggested next step: isolate the host.";

const PROBLEMS = [
  ["Alert fatigue", "Queues fill faster than analysts can read them. Severity, status and ownership keep the important alerts on top."],
  ["Slow investigations", "Notes, findings and timelines get scattered across tools. A case keeps the whole story in one place."],
  ["No paper trail", "Who changed what, and when? An append-only audit log answers that without anyone editing history."],
];

const STEPS = [
  ["Alert arrives", "A simulated detection lands in the queue with severity, source, host and indicators."],
  ["Triage and map", "Rules suggest ATT&CK techniques and explain why. You confirm, adjust or dismiss."],
  ["Investigate", "Open a case, assign an analyst, add notes and follow the timeline as the story builds."],
  ["Report and close", "Record findings and a conclusion, close with an outcome and download the PDF report."],
];

const SAMPLES = [
  { label: "Password spray", title: "Multiple failed SSH logins", description: "47 failed login attempts for root in 5 minutes - possible password spray.", category: "Brute Force" },
  { label: "Phishing macro", title: "Suspicious email with attachment", description: "User opened invoice.docm. Macro enabled document launched powershell -EncodedCommand.", category: "Phishing" },
  { label: "Credential dumping", title: "EDR alert on domain controller", description: "mimikatz accessed lsass memory, followed by lateral movement over smb.", category: "Privilege Escalation" },
  { label: "Data exfiltration", title: "Unusual outbound transfer", description: "4 GB uploaded to dropbox outside business hours from an engineering workstation.", category: "Data Exfiltration" },
];

const SECURITY = ["bcrypt password hashing", "Signed JWTs with expiry and revocation", "Server-side RBAC and ownership checks", "Append-only audit log", "Strict input validation", "Explicit CORS allow-list and security headers", "Generic errors, no stack traces to clients", "Secrets only in environment variables"];

const FAQ = [
  ["Is this a real SIEM or threat-detection product?", "No. It is an educational SOC workflow platform built with simulated alerts. It does not ingest real logs or detect attacks by itself."],
  ["How much of it is AI?", "Today the ATT&CK suggestions come from transparent, readable rules - there is no hidden model, and every suggestion explains itself. An optional LLM-written case summary (always human-reviewed) is on the roadmap."],
  ["Can I trust the ATT&CK mapping?", "Treat it as a starting point. Every mapping is labelled a suggestion, never confirmed attacker behaviour, and an analyst must validate it."],
  ["Is my data safe?", "Passwords are bcrypt-hashed, sessions use signed JWTs that can be revoked, access is role-checked on the server and every important action is audited. Use simulated data only."],
];

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ pieces */
const Check = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
);

function LiveFeed() {
  const [items, setItems] = useState(() => FEED.slice(0, 4).map((f, i) => ({ ...f, id: i })));
  const next = useRef(4);
  useEffect(() => {
    if (reduceMotion()) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      const i = next.current++;
      setItems((cur) => [{ ...FEED[i % FEED.length], id: i }, ...cur].slice(0, 5));
    }, 2600);
    return () => clearInterval(t);
  }, []);
  const top = items[0];
  return (
    <div className="l-feed" aria-label="Simulated live alert feed">
      <div className="l-feed-head">
        <span className="l-live"><i />Live</span>
        <strong>Alert queue</strong>
        <small>Simulated data</small>
      </div>
      <ul>
        {items.map((a) => (
          <li key={a.id} className={`l-alert sev-${a.sev.toLowerCase()}`}>
            <span className="l-sev">{a.sev}</span>
            <div><b>{a.title}</b><code className="l-host">{a.host}</code></div>
          </li>
        ))}
      </ul>
      <div className="l-suggest" key={top.id}>
        <small>ATT&amp;CK suggestion for the latest alert</small>
        <div><code>{top.tech}</code><span>{top.tactic}</span><em>Suggested</em></div>
      </div>
    </div>
  );
}

function Typewriter({ text, speed = 24 }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (reduceMotion() || !el || !("IntersectionObserver" in window)) { setN(text.length); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [text]);
  useEffect(() => {
    if (!started) return;
    const t = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(t); return v; } return v + 1; }), speed);
    return () => clearInterval(t);
  }, [started, text, speed]);
  return <p ref={ref} className="l-type">{text.slice(0, n)}<i className={n < text.length ? "caret" : "caret off"} /></p>;
}

function Coverage() {
  const [sel, setSel] = useState(0);
  const [name, techs] = COVERAGE[sel];
  return (
    <>
      <div className="l-matrix" role="group" aria-label="ATT&CK tactics covered by the rule set">
        {COVERAGE.map(([tactic, list], i) => (
          <button
            key={tactic}
            className={`l-col ${i === sel ? "on" : ""}`}
            onMouseEnter={() => setSel(i)}
            onFocus={() => setSel(i)}
            onClick={() => setSel(i)}
            aria-pressed={i === sel}
            aria-label={`${tactic}: ${list.length} techniques`}
          >
            {[0, 1, 2].map((k) => <i key={k} className={k < list.length ? "hit" : ""} />)}
          </button>
        ))}
      </div>
      <p className="l-matrix-cap" aria-live="polite">
        <b>{name}</b>
        {techs.length ? techs.map((t) => <code key={t}>{t}</code>) : <span>No rules yet</span>}
      </p>
    </>
  );
}

function Bento() {
  return (
    <div className="l-bento">
      <article className="l-tile t-tri">
        <header><h3>Alert triage</h3><p>Search and filter by severity, status, category, assignee and date. Every change is kept in the alert history.</p></header>
        <table className="l-queue">
          <thead><tr><th>Severity</th><th>Alert</th><th>Owner</th><th>Status</th></tr></thead>
          <tbody>
            {QUEUE.map(([s, t, o, st]) => (
              <tr key={t} className={`sev-${s.toLowerCase()}`}>
                <td><span className="l-dot" />{s}</td><td>{t}</td><td><code>{o}</code></td><td>{st}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="l-sevbar" aria-label="Open alerts by severity (sample data)">
          {BARS.map(([k, v, c]) => <span key={k} style={{ flex: v, background: c }} title={`${k}: ${v}`} />)}
        </div>
        <div className="l-sevkey">{BARS.map(([k, v, c]) => <span key={k}><i style={{ background: c }} />{k} {v}</span>)}</div>
      </article>

      <article className="l-tile t-mat">
        <header><h3>21 ATT&amp;CK techniques across 11 tactics</h3><p>Readable rules suggest techniques and say why. Point at a column to see what it covers.</p></header>
        <Coverage />
      </article>

      <article className="l-tile t-aud">
        <header><h3>Append-only audit log</h3><p>No API route can edit or delete an entry.</p></header>
        <ul className="l-log">
          {AUDIT_ROWS.map((r) => <li key={r.join()}><code>{r[0]}</code><span>{r[1]}</span><code className="dim">{r[2]}</code></li>)}
        </ul>
      </article>

      <article className="l-tile t-pdf">
        <header><h3>One-click PDF report</h3><p>Built from live case data.</p></header>
        <div className="l-doc">
          {REPORT.map((x, k) => <div key={x}><i style={{ width: `${92 - k * 12}%` }} /><span>{x}</span></div>)}
        </div>
      </article>

      <article className="l-tile t-tim">
        <header><h3>Cases keep the whole story</h3><p>Link alerts, add notes and findings, then close with an outcome. Admins can reopen.</p></header>
        <ol className="l-tl">
          {TIMELINE.map(([time, what, who]) => <li key={what}><code>{time}</code><b>{what}</b><small>{who}</small></li>)}
        </ol>
      </article>

      <article className="l-tile t-ai">
        <header><h3>Case summary <span className="l-soon">On the roadmap</span></h3></header>
        <Typewriter text={SUMMARY} />
        <small className="l-tile-note">Always reviewed by an analyst before it is saved.</small>
      </article>

      <article className="l-tile t-rb">
        <header><h3>Role-based access</h3><p>Enforced on the server, not just hidden in the UI.</p></header>
        <dl className="l-roles">
          <div><dt>Analyst</dt><dd>Works own alerts and cases, sees own audit entries</dd></div>
          <div><dt>Admin</dt><dd>Manages users, reopens cases, sees the full audit log</dd></div>
        </dl>
      </article>
    </div>
  );
}

function Suggester() {
  const [form, setForm] = useState(SAMPLES[0]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(payload = form) {
    setBusy(true);
    setError("");
    try {
      const data = await api.post("/public/mitre-suggest", { title: payload.title, description: payload.description, category: payload.category }, { auth: false });
      setResult(data.suggestions);
    } catch (e) {
      setResult(null);
      setError(e.status === 0 ? "The live demo needs the backend running. Start it and try again." : e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { run(SAMPLES[0]); /* eslint-disable-next-line */ }, []);

  return (
    <div className="l-try">
      <div className="l-try-in">
        <div className="l-chips" role="group" aria-label="Sample alerts">
          {SAMPLES.map((s) => (
            <button key={s.label} className={`l-chip ${form.label === s.label ? "on" : ""}`} aria-pressed={form.label === s.label} onClick={() => { setForm(s); run(s); }}>{s.label}</button>
          ))}
        </div>
        <label>Alert title<input value={form.title} maxLength={200} onChange={(e) => setForm({ ...form, label: "", title: e.target.value })} /></label>
        <label>Description<textarea rows={4} value={form.description} maxLength={2000} onChange={(e) => setForm({ ...form, label: "", description: e.target.value })} /></label>
        <button className="l-btn l-btn-primary" disabled={busy || !(form.title.trim() || form.description.trim())} onClick={() => run()}>
          {busy ? "Suggesting..." : "Suggest ATT&CK techniques"}
        </button>
      </div>
      <div className="l-try-out" aria-live="polite">
        <div className="l-out-head"><strong>Suggestions</strong><small>Rule-based, live from the API</small></div>
        {error && <p className="l-err">{error}</p>}
        {result && result.length === 0 && <p className="l-muted">No techniques matched these words. Try adding details such as &quot;powershell&quot;, &quot;rdp&quot; or &quot;port scan&quot;.</p>}
        {result && result.map((m, i) => (
          <div className="l-tech" key={m.technique_id} style={{ animationDelay: `${i * 70}ms` }}>
            <div><code>{m.technique_id}</code><b>{m.technique_name}</b></div>
            <div className="l-tags"><span>{m.tactic}</span><span className="warn">Suggested, {m.confidence} confidence</span></div>
            <p>{m.reason}</p>
          </div>
        ))}
        <p className="l-note">Suggestions only. An analyst must validate them.</p>
      </div>
    </div>
  );
}

function Head({ title, children }) {
  return <div className="l-head"><h2>{title}</h2>{children && <p>{children}</p>}</div>;
}

/* ------------------------------------------------------------------ page */
export default function Landing() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [faq, setFaq] = useState(0);

  useEffect(() => { document.title = "AlertDesk | Security Alert Investigation"; }, []);

  const cta = user
    ? <Link className="l-btn l-btn-primary" to="/dashboard">Open dashboard</Link>
    : <Link className="l-btn l-btn-primary" to="/register">Create free account</Link>;

  return (
    <div className="landing">
      <div className="l-util">
        <span><i /> Educational project. All alerts are simulated.</span>
        <span className="l-util-r"><a href={GITHUB} target="_blank" rel="noreferrer">View on GitHub</a>{!user && <Link to="/login">Sign in</Link>}</span>
      </div>

      <header className="l-nav">
        <a className="l-logo" href="#top"><Logo size={34} /><b className="l-wordmark">AlertDesk</b></a>
        <nav id="l-menu" className={open ? "open" : ""} onClick={() => setOpen(false)}>
          <a href="#platform">Platform</a>
          <a href="#how">How it works</a>
          <a href="#try">Try it</a>
          <a href="#security">Security</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="l-nav-cta">
          {user ? <Link className="l-btn l-btn-primary" to="/dashboard">Open dashboard</Link> : (
            <>
              <Link className="l-btn l-btn-ghost" to="/login">Sign in</Link>
              <Link className="l-btn l-btn-primary" to="/register">Get started</Link>
            </>
          )}
        </div>
        <button className="l-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="l-menu" onClick={() => setOpen((o) => !o)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </header>

      <section className="l-hero" id="top">
        <div className="l-grid" aria-hidden="true" />
        <div className="l-hero-copy">
          <span className="l-eyebrow">AI speed. Analyst judgment.</span>
          <h1>Investigate security alerts <em>faster</em> with an AI-assisted SOC workspace</h1>
          <p>Triage alerts, build investigation cases, map activity to MITRE ATT&amp;CK with explainable suggestions and ship a professional PDF report, all in one place.</p>
          <div className="l-hero-cta">
            {cta}
            <a className="l-btn l-btn-ghost" href="#try">Try the ATT&amp;CK demo</a>
          </div>
        </div>
        <LiveFeed />
      </section>

      <section className="l-stats" aria-label="Project facts">
        <div><b>21</b><span>ATT&amp;CK techniques with explainable rules</span></div>
        <div><b>86</b><span>automated backend tests</span></div>
        <div><b>4</b><span>steps from alert to report</span></div>
        <div><b>100%</b><span>of key actions written to the audit log</span></div>
      </section>

      <section className="l-section l-problem">
        <Head title="Security teams drown in alerts. Answers get lost.">AlertDesk gives analysts one place to prioritise, investigate and document.</Head>
        <div className="l-problems">
          {PROBLEMS.map(([t, p]) => <div key={t}><h3>{t}</h3><p>{p}</p></div>)}
        </div>
      </section>

      <section className="l-section" id="platform">
        <Head title="One workspace for the whole investigation">From the first alert to the signed-off report, with the analyst in charge of every decision.</Head>
        <Bento />
      </section>

      <section className="l-section" id="how">
        <Head title="From alert to answer in four steps" />
        <ol className="l-steps">
          {STEPS.map(([t, p], i) => <li key={t}><span className="l-step-n">{i + 1}</span><h3>{t}</h3><p>{p}</p></li>)}
        </ol>
      </section>

      <section className="l-section" id="try">
        <Head title="Try the ATT&CK suggester">Paste an alert description and see the same suggestion engine the app uses respond live.</Head>
        <Suggester />
      </section>

      <section className="l-section l-security" id="security">
        <Head title="Built the way a SOC tool should be">Security controls are enforced on the server and covered by tests.</Head>
        <ul className="l-sec">
          {SECURITY.map((t) => <li key={t}><Check />{t}</li>)}
        </ul>
      </section>

      <section className="l-section" id="faq">
        <Head title="Honest answers" />
        <div className="l-faq">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={faq === i ? "on" : ""}>
              <button onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}>{q}<span aria-hidden="true" /></button>
              <div className="l-faq-a"><p>{a}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="l-final">
        <h2>Ready to run your first investigation?</h2>
        <p>Create a free analyst account and work through a sample alert in minutes.</p>
        <div className="l-hero-cta center">{cta}{!user && <Link className="l-btn l-btn-ghost" to="/login">Sign in</Link>}</div>
      </section>

      <footer className="l-foot">
        <div className="l-foot-brand">
          <span className="l-logo"><Logo size={30} /><b className="l-wordmark">AlertDesk</b></span>
          <p>AI-assisted security alert investigation. An educational project with simulated alerts. Not a production SIEM and not an autonomous threat-detection system.</p>
        </div>
        <div><h4>Product</h4><a href="#platform">Platform</a><a href="#how">How it works</a><a href="#try">ATT&amp;CK demo</a><a href="#security">Security</a></div>
        <div><h4>Project</h4><a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a><a href="#faq">FAQ</a><Link to="/login">Sign in</Link><Link to="/register">Register</Link></div>
        <div className="l-foot-legal"><span>&copy; 2026 AlertDesk. Educational project.</span><span>Built with FastAPI, React, MongoDB and MITRE ATT&amp;CK</span></div>
      </footer>
    </div>
  );
}
