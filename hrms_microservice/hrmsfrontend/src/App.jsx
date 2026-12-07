import { useState } from "react";

const sections = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "employees", label: "Employees", icon: "♙" },
  { id: "attendance", label: "Attendance", icon: "◷" },
  { id: "payroll", label: "Payroll", icon: "＄" },
];

const today = new Date();

function Field({ label, name, type = "text", required = true, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} type={type} required={required} {...props} />
    </label>
  );
}

function SelectField({ label, name, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} defaultValue={options[0][0]}>
        {options.map(([value, title]) => (
          <option value={value} key={value}>{title}</option>
        ))}
      </select>
    </label>
  );
}

function Panel({ title, description, children }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function App() {
  const [active, setActive] = useState("overview");
  const [feedback, setFeedback] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const currentSection = sections.find(({ id }) => id === active);

  async function submit(event, path, { method = "GET", body, query } = {}) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const params = query ? query(values) : null;
    const url = `${path}${params ? `?${new URLSearchParams(params)}` : ""}`;
    setBusy(true);
    setFeedback("");
    setOutput("");
    try {
      const response = await fetch(url, {
        method,
        ...(body ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body(values)),
        } : {}),
      });
      const text = await response.text();
      if (!response.ok) throw new Error(text || `Request failed (${response.status})`);
      let result = text;
      try {
        result = text ? JSON.stringify(JSON.parse(text), null, 2) : "Request completed.";
      } catch {
        result = text || "Request completed.";
      }
      setOutput(result);
      setFeedback("Request completed successfully.");
    } catch (error) {
      setFeedback(error.message || "Unable to complete the request.");
    } finally {
      setBusy(false);
    }
  }

  function showSection(id) {
    setActive(id);
    setOutput("");
    setFeedback("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => showSection("overview")}>
          <span className="brand-mark">o</span>
          <span>orbit<span className="brand-light">people</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {sections.map(({ id, label, icon }) => (
            <button
              className={`nav-item ${active === id ? "selected" : ""}`}
              key={id}
              onClick={() => showSection(id)}
              type="button"
            >
              <span className="nav-icon">{icon}</span>{label}
              {id === "overview" && active === id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">✦</span>
            <strong>People first.</strong>
            <span>Make every workday count.</span>
          </div>
          <div className="profile">
            <div className="avatar">HR</div>
            <div><strong>HR Manager</strong><span>People operations</span></div>
            <span className="profile-more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{currentSection.label}</strong></div>
          <div className="top-actions">
            <span className="service-indicator"><i /> API gateway</span>
            <button className="icon-button" aria-label="Notifications">♧<span className="notification-dot" /></button>
            <div className="avatar small">HR</div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">{today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
              <h1>{active === "overview" ? "Good morning, team" : currentSection.label}</h1>
              <p>{active === "overview" ? "Your people operations, all in one place." : `Manage ${currentSection.label.toLowerCase()} and keep everything running smoothly.`}</p>
            </div>
            {active === "employees" && <button className="primary-button" onClick={() => document.getElementById("add-employee").scrollIntoView({ behavior: "smooth" })}>＋ Add employee</button>}
          </div>

          {active === "overview" && (
            <>
              <section className="welcome-card">
                <div className="welcome-copy">
                  <span className="welcome-tag">YOUR HR COMMAND CENTER</span>
                  <h2>Great teams start<br />with people who feel seen.</h2>
                  <p>Keep employee records, attendance, and payroll moving in one simple workspace.</p>
                  <button className="welcome-button" onClick={() => showSection("employees")}>Explore employees <span>→</span></button>
                </div>
                <div className="welcome-art" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="art-card art-card-back"><span>✦</span><i /><i /><i /></div>
                  <div className="art-card art-card-front"><div className="art-person">A</div><div><b>People make it happen</b><small>Every day, together</small></div><span className="art-heart">♥</span></div>
                  <div className="art-sparkle">✳</div>
                </div>
              </section>
              <div className="section-title"><div><h2>Your workspace</h2><p>Jump into a task or pick up where you left off.</p></div><span className="live-tag"><i /> SERVICES READY</span></div>
              <div className="overview-grid">
                <button className="feature-card employees-feature" onClick={() => showSection("employees")}>
                  <span className="feature-icon purple">♙</span><span className="feature-arrow">↗</span>
                  <strong>People directory</strong><span>Add team members and look up employee profiles.</span><small>EMPLOYEE RECORDS <b>→</b></small>
                </button>
                <button className="feature-card attendance-feature" onClick={() => showSection("attendance")}>
                  <span className="feature-icon mint">◷</span><span className="feature-arrow">↗</span>
                  <strong>Attendance</strong><span>Mark daily attendance and check monthly summaries.</span><small>TIME &amp; PRESENCE <b>→</b></small>
                </button>
                <button className="feature-card payroll-feature" onClick={() => showSection("payroll")}>
                  <span className="feature-icon peach">＄</span><span className="feature-arrow">↗</span>
                  <strong>Payroll</strong><span>Manage salary structures and calculate monthly pay.</span><small>COMPENSATION <b>→</b></small>
                </button>
              </div>
              <div className="bottom-note"><span>✦</span> A calmer way to take care of your people.</div>
            </>
          )}

          {active === "employees" && (
            <>
              <div className="form-grid">
                <Panel title="Add an employee" description="Create an employee record in your directory.">
                  <form id="add-employee" className="form-body" onSubmit={(event) => submit(event, "/v1/user/api/addemp", {
                    method: "POST",
                    body: (v) => ({ empId: Number(v.empId), emp_name: v.emp_name, email: v.email, stack: v.stack, designation: v.designation, password: v.password }),
                  })}>
                    <Field label="Employee ID" name="empId" type="number" />
                    <Field label="Full name" name="emp_name" placeholder="e.g. Aanya Sharma" />
                    <Field label="Work email" name="email" type="email" placeholder="name@company.com" />
                    <Field label="Team / stack" name="stack" placeholder="e.g. Engineering" />
                    <Field label="Designation" name="designation" placeholder="e.g. Product designer" />
                    <Field label="Temporary password" name="password" type="password" />
                    <button className="primary-button full-button" disabled={busy}>{busy ? "Saving..." : "Add employee"} <span>→</span></button>
                  </form>
                </Panel>
                <Panel title="Find an employee" description="Search a profile by its employee ID.">
                  <form className="form-body" onSubmit={(event) => {
                    const form = event.currentTarget;
                    submit(event, `/v1/user/api/findbyid/${new FormData(form).get("empid")}`);
                  }}>
                    <Field label="Employee ID" name="empid" type="number" placeholder="Enter employee ID" />
                    <button className="secondary-button full-button" disabled={busy}>Look up profile <span>→</span></button>
                  </form>
                  <div className="result-area"><span className="result-label">PROFILE RESULT</span><pre>{output || "Your employee profile will appear here."}</pre></div>
                </Panel>
                <Panel title="Employee sign in" description="Verify employee access with their ID and password.">
                  <form className="form-body" onSubmit={(event) => {
                    const values = Object.fromEntries(new FormData(event.currentTarget));
                    submit(event, "/v1/user/api/login", { method: "POST", query: () => ({ empid: values.empid, password: values.password }) });
                  }}>
                    <Field label="Employee ID" name="empid" type="number" />
                    <Field label="Password" name="password" type="password" />
                    <button className="secondary-button full-button" disabled={busy}>Verify sign in <span>→</span></button>
                  </form>
                </Panel>
              </div>
            </>
          )}

          {active === "attendance" && (
            <div className="form-grid">
              <Panel title="Mark attendance" description="Record an employee's attendance for a selected day.">
                <form className="form-body" onSubmit={(event) => submit(event, "/v1/user/api/attendance/markattendance", {
                  method: "POST",
                  body: (v) => ({ employee: { empId: Number(v.empId) }, attendancedate: v.date, status: v.status, comment: v.comment }),
                })}>
                  <Field label="Employee ID" name="empId" type="number" />
                  <Field label="Attendance date" name="date" type="date" defaultValue={today.toISOString().slice(0, 10)} />
                  <SelectField label="Status" name="status" options={[["PRESENT", "Present"], ["LATE", "Late"], ["HALF_DAY", "Half day"], ["ABSENT", "Absent"], ["ON_LEAVE", "On leave"], ["HOLIDAY", "Holiday"], ["WEEKLY_OFF", "Weekly off"]]} />
                  <Field label="Note (optional)" name="comment" required={false} placeholder="Add a short note" />
                  <button className="primary-button full-button" disabled={busy}>{busy ? "Saving..." : "Save attendance"} <span>→</span></button>
                </form>
              </Panel>
              <Panel title="Monthly summary" description="See an employee's present day count for a month.">
                <form className="form-body" onSubmit={(event) => submit(event, `/v1/user/api/attendance/employee/${new FormData(event.currentTarget).get("empId")}/monthly`, {
                  query: (v) => ({ month: v.month, year: v.year }),
                })}>
                  <Field label="Employee ID" name="empId" type="number" />
                  <div className="split-fields"><Field label="Month" name="month" type="number" min="1" max="12" defaultValue={today.getMonth() + 1} /><Field label="Year" name="year" type="number" min="2000" defaultValue={today.getFullYear()} /></div>
                  <button className="secondary-button full-button" disabled={busy}>Get monthly summary <span>→</span></button>
                </form>
              </Panel>
            </div>
          )}

          {active === "payroll" && (
            <div className="form-grid payroll-grid">
              <Panel title="Salary structure" description="Set the monthly compensation components for an employee.">
                <form className="form-body" onSubmit={(event) => submit(event, "/api/payroll/structure", {
                  method: "POST",
                  body: (v) => ({ employeeId: Number(v.employeeId), basicSalary: Number(v.basicSalary), hra: Number(v.hra || 0), otherAllowance: Number(v.otherAllowance || 0), pf: Number(v.pf || 0), esi: Number(v.esi || 0) }),
                })}>
                  <Field label="Employee ID" name="employeeId" type="number" />
                  <Field label="Basic salary" name="basicSalary" type="number" min="0" step="0.01" placeholder="0.00" />
                  <div className="split-fields"><Field label="HRA" name="hra" type="number" min="0" step="0.01" defaultValue="0" /><Field label="Other allowance" name="otherAllowance" type="number" min="0" step="0.01" defaultValue="0" /></div>
                  <div className="split-fields"><Field label="PF" name="pf" type="number" min="0" step="0.01" defaultValue="0" /><Field label="ESI" name="esi" type="number" min="0" step="0.01" defaultValue="0" /></div>
                  <button className="primary-button full-button" disabled={busy}>{busy ? "Saving..." : "Save salary structure"} <span>→</span></button>
                </form>
              </Panel>
              <Panel title="Calculate payroll" description="Calculate pay based on this month's working and present days.">
                <form className="form-body" onSubmit={(event) => submit(event, "/api/payroll/calculate", {
                  method: "POST",
                  query: (v) => ({ employeeId: v.employeeId, month: v.month, year: v.year, totalWorkingDays: v.totalWorkingDays, presentDays: v.presentDays }),
                })}>
                  <Field label="Employee ID" name="employeeId" type="number" />
                  <div className="split-fields"><Field label="Month" name="month" type="number" min="1" max="12" defaultValue={today.getMonth() + 1} /><Field label="Year" name="year" type="number" min="2000" defaultValue={today.getFullYear()} /></div>
                  <div className="split-fields"><Field label="Working days" name="totalWorkingDays" type="number" min="1" /><Field label="Present days" name="presentDays" type="number" min="0" /></div>
                  <button className="secondary-button full-button" disabled={busy}>{busy ? "Calculating..." : "Calculate monthly pay"} <span>→</span></button>
                </form>
              </Panel>
              <Panel title="Payroll history" description="Review previously calculated payroll records.">
                <form className="form-body" onSubmit={(event) => submit(event, `/api/payroll/history/${new FormData(event.currentTarget).get("employeeId")}`)}>
                  <Field label="Employee ID" name="employeeId" type="number" />
                  <button className="secondary-button full-button" disabled={busy}>View payroll history <span>→</span></button>
                </form>
              </Panel>
            </div>
          )}

          {(feedback || output) && (
            <div className={`feedback ${feedback.includes("successfully") ? "success" : "error"}`} role="status">
              <span>{feedback.includes("successfully") ? "✓" : "!"}</span>
              <div><strong>{feedback}</strong>{output && <pre>{output}</pre>}</div>
              <button onClick={() => { setFeedback(""); setOutput(""); }} aria-label="Dismiss">×</button>
            </div>
          )}
          <footer className="footer"><span>ORBIT PEOPLE</span><span>Thoughtful tools for people teams <b>✦</b></span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
