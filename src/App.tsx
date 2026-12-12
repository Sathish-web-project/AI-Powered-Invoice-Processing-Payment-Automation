import { useMemo, useState } from "react";

type IconName =
  | "grid" | "invoice" | "upload" | "spark" | "shield" | "copy" | "cart"
  | "box" | "match" | "check" | "calendar" | "card" | "users" | "chart"
  | "history" | "bell" | "settings" | "help" | "search" | "plus" | "chevron"
  | "menu" | "arrow" | "clock" | "warning" | "dots" | "download" | "filter"
  | "bot" | "close" | "file" | "eye" | "refresh" | "send";

const paths: Record<IconName, React.ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  invoice: <><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></>,
  upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 15v5h16v-5"/></>,
  spark: <><path d="m12 3 1.4 4.1L17 8.5l-3.6 1.4L12 14l-1.4-4.1L7 8.5l3.6-1.4z"/><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7z"/></>,
  shield: <><path d="M12 2 4.5 5v6c0 5 3 8.7 7.5 11 4.5-2.3 7.5-6 7.5-11V5z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3"/></>,
  cart: <><path d="M3 4h2l2 12h10l3-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></>,
  box: <><path d="m4 7 8-4 8 4v10l-8 4-8-4z"/><path d="m4 7 8 4 8-4M12 11v10"/></>,
  match: <><path d="M4 7h10m0 0-3-3m3 3-3 3M20 17H10m0 0 3-3m-3 3 3 3"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></>,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></>,
  users: <><circle cx="9" cy="8" r="4"/><path d="M2 21c.5-4 3-6 7-6s6.5 2 7 6M16 4c3 .3 4 4 2 6m0 4c2.5.6 3.8 2.3 4 5"/></>,
  chart: <><path d="M4 20V10m6 10V4m6 16v-7m6 7H2"/></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v6l4 2"/></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19 13.5v-3l-2-.7a7 7 0 0 0-.6-1.4l.9-1.9-2.1-2.1-1.9.9a7 7 0 0 0-1.4-.6L11.2 2h-3l-.7 2.7a7 7 0 0 0-1.4.6l-1.9-.9-2.1 2.1.9 1.9a7 7 0 0 0-.6 1.4l-2 .7v3l2 .7a7 7 0 0 0 .6 1.4l-.9 1.9 2.1 2.1 1.9-.9a7 7 0 0 0 1.4.6l.7 2.7h3l.7-2.7a7 7 0 0 0 1.4-.6l1.9.9 2.1-2.1-.9-1.9a7 7 0 0 0 .6-1.4z" transform="translate(2)"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.4 2.4 0 1 1 3.4 2.2c-1.1.5-1.1 1-1.1 2M12 17h.01"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  arrow: <path d="m5 12 14 0m-5-5 5 5-5 5"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></>,
  warning: <><path d="M12 3 2.5 20h19z"/><path d="M12 9v4m0 3h.01"/></>,
  dots: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  download: <><path d="M12 3v12m0 0 5-5m-5 5-5-5"/><path d="M4 19h16"/></>,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z"/>,
  bot: <><rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M8 16h8"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  file: <><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12"/><circle cx="12" cy="12" r="2.5"/></>,
  refresh: <><path d="M20 7v5h-5"/><path d="M18.5 16a8 8 0 1 1 .7-7L20 12"/></>,
  send: <><path d="m3 3 19 9-19 9 4-9z"/><path d="M7 12h15"/></>,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Button({ children, variant = "primary", icon, onClick, className = "" }: { children?: React.ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger"; icon?: IconName; onClick?: () => void; className?: string }) {
  return <button className={`button button-${variant} ${className}`} onClick={onClick}>{icon && <Icon name={icon} size={16}/>} {children}</button>;
}

function Status({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "success" | "warning" | "danger" | "info" | "neutral" }) {
  return <span className={`status status-${tone}`}><i />{children}</span>;
}

function Heading({ level = 2, children, className = "" }: { level?: 1 | 2 | 3; children: React.ReactNode; className?: string }) {
  const Tag = `h${level}` as keyof React.JSX.IntrinsicElements;
  return <Tag className={className}>{children}</Tag>;
}

const nav = [
  { group: "OVERVIEW", items: [{ label: "Dashboard", icon: "grid" as IconName }] },
  { group: "ACCOUNTS PAYABLE", items: [
    { label: "Invoices", icon: "invoice" as IconName }, { label: "Upload Invoice", icon: "upload" as IconName },
    { label: "Inbox", icon: "send" as IconName, badge: "12" }, { label: "Vendors", icon: "users" as IconName },
    { label: "Purchase Orders", icon: "cart" as IconName },
  ]},
  { group: "OPERATIONS", items: [
    { label: "AI Processing", icon: "spark" as IconName, badge: "4" }, { label: "Approvals", icon: "check" as IconName, badge: "9" },
    { label: "Payments", icon: "card" as IconName }, { label: "Reconciliation", icon: "match" as IconName },
  ]},
  { group: "INTELLIGENCE", items: [
    { label: "AI Insights", icon: "chart" as IconName }, { label: "Automations", icon: "spark" as IconName },
    { label: "Notifications", icon: "bell" as IconName, badge: "6" },
  ]},
  { group: "ADMINISTRATION", items: [
    { label: "Users & Roles", icon: "users" as IconName }, { label: "Audit Logs", icon: "history" as IconName },
    { label: "Settings", icon: "settings" as IconName },
  ]},
];

const invoices = [
  { id: "INV-2026-1042", supplier: "ABC Technologies Pvt Ltd", date: "20 Aug 2026", due: "19 Sep 2026", amount: "₹1,53,400", process: "Validated", approval: "Approved", payment: "Scheduled" },
  { id: "INV-2026-1039", supplier: "Meridian Office Solutions", date: "19 Aug 2026", due: "18 Sep 2026", amount: "₹86,240", process: "Needs review", approval: "Pending", payment: "Not scheduled" },
  { id: "INV-2026-1034", supplier: "Vertex Cloud Services", date: "18 Aug 2026", due: "17 Sep 2026", amount: "₹1,42,800", process: "Validated", approval: "Approved", payment: "Paid" },
  { id: "INV-2026-1028", supplier: "Northstar Logistics", date: "17 Aug 2026", due: "31 Aug 2026", amount: "₹64,750", process: "Processing", approval: "Awaiting", payment: "Not scheduled" },
  { id: "INV-2026-1021", supplier: "Kinetic Technologies", date: "16 Aug 2026", due: "30 Aug 2026", amount: "₹3,18,400", process: "Validated", approval: "Approved", payment: "Paid" },
];

const toneFor = (value: string) => value.includes("Paid") || value.includes("Approved") || value.includes("Validated") || value.includes("Matched") || value.includes("Active") ? "success" : value.includes("review") || value.includes("Pending") || value.includes("Scheduled") || value.includes("Awaiting") || value.includes("Partial") ? "warning" : value.includes("Failed") || value.includes("Mismatch") || value.includes("Overdue") ? "danger" : "neutral";

function Sparkline({ color = "teal", down = false }: { color?: string; down?: boolean }) {
  return <svg className={`sparkline ${color}`} viewBox="0 0 100 32" preserveAspectRatio="none"><path d={down ? "M2 7 C18 5,20 17,35 13 S55 23,68 18 S85 25,98 24" : "M2 25 C18 27,20 12,35 17 S55 6,68 12 S85 3,98 5"} fill="none" stroke="currentColor" strokeWidth="2"/><path d={down ? "M2 7 C18 5,20 17,35 13 S55 23,68 18 S85 25,98 24 V32 H2Z" : "M2 25 C18 27,20 12,35 17 S55 6,68 12 S85 3,98 5 V32 H2Z"} fill="currentColor" opacity=".07"/></svg>;
}

function Dashboard({ navigate }: { navigate: (page: string) => void }) {
  const kpis = [
    ["Total Invoices", "1,284", "+12.5%", "invoice", "teal"], ["Pending Invoices", "84", "-8.2%", "clock", "blue"],
    ["Under Review", "26", "+3.1%", "eye", "amber"], ["Approved", "947", "+18.4%", "check", "green"],
    ["Paid Invoices", "812", "+14.2%", "card", "green"], ["Total Payable", "₹48.6L", "+6.8%", "chart", "blue"],
    ["Overdue", "₹3.24L", "-16.3%", "warning", "red"], ["Avg. Processing", "1.8 days", "-0.6d", "spark", "teal"],
  ] as const;
  return <div className="page">
    <div className="page-heading">
      <div><div className="eyebrow">THURSDAY, 20 AUGUST</div><Heading level={1}>Good morning, Finance Team</Heading><p>Here&apos;s what&apos;s happening with your accounts payable.</p></div>
      <div className="actions"><Button variant="secondary" icon="cart" onClick={() => navigate("Purchase Orders")}>Create PO</Button><Button icon="upload" onClick={() => navigate("Upload Invoice")}>Upload Invoice</Button></div>
    </div>
    <div className="notice-strip"><span className="notice-icon"><Icon name="spark" size={17}/></span><div><strong>InvoiceAI processed 46 invoices overnight</strong><span> 42 passed validation automatically, 4 need your review.</span></div><button onClick={() => navigate("AI Processing")}>Review exceptions <Icon name="arrow" size={15}/></button></div>
    <div className="kpi-grid">{kpis.map(([label, value, trend, icon, color], i) => <div className="kpi-card" key={label}>
      <div className={`kpi-icon ${color}`}><Icon name={icon as IconName}/></div><div className={`trend ${trend.startsWith("-") && i !== 6 && i !== 7 ? "positive" : i === 6 || i === 7 ? "positive" : ""}`}><Icon name={trend.startsWith("-") ? "arrow" : "arrow"} size={12}/>{trend}</div>
      <span>{label}</span><strong>{value}</strong><Sparkline color={color} down={i === 2 || i === 6}/><small>vs. previous month</small>
    </div>)}</div>
    <div className="dashboard-grid">
      <section className="panel wide">
        <div className="panel-head"><div><Heading level={2}>Monthly financial overview</Heading><p>Invoice value and payment movement</p></div><div className="legend"><span><i className="teal-dot"/>Invoiced</span><span><i className="blue-dot"/>Paid</span><button>Last 6 months <Icon name="chevron" size={13}/></button></div></div>
        <div className="line-chart">
          <div className="y-labels"><span>₹60L</span><span>₹45L</span><span>₹30L</span><span>₹15L</span><span>₹0</span></div>
          <svg viewBox="0 0 700 220" preserveAspectRatio="none"><g className="grid-lines"><path d="M0 10H700M0 60H700M0 110H700M0 160H700M0 210H700"/></g><path className="area" d="M0 170 C80 155 100 110 175 125 S285 85 350 95 S460 55 525 70 S630 30 700 38 V220H0Z"/><path className="line primary" d="M0 170 C80 155 100 110 175 125 S285 85 350 95 S460 55 525 70 S630 30 700 38"/><path className="line secondary" d="M0 195 C70 180 120 150 175 160 S280 120 350 135 S450 90 525 110 S625 70 700 82"/><g className="points"><circle cx="700" cy="38" r="5"/><circle cx="700" cy="82" r="5"/></g></svg>
          <div className="x-labels"><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span></div>
        </div>
      </section>
      <section className="panel">
        <div className="panel-head"><div><Heading level={2}>Payment status</Heading><p>₹48.6L total invoice value</p></div><Button variant="ghost" icon="dots"/></div>
        <div className="donut-wrap"><div className="donut"><div><strong>68%</strong><span>Paid</span></div></div><div className="donut-legend"><div><span><i className="dot paid"/>Paid</span><strong>₹33.1L</strong></div><div><span><i className="dot pending"/>Pending</span><strong>₹9.8L</strong></div><div><span><i className="dot review"/>Under review</span><strong>₹3.2L</strong></div><div><span><i className="dot overdue"/>Overdue</span><strong>₹2.5L</strong></div></div></div>
      </section>
      <section className="panel wide">
        <div className="panel-head"><div><Heading level={2}>Recent invoice activity</Heading><p>Latest documents across your workspace</p></div><button className="text-link" onClick={() => navigate("Invoices")}>View all invoices <Icon name="arrow" size={15}/></button></div>
        <InvoiceTable compact onOpen={() => navigate("Invoices")}/>
      </section>
      <section className="panel insights">
        <div className="panel-head"><div className="insight-title"><span><Icon name="spark"/></span><div><Heading level={2}>AI insights</Heading><p>Actions worth your attention</p></div></div></div>
        <div className="insight-list">
          <button onClick={() => navigate("Duplicate Detection")}><span className="alert-icon danger"><Icon name="copy"/></span><span><strong>2 possible duplicates found</strong><small>Apex invoice #1842 is 96% similar to an earlier submission.</small></span><Icon name="chevron" size={16}/></button>
          <button onClick={() => navigate("Payment Scheduling")}><span className="alert-icon warning"><Icon name="calendar"/></span><span><strong>₹4.8L due in the next 7 days</strong><small>8 approved invoices are awaiting payment scheduling.</small></span><Icon name="chevron" size={16}/></button>
          <button onClick={() => navigate("AI Processing")}><span className="alert-icon info"><Icon name="spark"/></span><span><strong>Processing time improved 24%</strong><small>Auto-validation handled 91% of invoices this month.</small></span><Icon name="chevron" size={16}/></button>
        </div>
      </section>
    </div>
  </div>;
}

function InvoiceTable({ compact = false, onOpen }: { compact?: boolean; onOpen?: () => void }) {
  return <div className="table-wrap"><table><thead><tr>{!compact && <th><input type="checkbox" aria-label="Select all"/></th>}<th>Invoice</th><th>Supplier</th><th>Invoice date</th>{!compact && <th>Due date</th>}<th>Amount</th><th>Status</th>{!compact && <th>Approval</th>}<th></th></tr></thead>
    <tbody>{invoices.map((row) => <tr key={row.id}>{!compact && <td><input type="checkbox" aria-label={`Select ${row.id}`}/></td>}<td><button className="invoice-id" onClick={onOpen}>{row.id}</button></td><td><div className="supplier-cell"><span>{row.supplier.split(" ").map(x => x[0]).slice(0,2).join("")}</span><div><strong>{row.supplier}</strong>{compact && <small>{row.date}</small>}</div></div></td><td>{row.date}</td>{!compact && <td>{row.due}</td>}<td className="amount">{row.amount}</td><td><Status tone={toneFor(row.process) as any}>{row.process}</Status></td>{!compact && <td><Status tone={toneFor(row.approval) as any}>{row.approval}</Status></td>}<td><button className="icon-button" aria-label="More actions"><Icon name="dots"/></button></td></tr>)}</tbody>
  </table></div>;
}

function InvoicesPage({ notify }: { notify: (message: string) => void }) {
  const [tab, setTab] = useState("All Invoices");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(false);
  const filtered = invoices.filter(x => `${x.id} ${x.supplier}`.toLowerCase().includes(query.toLowerCase()));
  if (detail) return <InvoiceDetail onBack={() => setDetail(false)} notify={notify}/>;
  return <div className="page">
    <div className="page-heading"><div><div className="eyebrow">WORKSPACE</div><Heading level={1}>Invoice Management</Heading><p>Track, validate, approve, and pay every supplier invoice.</p></div><div className="actions"><Button variant="secondary" icon="download" onClick={() => notify("Invoice report exported")}>Export</Button><Button icon="upload" onClick={() => notify("Upload center is ready")}>Upload Invoice</Button></div></div>
    <div className="summary-row"><MiniStat label="Total invoices" value="1,284" accent="blue"/><MiniStat label="Processing" value="34" accent="purple"/><MiniStat label="Needs attention" value="12" accent="amber"/><MiniStat label="Total value" value="₹48.6L" accent="teal"/></div>
    <section className="panel data-panel">
      <div className="tabs">{["All Invoices","Processing","Validated","Under Review","Approved","Scheduled","Paid","Rejected"].map(x => <button className={tab === x ? "active" : ""} onClick={() => setTab(x)} key={x}>{x}{x === "Under Review" && <b>12</b>}</button>)}</div>
      <div className="toolbar"><label className="search-box"><Icon name="search"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search invoice or supplier..."/></label><div><Button variant="secondary" icon="calendar">Mar 1 – Mar 31</Button><Button variant="secondary" icon="filter">Filters <span className="filter-count">2</span></Button></div></div>
      {filtered.length ? <div className="table-wrap"><table><thead><tr><th><input type="checkbox" aria-label="Select all"/></th><th>Invoice</th><th>Supplier</th><th>Invoice date</th><th>Due date</th><th>Amount</th><th>Processing</th><th>Approval</th><th>Payment</th><th></th></tr></thead><tbody>{filtered.map(row => <tr key={row.id}><td><input type="checkbox" aria-label={`Select ${row.id}`}/></td><td><button className="invoice-id" onClick={() => setDetail(true)}>{row.id}</button></td><td><div className="supplier-cell"><span>{row.supplier.split(" ").map(x=>x[0]).slice(0,2).join("")}</span><strong>{row.supplier}</strong></div></td><td>{row.date}</td><td>{row.due}</td><td className="amount">{row.amount}</td><td><Status tone={toneFor(row.process) as any}>{row.process}</Status></td><td><Status tone={toneFor(row.approval) as any}>{row.approval}</Status></td><td><Status tone={toneFor(row.payment) as any}>{row.payment}</Status></td><td><button className="icon-button"><Icon name="dots"/></button></td></tr>)}</tbody></table></div> : <EmptyState title="No invoices found" text="Try a different invoice number or supplier name."/>}
      <div className="pagination"><span>Showing 1–5 of 1,284 invoices</span><div><button disabled>‹</button><button className="active">1</button><button>2</button><button>3</button><button>…</button><button>257</button><button>›</button></div></div>
    </section>
  </div>;
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent: string }) { return <div className={`mini-stat ${accent}`}><span>{label}</span><strong>{value}</strong><Sparkline color={accent}/></div>; }

function InvoiceDetail({ onBack, notify }: { onBack: () => void; notify: (m: string) => void }) {
  return <div className="page detail-page">
    <div className="detail-bar"><button className="back" onClick={onBack}>‹</button><div><span className="breadcrumb">Invoices / INV-2025-1842</span><div><Heading level={1}>INV-2025-1842</Heading><Status tone="warning">Under review</Status></div></div><div className="actions"><Button variant="secondary" icon="download" onClick={() => notify("Invoice downloaded")}>Download</Button><Button variant="secondary" icon="refresh" onClick={() => notify("Invoice reprocessing started")}>Reprocess</Button><Button icon="check" onClick={() => notify("Invoice approved successfully")}>Approve invoice</Button></div></div>
    <div className="workspace">
      <section className="document-panel"><div className="doc-toolbar"><span>Original document · 1 of 1</span><div><button>−</button><span>85%</span><button>+</button><button><Icon name="download" size={16}/></button></div></div><div className="document-canvas"><div className="paper">
        <div className="paper-brand"><div className="fake-logo">A</div><div><strong>APEX INDUSTRIAL SYSTEMS</strong><small>Precision solutions. Reliable outcomes.</small></div><b>INVOICE</b></div>
        <div className="paper-meta"><div><small>BILL TO</small><strong>Nexora Technologies Pvt. Ltd.</strong><span>One Horizon Centre, Gurugram</span></div><div><small>INVOICE NUMBER</small><strong>INV-2025-1842</strong><small>DATE</small><strong>18 March 2025</strong></div></div>
        <table><thead><tr><th>DESCRIPTION</th><th>QTY</th><th>RATE</th><th>AMOUNT</th></tr></thead><tbody><tr><td>Industrial Sensor Module X4</td><td>25</td><td>₹7,500</td><td>₹1,87,500</td></tr><tr><td>Calibration & Setup</td><td>1</td><td>₹23,100</td><td>₹23,100</td></tr></tbody></table>
        <div className="paper-total"><span>Subtotal <b>₹2,10,600</b></span><span>GST (18%) <b>₹37,908</b></span><strong>TOTAL <b>₹2,48,508</b></strong></div>
      </div></div></section>
      <section className="extraction-panel"><div className="extraction-head"><div><Heading level={2}>Extracted information</Heading><span><Icon name="spark" size={14}/> AI confidence <strong>96.8%</strong></span></div><Button variant="secondary" icon="invoice">Edit fields</Button></div>
        <div className="detail-tabs"><button className="active">Invoice data</button><button>Validation <b>1</b></button><button>Matching</button><button>Activity</button></div>
        <div className="field-section"><Heading level={3}>Invoice details</Heading><div className="field-grid">{[["Invoice number","INV-2025-1842","99%"],["Invoice date","18 Mar 2025","98%"],["Due date","17 Apr 2025","97%"],["PO reference","PO-2025-0741","99%"]].map(x => <label key={x[0]}><span>{x[0]} <em>{x[2]}</em></span><input value={x[1]} readOnly/><i><Icon name="check" size={13}/></i></label>)}</div></div>
        <div className="field-section"><Heading level={3}>Supplier</Heading><div className="supplier-card"><span>AI</span><div><strong>Apex Industrial Systems</strong><small>GSTIN 06AAXCA8492R1ZK · Verified supplier</small></div><Icon name="check"/></div></div>
        <div className="field-section"><div className="section-title"><Heading level={3}>Line items</Heading><span>2 items</span></div><div className="line-items"><div><span>Industrial Sensor Module X4<small>Qty 25 × ₹7,500</small></span><strong>₹1,87,500</strong></div><div><span>Calibration & Setup<small>Qty 1 × ₹23,100</small></span><strong>₹23,100</strong></div></div></div>
        <div className="validation-card warning"><Icon name="warning"/><div><strong>Total differs by ₹8</strong><span>Extracted total is ₹2,48,508 while PO total is ₹2,48,500. Verify rounding before approval.</span></div><button>Review</button></div>
        <div className="totals"><span>Subtotal <b>₹2,10,600</b></span><span>GST (18%) <b>₹37,908</b></span><strong>Total amount <b>₹2,48,508</b></strong></div>
      </section>
    </div>
  </div>;
}

function UploadPage({ notify }: { notify: (m: string) => void }) {
  const [uploaded, setUploaded] = useState(false);
  return <div className="page narrow-page"><div className="page-heading"><div><div className="eyebrow">INTELLIGENT INTAKE</div><Heading level={1}>Upload invoices</Heading><p>Upload supplier documents and let InvoiceAI handle the rest.</p></div></div>
    <div className="upload-layout"><section className="panel upload-main"><div className="drop-zone" onClick={() => setUploaded(true)}><span><Icon name="upload" size={28}/></span><Heading level={2}>Drop invoices here to begin</Heading><p>or click to browse from your computer</p><Button variant="secondary">Browse files</Button><small>PDF, JPG, JPEG or PNG · Up to 20 MB each · Multiple files supported</small></div>
      {uploaded && <div className="upload-file"><span className="pdf-icon"><Icon name="file"/></span><div><strong>Apex_Invoice_March.pdf</strong><span>2.4 MB · Upload complete</span><div className="progress"><i/></div></div><Status tone="success">Uploaded</Status><button onClick={() => setUploaded(false)}><Icon name="close"/></button></div>}</section>
      <aside className="panel process-guide"><div className="ai-badge"><Icon name="spark"/><span>INTELLIGENT PROCESSING</span></div><Heading level={2}>From document to decision</Heading><p>Every invoice moves through eight secure automated checks.</p><ol>{["Document uploaded","OCR processing","AI information extraction","Data validation","Duplicate detection","PO matching","Goods received verification","Ready for approval"].map((x,i)=><li key={x} className={uploaded && i < 3 ? "done" : ""}><span>{uploaded && i < 3 ? <Icon name="check" size={13}/> : i+1}</span><div><strong>{x}</strong>{i === 2 && <small>Fields extracted with confidence scores</small>}</div></li>)}</ol></aside>
    </div><div className="security-note"><Icon name="shield"/><div><strong>Your financial data is protected</strong><span>Documents are encrypted in transit and at rest, with complete access auditing.</span></div><Button variant="ghost" onClick={() => notify("Security documentation opened")}>Learn about security</Button></div>
  </div>;
}

function AIProcessing() {
  const fields = [["Invoice number","INV-2025-1839","99%","Verified"],["Supplier GSTIN","06AAGCM2234F1ZQ","97%","Verified"],["Purchase order","PO-2025-0718","94%","Verified"],["Due date","31 Mar 2025","72%","Review"],["Tax amount","₹13,156","64%","Review"],["Bank IFSC","—","0%","Missing"]];
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">INVOICEAI INTELLIGENCE</div><Heading level={1}>AI Processing Center</Heading><p>Monitor extraction quality and resolve fields that need human judgment.</p></div><Button variant="secondary" icon="refresh">Reprocess queue</Button></div>
    <div className="summary-row five"><MiniStat label="Processed today" value="146" accent="blue"/><MiniStat label="Currently processing" value="12" accent="purple"/><MiniStat label="Successfully extracted" value="131" accent="teal"/><MiniStat label="Needs review" value="11" accent="amber"/><MiniStat label="Avg. processing" value="42 sec" accent="green"/></div>
    <div className="processing-banner"><div className="pulse"><Icon name="spark"/></div><div><strong>12 documents are being processed</strong><span>Estimated completion in 2 minutes</span></div><div className="progress"><i/></div><b>68%</b></div>
    <div className="two-col"><section className="panel"><div className="panel-head"><div><Heading level={2}>Extraction results</Heading><p>INV-2025-1839 · Meridian Office Solutions</p></div><Status tone="warning">2 fields need review</Status></div><div className="extraction-table">{fields.map(x=><div key={x[0]}><span>{x[0]}</span><strong>{x[1]}</strong><b className={Number(x[2].slice(0,-1)) > 90 ? "high" : Number(x[2].slice(0,-1)) > 50 ? "mid" : "low"}>{x[2]}</b><Status tone={x[3] === "Verified" ? "success" : x[3] === "Review" ? "warning" : "danger"}>{x[3]}</Status></div>)}</div></section>
    <section className="panel stage-panel"><div className="panel-head"><div><Heading level={2}>Processing pipeline</Heading><p>Live document journey</p></div></div>{["OCR extraction","AI information extraction","Data normalization","Confidence analysis","Human review"].map((x,i)=><div className={`stage ${i<4?"complete":"current"}`} key={x}><span>{i<4?<Icon name="check"/>:i+1}</span><div><strong>{x}</strong><small>{i<4?["Text recognized · 99.2% quality","14 fields and 3 line items found","Dates, currency and vendor normalized","2 uncertain fields flagged"][i]:"Waiting for finance officer"}</small></div>{i<4&&<b>{["8s","14s","4s","2s"][i]}</b>}</div>)}</section></div>
  </div>;
}

function ValidationPage({ notify }: { notify: (m: string) => void }) {
  const rules = [["Invoice number exists","INV-2025-1839","Passed"],["Supplier exists","Meridian Office Solutions","Passed"],["Invoice and due dates","Due date confidence is 72%","Warning"],["Quantity and unit price","All 4 line items valid","Passed"],["GST calculation","Expected ₹13,148; extracted ₹13,156","Failed"],["Total amount","Difference of ₹8.00 detected","Failed"],["Mandatory supplier information","Bank details not present","Warning"]];
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">CONTROL CENTER</div><Heading level={1}>Validation Center</Heading><p>Review automated controls before invoices enter approval.</p></div><Button icon="refresh" onClick={()=>notify("Validation rules rerun")}>Revalidate invoice</Button></div>
    <div className="validation-summary"><div className="score-ring"><strong>71</strong><span>Validation score</span></div><div><Status tone="danger">Validation failed</Status><Heading level={2}>2 issues must be resolved</Heading><p>INV-2025-1839 cannot proceed to approval until failed checks are corrected or manually overridden.</p></div><div className="validation-counts"><span><b className="green">3</b> Passed</span><span><b className="amber">2</b> Warnings</span><span><b className="red">2</b> Failed</span></div></div>
    <section className="panel rule-panel"><div className="panel-head"><div><Heading level={2}>Validation rules</Heading><p>7 controls evaluated against policy AP-2025-03</p></div><Button variant="secondary" icon="settings">Configure rules</Button></div>{rules.map(r=><div className="rule" key={r[0]}><span className={r[2].toLowerCase()}>{r[2]==="Passed"?<Icon name="check"/>:<Icon name="warning"/>}</span><div><strong>{r[0]}</strong><small>{r[1]}</small></div><Status tone={r[2]==="Passed"?"success":r[2]==="Warning"?"warning":"danger"}>{r[2]}</Status>{r[2]!=="Passed"&&<Button variant="ghost">Review correction</Button>}</div>)}</section>
  </div>;
}

function MatchingPage({ notify }: { notify: (m:string)=>void }) {
  const rows = [["Supplier","Apex Industrial","Apex Industrial","Apex Industrial","Matched"],["Sensor Module X4","25 units","25 units","25 units","Matched"],["Unit price","₹7,500","—","₹7,500","Matched"],["Calibration","1 service","1 service","1 service","Matched"],["Total amount","₹2,48,500","₹2,48,500","₹2,48,508","Mismatch"]];
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">RECONCILIATION</div><Heading level={1}>Three-Way Matching</Heading><p>Compare purchase orders, receipts, and invoices before approval.</p></div><div className="actions"><Button variant="secondary">Assign reviewer</Button><Button icon="check" onClick={()=>notify("Match approved with recorded exception")}>Approve exception</Button></div></div>
    <div className="match-overview"><div className="match-score"><div><strong>92%</strong></div><span><Status tone="warning">Partial match</Status><Heading level={2}>One financial variance found</Heading><p>Invoice INV-2025-1842 · PO-2025-0741 · GR-2025-0612</p></span></div><div className="doc-chain"><span><Icon name="cart"/><b>Purchase Order</b><small>PO-2025-0741</small></span><i/><span><Icon name="box"/><b>Goods Receipt</b><small>GR-2025-0612</small></span><i/><span><Icon name="invoice"/><b>Supplier Invoice</b><small>INV-2025-1842</small></span></div></div>
    <section className="panel match-table"><div className="match-header"><span>Field</span><span><Icon name="cart"/> Purchase Order</span><span><Icon name="box"/> Goods Received</span><span><Icon name="invoice"/> Supplier Invoice</span><span>Result</span></div>{rows.map(r=><div className={r[4]==="Mismatch"?"mismatch":""} key={r[0]}>{r.slice(0,4).map((x,i)=><span key={i}>{i===0?<strong>{x}</strong>:x}</span>)}<span><Status tone={r[4]==="Matched"?"success":"danger"}>{r[4]}</Status></span></div>)}</section>
    <div className="exception-card"><span><Icon name="warning"/></span><div><Heading level={3}>₹8.00 total amount variance</Heading><p>The invoice total exceeds the purchase order by ₹8.00, likely caused by tax rounding. Your policy permits manual approval for variances below ₹100 with justification.</p><button>Add justification and resolve <Icon name="arrow" size={15}/></button></div></div>
  </div>;
}

const pageMeta: Record<string, { eyebrow: string; title: string; subtitle: string; icon: IconName }> = {
  "Inbox": {eyebrow:"DOCUMENT INTAKE",title:"Invoice Inbox",subtitle:"Review invoices received from email, cloud storage, and API.",icon:"send"},
  "Duplicate Detection": {eyebrow:"RISK CONTROL",title:"Duplicate Detection",subtitle:"Review AI-identified invoice similarities before payment.",icon:"copy"},
  "Purchase Orders": {eyebrow:"PROCUREMENT",title:"Purchase Orders",subtitle:"Manage commitments and connect spend to supplier invoices.",icon:"cart"},
  "Goods Received": {eyebrow:"RECEIVING",title:"Goods Received",subtitle:"Verify delivered quantities against purchase orders.",icon:"box"},
  "Approvals": {eyebrow:"DECISION QUEUE",title:"Approval Workflow",subtitle:"Review, route, and approve invoices with complete context.",icon:"check"},
  "Payments": {eyebrow:"PAYMENT OPERATIONS",title:"Payments",subtitle:"Schedule, monitor, and trace every supplier payment.",icon:"card"},
  "Reconciliation": {eyebrow:"FINANCIAL CONTROL",title:"Reconciliation",subtitle:"Automatically match invoices, payments, and bank transactions.",icon:"match"},
  "Payment Scheduling": {eyebrow:"CASH OPERATIONS",title:"Payment Scheduling",subtitle:"Plan outgoing payments around due dates and cash position.",icon:"calendar"},
  "Payment History": {eyebrow:"TRANSACTIONS",title:"Payment History",subtitle:"Trace every scheduled, processing, successful, or failed payment.",icon:"card"},
  "Vendors": {eyebrow:"VENDOR NETWORK",title:"Vendors",subtitle:"Manage vendor records, compliance, risk, and financial performance.",icon:"users"},
  "Suppliers": {eyebrow:"VENDOR NETWORK",title:"Supplier Management",subtitle:"Manage supplier records, compliance, and financial performance.",icon:"users"},
  "AI Insights": {eyebrow:"FINANCIAL INTELLIGENCE",title:"AI Insights",subtitle:"Turn invoice data into actionable financial intelligence.",icon:"spark"},
  "Automations": {eyebrow:"WORKFLOW ENGINE",title:"Automations",subtitle:"Automate repetitive accounts payable workflows.",icon:"spark"},
  "Reports & Analytics": {eyebrow:"FINANCIAL INTELLIGENCE",title:"Reports & Analytics",subtitle:"Understand spend, efficiency, risk, and payment performance.",icon:"chart"},
  "Audit Logs": {eyebrow:"GOVERNANCE",title:"Audit Logs",subtitle:"Trace protected records of every critical system action.",icon:"history"},
  "Notifications": {eyebrow:"ACTIVITY CENTER",title:"Notifications",subtitle:"Stay informed about exceptions, approvals, and payments.",icon:"bell"},
  "Users & Roles": {eyebrow:"ACCESS CONTROL",title:"Users & Roles",subtitle:"Manage team access, roles, and enterprise permissions.",icon:"users"},
  "Settings": {eyebrow:"ORGANIZATION",title:"Settings & Access",subtitle:"Configure company policies, roles, security, and preferences.",icon:"settings"},
  "Help & Support": {eyebrow:"INVOICEAI SUPPORT",title:"Help & Support",subtitle:"Get answers, learn workflows, and contact the support team.",icon:"help"},
};

function GenericPage({ page, notify }: { page: string; notify: (m:string)=>void }) {
  const meta = pageMeta[page];
  const isReport = page === "Reports & Analytics";
  const records = page === "Suppliers" || page === "Vendors" ? [["VEN-001","ABC Technologies Pvt Ltd","124 invoices","₹42.5L","Active"],["VEN-018","Meridian Office Solutions","16 invoices","₹2.4L","Active"],["VEN-024","Northstar Logistics","42 invoices","₹4.1L","Review"]]
    : page === "Purchase Orders" ? [["PO-2025-0741","Apex Industrial Systems","18 Mar 2025","₹2,48,500","Open"],["PO-2025-0718","Meridian Office Solutions","14 Mar 2025","₹86,240","Partial"],["PO-2025-0694","Kinetic Technologies","9 Mar 2025","₹3,18,400","Received"]]
    : [["INV-2025-1842","Apex Industrial Systems","18 Mar 2025","₹2,48,500",page === "Duplicate Detection"?"Possible duplicate":page === "Approvals"?"Pending":"Scheduled"],["INV-2025-1839","Meridian Office Solutions","17 Mar 2025","₹86,240",page === "Payment History"?"Successful":"Review"],["INV-2025-1834","Vertex Cloud Services","16 Mar 2025","₹1,42,800",page === "Payment History"?"Failed":"Active"]];
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">{meta.eyebrow}</div><Heading level={1}>{meta.title}</Heading><p>{meta.subtitle}</p></div><div className="actions"><Button variant="secondary" icon="download" onClick={()=>notify("Export prepared successfully")}>Export</Button><Button icon="plus" onClick={()=>notify(`New ${page.toLowerCase()} workflow opened`)}>Create new</Button></div></div>
    {isReport ? <><div className="summary-row"><MiniStat label="Monthly spend" value="₹48.6L" accent="blue"/><MiniStat label="Total payables" value="₹15.5L" accent="teal"/><MiniStat label="Avg approval time" value="7.4 hrs" accent="purple"/><MiniStat label="Overdue exposure" value="₹2.5L" accent="amber"/></div><div className="two-col reports"><section className="panel"><div className="panel-head"><div><Heading level={2}>Monthly spending analysis</Heading><p>Spend by month and payment state</p></div><Button variant="secondary" icon="calendar">Last 6 months</Button></div><div className="bar-chart">{[54,72,61,83,76,94].map((h,i)=><div key={i}><span style={{height:`${h}%`}}><i style={{height:`${h*.68}%`}}/></span><small>{["Oct","Nov","Dec","Jan","Feb","Mar"][i]}</small></div>)}</div></section><section className="panel"><div className="panel-head"><div><Heading level={2}>Supplier spend</Heading><p>Top suppliers this quarter</p></div></div><div className="ranking">{[["Apex Industrial","₹12.8L","86%"],["Kinetic Technologies","₹9.4L","68%"],["Vertex Cloud","₹7.1L","52%"],["Northstar Logistics","₹5.6L","41%"]].map(x=><div key={x[0]}><span><strong>{x[0]}</strong><small>{x[1]}</small></span><i><b style={{width:x[2]}}/></i></div>)}</div></section></div></> :
    <><div className="summary-row"><MiniStat label={`Total ${page.toLowerCase()}`} value={page==="Suppliers"?"248":"1,284"} accent="blue"/><MiniStat label="Needs attention" value="12" accent="amber"/><MiniStat label="Completed this month" value="184" accent="teal"/><MiniStat label="On-time rate" value="96.2%" accent="green"/></div><section className="panel data-panel"><div className="toolbar"><label className="search-box"><Icon name="search"/><input placeholder={`Search ${page.toLowerCase()}...`}/></label><div><Button variant="secondary" icon="calendar">This month</Button><Button variant="secondary" icon="filter">Filters</Button></div></div><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Supplier / Entity</th><th>Date / Activity</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>{records.map(r=><tr key={r[0]}><td><button className="invoice-id">{r[0]}</button></td><td><div className="supplier-cell"><span>{r[1].split(" ").map(x=>x[0]).slice(0,2).join("")}</span><strong>{r[1]}</strong></div></td><td>{r[2]}</td><td className="amount">{r[3]}</td><td><Status tone={toneFor(r[4]) as any}>{r[4]}</Status></td><td><button className="icon-button"><Icon name="dots"/></button></td></tr>)}</tbody></table></div><div className="pagination"><span>Showing 1–3 of 248 records</span><div><button className="active">1</button><button>2</button><button>3</button><button>›</button></div></div></section></>}
  </div>;
}

function EmptyState({ title, text }: { title:string;text:string }) { return <div className="empty-state"><span><Icon name="search"/></span><Heading level={3}>{title}</Heading><p>{text}</p></div>; }

function Login({ onSignIn }: { onSignIn: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  return <div className="login-screen">
    <section className="login-visual">
      <div className="login-brand"><span className="brand-mark"><i/><i/><i/></span><strong>Invoice<span>AI</span></strong></div>
      <div className="login-copy"><div className="login-kicker"><Icon name="spark" size={14}/> AI-POWERED ACCOUNTS PAYABLE</div><Heading level={1}>Automate Accounts Payable <span>with AI</span></Heading><p>Process invoices, automate approvals, and streamline payments — all from one intelligent workspace.</p></div>
      <div className="ai-document">
        <div className="doc-float doc-main"><div className="doc-top"><span><Icon name="invoice"/></span><div><b>Invoice #1042</b><small>ABC Technologies</small></div><Status tone="success">98.7%</Status></div><div className="scan-lines"><i/><i/><i/><i/></div><div className="scan-beam"/><div className="doc-total"><span>Total extracted</span><strong>₹1,53,400</strong></div></div>
        <div className="doc-float doc-check"><span><Icon name="check"/></span><div><b>AI extraction complete</b><small>14 fields validated in 2.4 sec</small></div></div>
        <div className="doc-float doc-risk"><Icon name="shield"/><div><b>Low risk</b><small>No anomalies detected</small></div></div>
      </div>
      <div className="login-trust"><span><Icon name="shield" size={14}/> SOC 2 ready</span><span>256-bit encryption</span><span>99.99% uptime</span></div>
    </section>
    <section className="login-form-wrap"><div className="login-card"><div className="mobile-login-brand"><span className="brand-mark"><i/><i/><i/></span><strong>InvoiceAI</strong></div><div><Heading level={2}>Welcome back</Heading><p>Sign in to your InvoiceAI workspace</p></div>
      <label className="login-field"><span>Email address</span><div><input defaultValue="finance@acme.in" type="email"/><Icon name="invoice" size={16}/></div></label>
      <label className="login-field"><span>Password</span><div><input defaultValue="invoiceai2026" type={showPassword ? "text" : "password"}/><button onClick={()=>setShowPassword(!showPassword)} aria-label="Show password"><Icon name="eye" size={16}/></button></div></label>
      <div className="login-options"><label><input type="checkbox" defaultChecked/> Remember me</label><button>Forgot password?</button></div>
      <Button className="sign-in" onClick={onSignIn}>Sign In <Icon name="arrow" size={16}/></Button>
      <div className="secure-auth"><Icon name="shield" size={14}/><span><b>Secure enterprise authentication</b><small>Protected with encryption and device verification</small></span></div>
      <p className="login-help">Having trouble signing in? <button>Contact support</button></p>
    </div></section>
  </div>;
}

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [page, setPage] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assistant, setAssistant] = useState(false);
  const [toast, setToast] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const notify = (message:string) => { setToast(message); window.setTimeout(()=>setToast(""), 2800); };
  const title = useMemo(() => page, [page]);
  const navigate = (target:string) => { setPage(target); setMobileOpen(false); window.scrollTo({top:0,behavior:"smooth"}); };
  let content: React.ReactNode;
  if (page === "Dashboard") content = <Dashboard navigate={navigate}/>;
  else if (page === "Invoices") content = <InvoicesPage notify={notify}/>;
  else if (page === "Upload Invoice") content = <UploadPage notify={notify}/>;
  else if (page === "AI Processing") content = <AIProcessing/>;
  else if (page === "Validation Center") content = <ValidationPage notify={notify}/>;
  else if (page === "Three-Way Matching") content = <MatchingPage notify={notify}/>;
  else content = <GenericPage page={page} notify={notify}/>;

  if (!authenticated) return <Login onSignIn={()=>setAuthenticated(true)}/>;

  return <div className={`app ${collapsed ? "collapsed" : ""}`}>
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}><div className="brand"><span className="brand-mark"><i/><i/><i/></span><div><strong>InvoiceAI</strong><small>Accounts Payable OS</small></div><button className="collapse" onClick={()=>setCollapsed(!collapsed)}><Icon name="chevron" size={16}/></button></div>
      <nav>{nav.map(group=><div className="nav-group" key={group.group}><span>{group.group}</span>{group.items.map(item=><button title={item.label} className={page===item.label?"active":""} onClick={()=>navigate(item.label)} key={item.label}><Icon name={item.icon}/><b>{item.label}</b>{item.badge&&<em>{item.badge}</em>}</button>)}</div>)}</nav>
      <div className="sidebar-footer"><div className="usage"><span><Icon name="spark" size={15}/> AI processing</span><strong>8,420 / 10,000</strong><div><i/></div><small>84% of monthly capacity</small></div><button className="profile-mini" onClick={()=>setAuthenticated(false)} title="Sign out"><span>SA</span><div><strong>Sathish Anand</strong><small>Finance Manager</small></div><Icon name="dots"/></button></div>
    </aside>
    {mobileOpen&&<button className="scrim" onClick={()=>setMobileOpen(false)} aria-label="Close menu"/>}
    <div className="main"><header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Icon name="menu"/></button><div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={13}/><strong>{title}</strong></div></div><div className="top-actions"><label className="global-search"><Icon name="search"/><input value={globalSearch} onChange={e=>setGlobalSearch(e.target.value)} placeholder="Search invoices, vendors, POs..."/><kbd>⌘ K</kbd></label><Button className="quick-action" icon="plus" onClick={()=>navigate("Upload Invoice")}>Quick action</Button><button className="top-icon" onClick={()=>notify("Help center opened")}><Icon name="help"/></button><button className="top-icon has-dot" onClick={()=>navigate("Notifications")}><Icon name="bell"/></button><button className="avatar" onClick={()=>navigate("Settings")}>SA</button></div></header>
      <main key={page} className="page-transition">{content}</main>
    </div>
    <button className="assistant-fab" onClick={()=>setAssistant(true)}><Icon name="spark"/><span>Ask InvoiceAI</span></button>
    {assistant&&<aside className="assistant"><div className="assistant-head"><div><span><Icon name="spark"/></span><div><strong>InvoiceAI Assistant</strong><small><i/> Ready to help</small></div></div><button onClick={()=>setAssistant(false)}><Icon name="close"/></button></div><div className="assistant-body"><div className="ai-message"><span><Icon name="spark"/></span><div><strong>Good morning, Sathish</strong><p>I can help you understand invoice activity, investigate exceptions, or summarize payment obligations.</p></div></div><span className="suggest-label">SUGGESTED QUESTIONS</span>{["Show overdue invoices","Why did INV-2026-1839 fail validation?","Summarize this month's payments"].map(x=><button className="prompt" key={x} onClick={()=>notify(`InvoiceAI is analyzing: ${x}`)}>{x}<Icon name="arrow" size={14}/></button>)}</div><div className="assistant-input"><input placeholder="Ask InvoiceAI..."/><button onClick={()=>notify("Your question was sent")}><Icon name="send"/></button><small>AI responses may contain errors. Verify financial decisions.</small></div></aside>}
    {toast&&<div className="toast"><span><Icon name="check"/></span>{toast}</div>}
  </div>;
}

export default App;
