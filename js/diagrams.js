/* Animated, step-by-step diagrams. Each diagram = SVG elements (grouped by id) + steps that reveal/highlight them. */
(function () {
  const COLORS = { gray: "#5b6475", blue: "#1a73e8", red: "#d93025", green: "#188038", purple: "#8430ce", amber: "#e37400" };
  const DEFS = `<defs>${Object.entries(COLORS).map(([k, v]) =>
    `<marker id="ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${v}"/></marker>`).join("")}</defs>`;

  /* ---------- tiny SVG helpers ---------- */
  const box = (id, x, y, w, h, c, label, sub) =>
    `<g class="d-el" data-id="${id}"><rect class="box ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<text class="lbl ${c === "dark" ? "light" : ""}" x="${x + w / 2}" y="${y + h / 2 + (sub ? -3 : 5)}">${label}</text>` +
    (sub ? `<text class="sub" x="${x + w / 2}" y="${y + h / 2 + 14}">${sub}</text>` : "") + `</g>`;
  const zone = (id, x, y, w, h, c, label) =>
    `<g class="d-el" data-id="${id}"><rect class="zone ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>` +
    `<text class="zlbl ${c}" x="${x + 12}" y="${y + 20}">${label}</text></g>`;
  const ico = (id, x, y, em, label, sub) =>
    `<g class="d-el" data-id="${id}"><circle class="ico-c" cx="${x}" cy="${y}" r="28"/><text class="emoji" x="${x}" y="${y + 8}">${em}</text>` +
    `<text class="lbl" style="font-size:12.5px" x="${x}" y="${y + 46}">${label}</text>` +
    (sub ? `<text class="sub" x="${x}" y="${y + 60}">${sub}</text>` : "") + `</g>`;
  const txt = (id, x, y, s, cls = "title-txt", anchor = "start") =>
    `<g class="d-el" data-id="${id}"><text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text></g>`;
  function mid(pts) {
    let best = 0, m = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > best) { best = len; m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    }
    return m;
  }
  // edge(id, [[x,y],...], {c, label, lp:[x,y], dash, p:true (moving packet), dur, begin, noArrow, line:false})
  function edge(id, pts, o = {}) {
    const d = "M" + pts.map((p) => p.join(" ")).join(" L");
    const c = o.c || "gray";
    let s = `<g class="d-el" data-id="${id}">`;
    if (o.line !== false) s += `<path class="edge ${c} ${o.dash ? "dash" : ""}" d="${d}" ${o.noArrow ? "" : `marker-end="url(#ar-${c})"`}/>`;
    if (o.label) { const [lx, ly] = o.lp || mid(pts); s += `<text class="elbl" x="${lx}" y="${ly - 7}">${o.label}</text>`; }
    if (o.p) s += `<circle r="5.5" class="packet ${o.pc || c}"><animateMotion dur="${o.dur || 2.2}s" begin="-${o.begin || 0}s" repeatCount="indefinite" path="${d}"/></circle>`;
    return s + "</g>";
  }

  const D = {};

  /* 1. Regions & zones */
  D.global = {
    title: "Regions, zones and Google's global network",
    svg: [
      zone("r", 30, 50, 270, 170, "blue", "us-central1 (Iowa)"),
      zone("r", 315, 50, 270, 170, "blue", "europe-west1 (Belgium)"),
      zone("r", 600, 50, 270, 170, "blue", "asia-south1 (Mumbai)"),
      ...[45, 129, 213].map((x, i) => box("z", x, 95, 72, 60, "green", "zone " + "abc"[i], "data center")),
      ...[330, 414, 498].map((x, i) => box("z", x, 95, 72, 60, "green", "zone " + "bcd"[i], "data center")),
      ...[615, 699, 783].map((x, i) => box("z", x, 95, 72, 60, "green", "zone " + "abc"[i], "data center")),
      txt("z", 165, 195, "us-central1-a / -b / -c", "sub", "middle"),
      edge("net", [[165, 220], [165, 270], [735, 270], [735, 220]], { c: "blue", p: true, dur: 3, noArrow: true }),
      edge("net", [[450, 270], [450, 220]], { c: "blue", noArrow: true }),
      txt("net", 450, 292, "Google's private fiber backbone connects all regions", "sub", "middle"),
      ico("user", 90, 400, "🧑‍💻", "User in Chennai"),
      box("user", 200, 375, 170, 52, "amber", "Edge PoP", "nearest entry point"),
      edge("user", [[118, 400], [200, 400]], { c: "amber", p: true }),
      edge("user", [[285, 375], [285, 270]], { c: "amber", p: true, begin: 1 }),
      txt("scope", 450, 352, "Where does a resource live?", "title-txt"),
      box("scope", 450, 365, 130, 62, "green", "Zonal", "VM, disk"),
      box("scope", 595, 365, 140, 62, "amber", "Regional", "subnet, Cloud SQL"),
      box("scope", 750, 365, 125, 62, "purple", "Global", "VPC, image, LB"),
    ].join(""),
    steps: [
      { s: ["r"], t: "Regions", c: "A <b>region</b> is a geographic location, such as Iowa, Belgium or Mumbai. Google Cloud has 40+ regions. Pick one close to your users (low latency) and that meets your data-residency rules." },
      { s: ["z"], t: "Zones", c: "Each region has (usually) <b>3 zones</b>. A zone is an isolated deployment area, like a separate data center. Zone name = region + letter, for example <code>us-central1-a</code>. Spread your VMs across zones so one failure doesn't take you down." },
      { s: ["net"], t: "Private global network", c: "Regions are linked by Google's own fiber network, so traffic between regions does <b>not</b> go over the public internet." },
      { s: ["user"], t: "Edge points of presence", c: "Users enter Google's network at the nearest <b>edge PoP</b> (100+ worldwide). From there, the request travels fast on Google's backbone. This is why the global load balancer and Cloud CDN are quick." },
      { s: ["scope"], t: "Resource scope = blast radius", c: "Every resource is <b>zonal</b> (a VM dies if its zone fails), <b>regional</b> (survives a zone failure), or <b>global</b> (works across regions). The exam often asks: which design survives a zone or region outage?" },
    ],
  };

  /* 2. Resource hierarchy */
  D.hierarchy = {
    title: "Resource hierarchy: Organization → Folders → Projects → Resources",
    svg: [
      box("org", 350, 30, 200, 56, "dark", "🏢 Organization", ""),
      txt("org", 450, 104, "example.com", "sub", "middle"),
      edge("fold", [[450, 86], [450, 120], [220, 120], [220, 140]], { noArrow: true }),
      edge("fold", [[450, 120], [680, 120], [680, 140]], { noArrow: true }),
      box("fold", 120, 140, 200, 56, "amber", "📁 Folder: Finance"),
      box("fold", 580, 140, 200, 56, "amber", "📁 Folder: Engineering"),
      edge("proj", [[220, 196], [220, 225], [120, 225], [120, 250]], { noArrow: true }),
      edge("proj", [[220, 225], [300, 225], [300, 250]], { noArrow: true }),
      edge("proj", [[680, 196], [680, 225], [600, 225], [600, 250]], { noArrow: true }),
      edge("proj", [[680, 225], [780, 225], [780, 250]], { noArrow: true }),
      box("proj", 40, 250, 160, 56, "blue", "fin-prod", "project"),
      box("proj", 220, 250, 160, 56, "blue", "fin-dev", "project"),
      box("proj", 520, 250, 160, 56, "blue", "eng-prod", "project"),
      box("proj", 700, 250, 160, 56, "blue", "eng-dev", "project"),
      edge("res", [[600, 306], [600, 345], [510, 345], [510, 380]], { noArrow: true }),
      edge("res", [[600, 345], [600, 380]], { noArrow: true }),
      edge("res", [[600, 345], [690, 345], [690, 380]], { noArrow: true }),
      box("res", 470, 380, 80, 46, "gray", "VM"),
      box("res", 560, 380, 80, 46, "gray", "Bucket"),
      box("res", 650, 380, 80, 46, "gray", "SQL"),
      box("bill", 60, 390, 230, 56, "amber", "💳 Billing account", "pays for linked projects"),
      edge("bill", [[150, 390], [120, 306]], { c: "amber", dash: true, p: true, pc: "amber" }),
      edge("bill", [[290, 410], [520, 300]], { c: "amber", dash: true, p: true, pc: "amber" }),
      edge("inh", [[450, 86], [450, 120], [680, 120], [680, 225], [600, 225], [600, 345], [510, 345], [510, 380]], { c: "purple", line: false, p: true, dur: 3.5 }),
      edge("inh", [[450, 86], [450, 120], [680, 120], [680, 225], [780, 225], [780, 250]], { c: "purple", line: false, p: true, dur: 3, begin: 1 }),
      txt("inh", 760, 60, "IAM policy set on Org/Folder", "sub", "middle"),
      txt("inh", 760, 76, "flows DOWN to everything below ↓", "sub", "middle"),
    ].join(""),
    steps: [
      { s: ["org"], t: "Organization node", c: "The <b>Organization</b> is the root. It represents your company and is linked to a Google Workspace or Cloud Identity domain, for example example.com. Org admins can see and control everything." },
      { s: ["fold"], t: "Folders", c: "<b>Folders</b> group projects by department, team or environment. Folders can be nested inside other folders. They make it easy to apply one policy to many projects." },
      { s: ["proj"], t: "Projects", c: "A <b>project</b> is the basic container. Every resource belongs to exactly one project. A project has a <b>name</b> (changeable), a <b>project ID</b> (globally unique, permanent) and a <b>project number</b> (assigned by Google)." },
      { s: ["res"], t: "Resources", c: "VMs, buckets, databases and so on live inside a project. Delete the project and everything in it is deleted too (after a 30-day recovery window)." },
      { s: ["bill"], t: "Billing account", c: "A <b>billing account</b> pays for projects. One billing account can pay for many projects, but each project links to <b>one</b> billing account at a time. No billing account linked = paid services stop." },
      { s: ["inh"], t: "Policy inheritance", c: "IAM roles and organization policies set at a higher level are <b>inherited</b> by everything below. Grant a role on the Engineering folder and it applies to eng-prod, eng-dev and all their resources. A lower level cannot remove a role that was granted higher up." },
    ],
  };

  /* 3. Ways to talk to GCP */
  D.gcloud = {
    title: "Four ways to work with Google Cloud — all through the same APIs",
    svg: [
      ico("you", 70, 230, "🧑‍💻", "You"),
      box("console", 190, 50, 240, 62, "blue", "🖥 Cloud Console", "web UI: console.cloud.google.com"),
      box("shell", 190, 140, 240, 62, "green", ">_ Cloud Shell", "browser terminal, tools preinstalled"),
      box("cli", 190, 230, 240, 62, "amber", "gcloud CLI (SDK)", "installed on your laptop"),
      box("lib", 190, 320, 240, 62, "purple", "Client libraries / REST", "your app's code"),
      edge("console", [[98, 222], [190, 81]], { p: true }),
      edge("shell", [[98, 226], [190, 171]], { p: true }),
      edge("cli", [[98, 230], [190, 261]], { p: true }),
      edge("lib", [[98, 236], [190, 351]], { p: true }),
      box("api", 520, 150, 160, 130, "dark", "Google Cloud APIs", ""),
      txt("api", 600, 240, "compute.googleapis.com", "sub", "middle"),
      txt("api", 600, 256, "storage.googleapis.com …", "sub", "middle"),
      edge("api", [[430, 81], [520, 180]], { c: "blue", p: true }),
      edge("api", [[430, 171], [520, 200]], { c: "green", p: true }),
      edge("api", [[430, 261], [520, 230]], { c: "amber", p: true }),
      edge("api", [[430, 351], [520, 260]], { c: "purple", p: true }),
      ico("api", 800, 100, "🖥", "VM"),
      ico("api", 800, 220, "🪣", "Bucket"),
      ico("api", 800, 340, "🗄", "Database"),
      edge("api", [[680, 190], [772, 110]]), edge("api", [[680, 215], [772, 220]]), edge("api", [[680, 240], [772, 330]]),
      box("cfg", 190, 410, 400, 52, "amber", "gcloud config: account · project · region · zone", "named configurations let you switch fast"),
    ].join(""),
    steps: [
      { s: ["you", "console"], t: "Cloud Console", c: "The point-and-click website. Great for exploring, seeing dashboards and learning. Everything you click here becomes an API call behind the scenes." },
      { s: ["shell"], t: "Cloud Shell", c: "A free, temporary Linux VM in your browser with <code>gcloud</code>, <code>kubectl</code>, <code>terraform</code> and <code>git</code> preinstalled, plus <b>5 GB of persistent $HOME</b>. You are already logged in. Best place to do the labs." },
      { s: ["cli"], t: "gcloud CLI", c: "Install the Google Cloud SDK on your laptop and run <code>gcloud init</code>. Other CLIs: <code>gcloud storage</code> (the newer gsutil), <code>bq</code> for BigQuery, and <code>kubectl</code> for Kubernetes." },
      { s: ["lib"], t: "Client libraries & REST", c: "Your applications call Google Cloud using client libraries (Python, Java, Go, Node…) or plain REST/gRPC calls." },
      { s: ["api"], t: "Everything is an API", c: "All four paths call the <b>same Google Cloud APIs</b>. An API must be <b>enabled</b> in a project before you can use it: <code>gcloud services enable compute.googleapis.com</code>." },
      { s: ["cfg"], t: "gcloud configurations", c: "gcloud remembers defaults (account, project, region, zone) in a <b>configuration</b>. Create one per environment (<code>dev</code>, <code>prod</code>) and switch with <code>gcloud config configurations activate prod</code>." },
    ],
  };

  /* 4. IAM */
  D.iam = {
    title: "IAM = WHO can do WHAT on WHICH resource",
    svg: [
      zone("who", 20, 40, 190, 320, "blue", "WHO (principal)"),
      ico("who", 115, 110, "👤", "User", "alice@example.com"),
      ico("who", 115, 205, "👥", "Group", "devs@example.com"),
      ico("who", 115, 295, "🤖", "Service account", ""),
      zone("what", 250, 40, 290, 320, "purple", "WHAT (role = bundle of permissions)"),
      box("what", 270, 75, 250, 56, "purple", "roles/storage.objectViewer", "a predefined role"),
      box("what", 285, 150, 220, 36, "gray", "storage.objects.get"),
      box("what", 285, 194, 220, 36, "gray", "storage.objects.list"),
      edge("what", [[395, 131], [395, 150]], { noArrow: true }),
      box("types", 262, 290, 82, 52, "red", "Basic", "too broad"),
      box("types", 354, 290, 88, 52, "blue", "Predefined", "by Google"),
      box("types", 452, 290, 80, 52, "amber", "Custom", "you build"),
      txt("types", 395, 278, "3 kinds of roles", "sub", "middle"),
      zone("where", 580, 40, 300, 320, "green", "WHICH resource"),
      box("where", 600, 80, 260, 50, "gray", "Organization / Folder"),
      box("where", 600, 150, 260, 50, "gray", "Project: eng-prod"),
      box("where", 600, 220, 260, 56, "green", "🪣 Bucket: team-photos", "the resource"),
      edge("where", [[730, 130], [730, 150]], { c: "gray" }), edge("where", [[730, 200], [730, 220]], { c: "gray" }),
      txt("where", 730, 310, "Grant at any level;", "sub", "middle"),
      txt("where", 730, 326, "lower levels inherit it", "sub", "middle"),
      box("bind", 200, 400, 500, 62, "blue", "Allow policy binding:  devs@  +  objectViewer  on  team-photos", "attached to the resource — this is how access is granted"),
      edge("bind", [[115, 360], [115, 431], [200, 431]], { c: "blue", p: true }),
      edge("bind", [[395, 360], [395, 400]], { c: "purple", p: true }),
      edge("bind", [[730, 360], [730, 431], [700, 431]], { c: "green", p: true }),
    ].join(""),
    steps: [
      { s: ["who"], t: "WHO — principals", c: "A <b>principal</b> is an identity: a Google account (user), a Google group, a <b>service account</b> (for apps), or a whole Workspace/Cloud Identity domain. Best practice: grant roles to <b>groups</b>, not to individual users." },
      { s: ["what"], t: "WHAT — roles and permissions", c: "A <b>permission</b> looks like <code>service.resource.verb</code>. You never grant permissions directly. You grant a <b>role</b>, which is a bundle of permissions." },
      { s: ["types"], t: "Three types of roles", c: "<b>Basic</b> (Owner, Editor, Viewer) are very broad, so avoid them in production. <b>Predefined</b> roles are fine-grained and maintained by Google, for example <code>roles/compute.instanceAdmin.v1</code>. <b>Custom</b> roles are ones you build when no predefined role fits." },
      { s: ["where"], t: "WHICH — resource", c: "You grant a role <i>on</i> a resource: an org, folder, project, or (for some services) a single resource such as a bucket. Child resources inherit it." },
      { s: ["bind"], t: "The allow policy", c: "A <b>binding</b> = principal + role. A resource's <b>allow policy</b> is the list of its bindings. Your effective access = everything granted on the resource <b>plus</b> everything inherited from its parents. Always follow <b>least privilege</b>." },
    ],
  };

  /* 5. Service accounts */
  D.sa = {
    title: "Service accounts: identities for your apps (no passwords!)",
    svg: [
      box("vm", 50, 180, 200, 80, "blue", "🖥 Compute Engine VM", "your app runs here"),
      box("vm", 70, 275, 160, 46, "purple", "🤖 SA: app-sa", "attached identity"),
      box("meta", 330, 60, 210, 62, "gray", "Metadata server", "169.254.169.254"),
      edge("meta", [[150, 180], [150, 82], [330, 82]], { c: "gray", p: true, label: "1. give me a token", lp: [240, 82] }),
      edge("meta", [[330, 105], [200, 105], [200, 180]], { c: "green", p: true, pc: "green", begin: 1, label: "2. short-lived token", lp: [265, 130] }),
      box("call", 640, 180, 210, 80, "green", "🪣 Cloud Storage", "bucket: invoices"),
      edge("call", [[250, 220], [640, 220]], { c: "blue", p: true, label: "3. API call + token" }),
      box("iam", 620, 330, 250, 62, "purple", "IAM check ✓", "app-sa has objectViewer?"),
      edge("iam", [[745, 260], [745, 330]], { c: "purple", p: true }),
      box("key", 300, 380, 260, 62, "red", "❌ Downloaded JSON key", "long-lived secret that can leak"),
      txt("key", 430, 465, "Avoid. Use attached SAs, Workload Identity or impersonation instead", "sub", "middle"),
    ].join(""),
    steps: [
      { s: ["vm"], t: "A service account is an app's identity", c: "A <b>service account (SA)</b> is a special identity for a workload, not a person. Email looks like <code>app-sa@PROJECT_ID.iam.gserviceaccount.com</code>. You attach it to a VM, Cloud Run service, GKE workload or function." },
      { s: ["meta"], t: "Getting credentials automatically", c: "Code on the VM asks the local <b>metadata server</b> for credentials and gets a <b>short-lived token</b>. Google client libraries do this automatically (Application Default Credentials). No key files needed." },
      { s: ["call"], t: "Calling a Google API", c: "The app calls Cloud Storage and sends the token. Google now knows the caller is <code>app-sa</code>." },
      { s: ["iam"], t: "IAM decides", c: "IAM checks if <code>app-sa</code> has a role that allows <code>storage.objects.get</code> on that bucket. Give each app its own SA with only the roles it needs (least privilege). Avoid the default Compute SA, which often has the broad Editor role." },
      { s: ["key"], t: "Avoid service account keys", c: "A downloaded JSON key works until someone deletes it. If it leaks, an attacker can act as your SA. Prefer attached SAs, <b>Workload Identity Federation</b> (for AWS/Azure/GitHub) and <b>impersonation</b> (<code>--impersonate-service-account</code>), where a user with <i>Service Account Token Creator</i> borrows the SA's identity." },
    ],
  };

  /* 6. VPC networking */
  D.vpc = {
    title: "VPC: your private network inside Google Cloud",
    svg: [
      zone("vpc", 20, 40, 620, 330, "blue", "VPC network: my-vpc  (GLOBAL)"),
      zone("sub", 40, 75, 280, 200, "gray", "Region: us-central1"),
      zone("sub", 340, 75, 280, 200, "gray", "Region: europe-west1"),
      zone("sub", 55, 105, 250, 155, "teal", "subnet-a 10.0.1.0/24"),
      zone("sub", 355, 105, 250, 155, "teal", "subnet-b 10.0.2.0/24"),
      box("vms", 70, 170, 105, 54, "blue", "vm-1", "10.0.1.2"),
      box("vms", 188, 170, 105, 54, "blue", "vm-2", "10.0.1.3"),
      box("vms", 370, 170, 105, 54, "blue", "web-vm", "10.0.2.2"),
      box("vms", 488, 170, 105, 54, "green", "db-vm", "no external IP"),
      edge("vms", [[293, 197], [370, 197]], { c: "blue", p: true, label: "internal IPs", lp: [331, 245] }),
      ico("fw", 765, 72, "🌐", ""),
      txt("fw", 728, 76, "Internet", "sub", "end"),
      box("fw", 660, 130, 210, 56, "red", "🛡 Firewall rules", "allow tcp:80 to tag web"),
      edge("fw", [[765, 100], [765, 130]], { c: "red", p: true }),
      edge("fw", [[660, 150], [423, 150], [423, 170]], { c: "red", p: true, begin: 0.7 }),
      box("nat", 660, 215, 210, 56, "amber", "Cloud NAT", "outbound-only internet"),
      edge("nat", [[593, 210], [630, 210], [630, 243], [660, 243]], { c: "amber", p: true }),
      edge("nat", [[870, 243], [888, 243], [888, 72], [793, 72]], { c: "amber", p: true, begin: 1 }),
      box("hyb", 660, 300, 210, 56, "purple", "Cloud VPN / Interconnect", "encrypted or private link"),
      box("hyb", 660, 400, 210, 56, "gray", "🏢 On-premises", "192.168.0.0/16"),
      edge("hyb", [[640, 328], [660, 328]], { c: "purple", noArrow: true }),
      edge("hyb", [[765, 356], [765, 400]], { c: "purple", p: true }),
      box("pga", 40, 395, 280, 60, "teal", "Private Google Access", "private VMs reach Google APIs"),
      box("share", 340, 395, 290, 60, "purple", "Shared VPC / VPC Peering", "networks across projects"),
    ].join(""),
    steps: [
      { s: ["vpc"], t: "A VPC is global", c: "A <b>VPC network</b> is your private, isolated network. In Google Cloud a VPC is <b>global</b>: one VPC can span every region. Each new project gets a <code>default</code> VPC (auto mode). For production, create a <b>custom-mode</b> VPC." },
      { s: ["sub"], t: "Subnets are regional", c: "A <b>subnet</b> belongs to one region and has an IP range (CIDR), for example <code>10.0.1.0/24</code> = 256 addresses (Google reserves 4). You can <b>expand</b> a subnet's range later, but you can't shrink it." },
      { s: ["vms"], t: "VMs talk privately", c: "VMs in the same VPC reach each other by <b>internal IP</b>, even across regions, with no VPN needed. External IPs are optional. A VM without one is safer." },
      { s: ["fw"], t: "Firewall rules", c: "Firewall rules are <b>stateful</b> (return traffic is allowed automatically). They are defined on the VPC and targeted by <b>network tag</b> or <b>service account</b>. Implied rules: <b>deny all ingress</b>, <b>allow all egress</b>. Lower priority number = higher precedence." },
      { s: ["nat"], t: "Cloud NAT", c: "A VM with no external IP can't reach the internet (for example, to download updates) unless you add <b>Cloud NAT</b>. NAT allows <b>outbound</b> connections only. Nobody on the internet can start a connection to the VM." },
      { s: ["hyb"], t: "Hybrid connectivity", c: "<b>Cloud VPN</b> = encrypted IPsec tunnel over the internet (HA VPN gives a 99.99% SLA). <b>Dedicated/Partner Interconnect</b> = private physical link with high bandwidth and no internet. <b>Cloud Router</b> exchanges routes dynamically using BGP." },
      { s: ["pga", "share"], t: "More connectivity options", c: "<b>Private Google Access</b> (turned on per subnet) lets VMs without external IPs reach Google APIs such as Cloud Storage. <b>Shared VPC</b> = a host project shares its network with service projects (central network team). <b>VPC Peering</b> = connect two VPCs privately (not transitive)." },
    ],
  };

  /* 7. Compute Engine */
  D.gce = {
    title: "Compute Engine: images, VMs, disks, snapshots, machine types",
    svg: [
      box("img", 30, 80, 170, 62, "gray", "💿 Image", "debian-12 / custom"),
      zone("vm", 280, 45, 260, 210, "blue", "VM: web-1  (us-central1-a)"),
      box("vm", 300, 85, 220, 50, "blue", "e2-medium", "2 vCPU · 4 GB RAM"),
      box("vm", 300, 150, 105, 56, "gray", "Boot disk", "from image"),
      box("vm", 415, 150, 105, 56, "gray", "Data disk", "Persistent Disk"),
      txt("vm", 410, 236, "internal + optional external IP", "sub", "middle"),
      edge("img", [[200, 111], [300, 175]], { c: "gray", p: true, label: "creates", lp: [240, 128] }),
      box("snap", 620, 70, 220, 62, "amber", "📸 Snapshot", "incremental, global"),
      edge("snap", [[520, 178], [575, 178], [575, 101], [620, 101]], { c: "amber", p: true }),
      box("snap", 620, 180, 220, 62, "blue", "🖥 Restored VM", "another zone or region"),
      edge("snap", [[730, 132], [730, 180]], { c: "amber", p: true, begin: 1 }),
      zone("fam", 25, 285, 850, 95, "purple", "Machine families — pick by workload"),
      box("fam", 40, 315, 155, 54, "green", "E2", "cheapest, general"),
      box("fam", 205, 315, 155, 54, "blue", "N4 / C3 / C4", "general purpose"),
      box("fam", 370, 315, 155, 54, "amber", "C2 / H3 / H4D", "compute-optimized"),
      box("fam", 535, 315, 155, 54, "purple", "M3", "huge memory (SAP)"),
      box("fam", 700, 315, 160, 54, "red", "A3 / G2", "GPUs for AI/ML"),
      box("price", 30, 400, 270, 62, "green", "Spot VMs", "up to 91% off, can be stopped any time"),
      box("price", 315, 400, 270, 62, "blue", "Committed use discounts", "1 or 3-year commitment"),
      box("price", 600, 400, 270, 62, "amber", "Sustained use discounts", "automatic for long-running VMs"),
    ].join(""),
    steps: [
      { s: ["img"], t: "Start from an image", c: "An <b>image</b> contains an operating system (Debian, Ubuntu, Windows, RHEL…). Use a <b>public image</b> from Google or a <b>custom image</b> you made, for example with your software already installed." },
      { s: ["vm"], t: "The VM", c: "A VM is <b>zonal</b>. You choose a <b>machine type</b> (vCPUs + memory), a <b>boot disk</b> made from the image, and optional extra <b>persistent disks</b>. Disks are network storage, so they survive a VM restart. You can resize them larger (never smaller) without downtime." },
      { s: ["snap"], t: "Snapshots: backup & move", c: "A <b>snapshot</b> backs up a disk (incremental, stored globally). Create a new disk or VM from it in any zone or region. This is how you <b>move a VM to another zone/region</b>. Use <b>snapshot schedules</b> to automate backups." },
      { s: ["fam"], t: "Machine families", c: "E2 = cheapest general purpose. N2/N4 and C3/C4 = general purpose (C series is the faster one). C2/H3/H4D = compute-optimized (HPC, heavy calculations). Z3 = storage-optimized. M = memory-optimized (SAP HANA, big in-memory DBs). A/G = GPU accelerators. Or create a <b>custom machine type</b> with the exact vCPU and RAM you need." },
      { s: ["price"], t: "Saving money", c: "<b>Spot VMs</b>: very cheap, but Google can stop them anytime, so use them for batch or fault-tolerant jobs. <b>Committed use discounts</b>: commit to 1 or 3 years. <b>Sustained use discounts</b>: applied automatically to some families (N1, N2) when they run most of the month." },
    ],
  };

  /* 8. Load balancing + MIGs */
  D.lb = {
    title: "Global load balancer + managed instance groups + autoscaling",
    svg: [
      ico("users", 70, 150, "🇺🇸", "User in USA"),
      ico("users", 70, 340, "🇮🇳", "User in India"),
      box("users", 185, 210, 215, 80, "blue", "Global external App LB", "one anycast IP: 34.1.2.3"),
      edge("users", [[98, 150], [185, 225]], { c: "blue", p: true }),
      edge("users", [[98, 340], [185, 275]], { c: "blue", p: true, begin: 0.6 }),
      zone("mig", 500, 40, 375, 170, "green", "MIG: web-us  (us-central1)"),
      box("mig", 515, 100, 108, 54, "blue", "vm", "us-a"),
      box("mig", 637, 100, 108, 54, "blue", "vm", "us-b"),
      box("mig", 759, 100, 105, 54, "blue", "vm", "us-c"),
      zone("mig", 500, 250, 375, 170, "green", "MIG: web-asia  (asia-south1)"),
      box("mig", 515, 310, 108, 54, "blue", "vm", "asia-a"),
      box("mig", 637, 310, 108, 54, "blue", "vm", "asia-b"),
      txt("mig", 690, 196, "built from an instance template", "sub", "middle"),
      edge("route", [[400, 240], [450, 240], [450, 125], [500, 125]], { c: "blue", p: true }),
      edge("route", [[400, 260], [450, 260], [450, 335], [500, 335]], { c: "blue", p: true, begin: 0.6 }),
      txt("route", 450, 300, "nearest", "elbl", "middle"),
      txt("route", 450, 314, "healthy", "elbl", "middle"),
      box("scale", 759, 310, 105, 54, "green", "+ new vm", "autoscaled"),
      txt("scale", 690, 400, "CPU > 60% → autoscaler adds VMs", "sub", "middle"),
      box("hc", 185, 395, 215, 56, "purple", "❤️ Health checks", "is the VM serving?"),
      edge("hc", [[400, 435], [890, 435], [890, 125], [875, 125]], { c: "purple", dash: true, p: true }),
      edge("hc", [[400, 423], [690, 423], [690, 420]], { c: "purple", dash: true }),
      box("edge", 185, 110, 100, 52, "red", "Cloud Armor", "WAF / DDoS"),
      box("edge", 300, 110, 100, 52, "amber", "Cloud CDN", "cache"),
      edge("edge", [[235, 162], [235, 210]], { c: "red", noArrow: true }),
      edge("edge", [[350, 162], [350, 210]], { c: "amber", noArrow: true }),
    ].join(""),
    steps: [
      { s: ["users"], t: "One global IP address", c: "The <b>global external Application Load Balancer</b> (layer 7, HTTP/S) gives you <b>one anycast IP</b> for the whole world. Users in the USA and India hit the same IP, but enter Google's network near where they are." },
      { s: ["mig"], t: "Managed instance groups (MIGs)", c: "A <b>MIG</b> is a group of identical VMs created from an <b>instance template</b>. A <b>regional MIG</b> spreads VMs across zones. <b>Autohealing</b> recreates VMs that fail a health check. <b>Rolling updates</b> change the template with zero downtime." },
      { s: ["route"], t: "Smart routing", c: "The LB sends each user to the <b>closest backend that is healthy and has capacity</b>. If all of asia-south1 fails, Indian users are automatically sent to us-central1." },
      { s: ["scale"], t: "Autoscaling", c: "The <b>autoscaler</b> adds or removes VMs based on CPU, LB requests per second, Cloud Monitoring metrics or a schedule. You set min and max replicas, for example min 2, max 10." },
      { s: ["hc"], t: "Health checks", c: "Health checks probe each VM, for example HTTP GET /healthz. Unhealthy VMs get no traffic, and autohealing replaces them. Remember: <b>firewall rules must allow</b> Google's health-check ranges <code>35.191.0.0/16</code> and <code>130.211.0.0/22</code>." },
      { s: ["edge"], t: "Armor & CDN", c: "<b>Cloud Armor</b> = web application firewall and DDoS protection (block IPs or countries, OWASP rules). <b>Cloud CDN</b> caches content at the edge. Both attach to the external Application LB." },
    ],
  };

  /* 9. GKE */
  D.gke = {
    title: "Google Kubernetes Engine (GKE)",
    svg: [
      ico("you", 70, 120, "🧑‍💻", "You", "kubectl apply"),
      ico("svc", 70, 380, "🌍", "Users"),
      zone("cp", 150, 40, 730, 420, "blue", "GKE cluster"),
      box("cp", 170, 80, 150, 120, "purple", "Control plane", "API server, scheduler"),
      txt("cp", 245, 180, "managed by Google", "sub", "middle"),
      edge("cp", [[98, 120], [170, 130]], { c: "purple", p: true }),
      zone("nodes", 340, 70, 525, 250, "gray", "Node pool (Compute Engine VMs)"),
      box("nodes", 355, 105, 160, 200, "gray", "", ""), txt("nodes", 435, 125, "Node 1", "lbl", "middle"),
      box("nodes", 525, 105, 160, 200, "gray", "", ""), txt("nodes", 605, 125, "Node 2", "lbl", "middle"),
      box("nodes", 695, 105, 160, 200, "gray", "", ""), txt("nodes", 775, 125, "Node 3", "lbl", "middle"),
      edge("nodes", [[320, 150], [355, 150]], { c: "purple", dash: true }),
      box("pods", 370, 145, 130, 44, "green", "Pod: web"),
      box("pods", 370, 200, 130, 44, "green", "Pod: web"),
      box("pods", 540, 145, 130, 44, "green", "Pod: web"),
      box("pods", 540, 200, 130, 44, "amber", "Pod: api"),
      box("pods", 710, 145, 130, 44, "amber", "Pod: api"),
      txt("pods", 790, 345, "Deployment: web (replicas: 3)", "sub", "middle"),
      box("svc", 440, 360, 260, 60, "amber", "Service (type LoadBalancer)", "one stable IP for all web pods"),
      edge("svc", [[98, 380], [440, 385]], { c: "amber", p: true }),
      edge("svc", [[520, 360], [435, 244]], { c: "amber", p: true, begin: 0.3 }),
      edge("svc", [[600, 360], [605, 244]], { c: "amber", p: true, begin: 0.9 }),
      box("auto", 170, 230, 150, 100, "teal", "Autopilot mode", "Google runs nodes"),
      txt("auto", 245, 318, "pay per pod", "sub", "middle"),
    ].join(""),
    steps: [
      { s: ["you", "cp"], t: "Control plane", c: "You describe what you want in YAML and run <code>kubectl apply</code>. The <b>control plane</b> (API server, scheduler, etcd) is fully managed by Google. Before that, <code>gcloud container clusters get-credentials</code> connects kubectl to the cluster." },
      { s: ["nodes"], t: "Nodes & node pools", c: "<b>Nodes</b> are Compute Engine VMs that run your containers. A <b>node pool</b> is a group of nodes with the same machine type. A cluster can have several pools, for example one with GPUs. Turn on <b>cluster autoscaler</b> to add nodes when pods don't fit." },
      { s: ["pods"], t: "Pods & Deployments", c: "A <b>Pod</b> is the smallest unit: one or more containers sharing a network. A <b>Deployment</b> keeps N replicas running and does rolling updates. <b>HorizontalPodAutoscaler</b> adds pods when CPU is high." },
      { s: ["svc"], t: "Services expose pods", c: "Pods come and go, so a <b>Service</b> gives them one stable address. Types: <b>ClusterIP</b> (internal only), <b>NodePort</b>, <b>LoadBalancer</b> (external network LB). For HTTP routing, use an <b>Ingress</b> or Gateway, which creates an Application LB." },
      { s: ["auto"], t: "Autopilot vs Standard", c: "<b>Autopilot</b>: Google manages nodes, scaling and security. You pay per pod resource. Recommended default. <b>Standard</b>: you manage node pools yourself and pay per node, which gives more control. Clusters can be <b>zonal</b> or <b>regional</b> (control plane replicated across 3 zones)." },
    ],
  };

  /* 10. Serverless */
  D.serverless = {
    title: "Serverless: Cloud Run, Cloud Run functions, App Engine",
    svg: [
      ico("run", 70, 85, "🌐", "HTTP request"),
      box("run", 180, 55, 230, 62, "blue", "🐳 Cloud Run", "any container image"),
      edge("run", [[98, 85], [180, 85]], { c: "blue", p: true }),
      box("scale", 470, 62, 80, 48, "blue", "inst 1"),
      box("scale", 560, 62, 80, 48, "blue", "inst 2"),
      box("scale", 650, 62, 80, 48, "blue", "inst 3"),
      box("scale", 745, 62, 130, 48, "gray", "idle → 0", "pay nothing"),
      edge("scale", [[410, 86], [470, 86]], { c: "blue", p: true }),
      ico("fn", 70, 235, "📤", "File uploaded"),
      box("fn", 180, 205, 230, 62, "amber", "⚡ Cloud Run functions", "small event-driven code"),
      edge("fn", [[98, 235], [180, 235]], { c: "amber", p: true, label: "Eventarc trigger", lp: [140, 200] }),
      box("fn", 470, 205, 180, 62, "amber", "resize(image)", "runs, then stops"),
      box("fn", 700, 205, 175, 62, "green", "🪣 thumbnail saved"),
      edge("fn", [[410, 236], [470, 236]], { c: "amber", p: true }),
      edge("fn", [[650, 236], [700, 236]], { c: "green", p: true, begin: 0.8 }),
      ico("ae", 70, 385, "👥", "Web users"),
      box("ae", 180, 355, 230, 62, "green", "🚀 App Engine", "Standard / Flexible"),
      edge("ae", [[98, 385], [180, 385]], { c: "green", p: true }),
      box("ae", 470, 340, 150, 50, "green", "version v1", "90% traffic"),
      box("ae", 470, 400, 150, 50, "purple", "version v2", "10% traffic"),
      edge("ae", [[410, 375], [470, 365]], { c: "green", p: true }),
      edge("ae", [[410, 395], [470, 425]], { c: "purple", p: true, dur: 4 }),
      txt("ae", 760, 380, "traffic splitting =", "sub", "middle"),
      txt("ae", 760, 396, "canary / A-B testing", "sub", "middle"),
    ].join(""),
    steps: [
      { s: ["run"], t: "Cloud Run", c: "Give Cloud Run a <b>container image</b> (any language, any library), and you get an HTTPS URL. No servers to manage. It's regional, and you can make it public (<code>--allow-unauthenticated</code>) or private (IAM: <i>Cloud Run Invoker</i>). Also <b>Cloud Run jobs</b> for batch tasks that run to completion." },
      { s: ["scale"], t: "Automatic scaling, even to zero", c: "Cloud Run adds instances as requests grow (each can handle many requests at once) and <b>scales to zero</b> when idle, so you pay only while requests run. Set <code>--min-instances</code> to avoid cold starts, or <code>--max-instances</code> to cap costs." },
      { s: ["fn"], t: "Cloud Run functions (formerly Cloud Functions)", c: "Write just a <b>function</b>. Google builds the container for you. It's triggered by HTTP or <b>events</b> (file uploaded to Cloud Storage, Pub/Sub message, Firestore change) through <b>Eventarc</b>. Perfect for small glue code." },
      { s: ["ae"], t: "App Engine", c: "A platform for web apps. Choose a region once (you <b>can't change it later</b>), and <code>app.yaml</code> describes the app. <b>Standard</b> = sandboxed runtimes, scales to zero, fast. <b>Flexible</b> = runs on VMs and Docker, no scale-to-zero. <b>Traffic splitting</b> between versions makes canary releases easy." },
    ],
  };

  /* 11. Cloud Storage */
  D.gcs = {
    title: "Cloud Storage: buckets, objects, classes, lifecycle",
    svg: [
      zone("bucket", 30, 45, 400, 250, "green", "🪣 gs://acme-photos-2026  (US multi-region)"),
      box("bucket", 50, 90, 170, 50, "gray", "cat.jpg"),
      box("bucket", 240, 90, 170, 50, "gray", "report.pdf"),
      box("bucket", 50, 155, 170, 50, "gray", "backup.tar.gz"),
      box("bucket", 240, 155, 170, 50, "gray", "logs/2026/app.log"),
      txt("bucket", 230, 240, "bucket name = globally unique", "sub", "middle"),
      txt("bucket", 230, 256, "objects are immutable; max 5 TiB each", "sub", "middle"),
      box("access", 480, 55, 200, 56, "blue", "IAM (uniform access)", "who can read/write"),
      box("access", 480, 130, 200, 56, "purple", "🔗 Signed URL", "temporary link, no account"),
      ico("access", 800, 135, "🧑", "Customer"),
      edge("access", [[680, 158], [772, 140]], { c: "purple", p: true }),
      box("ver", 480, 205, 200, 56, "amber", "Versioning", "keep old copies"),
      box("ver", 695, 205, 185, 56, "red", "Retention / lock", "WORM compliance"),
      box("cls", 30, 375, 180, 72, "green", "Standard", "hot, no min. days"),
      box("cls", 250, 375, 180, 72, "blue", "Nearline", "≈ monthly · 30 days min"),
      box("cls", 470, 375, 180, 72, "amber", "Coldline", "≈ quarterly · 90 days"),
      box("cls", 690, 375, 180, 72, "purple", "Archive", "≈ yearly · 365 days"),
      txt("cls", 30, 345, "Storage classes: cheaper to store ← → costlier to read", "title-txt"),
      edge("life", [[210, 411], [250, 411]], { c: "gray", p: true, label: "after 30d", lp: [230, 469] }),
      edge("life", [[430, 411], [470, 411]], { c: "gray", p: true, begin: 0.7, label: "after 90d", lp: [450, 469] }),
      edge("life", [[650, 411], [690, 411]], { c: "gray", p: true, begin: 1.4, label: "after 365d", lp: [670, 469] }),
      txt("life", 450, 345, "", "sub", "middle"),
    ].join(""),
    steps: [
      { s: ["bucket"], t: "Buckets & objects", c: "<b>Object storage</b> for any file. A <b>bucket</b> has a globally unique name and a <b>location</b>: <b>region</b> (lowest latency), <b>dual-region</b> or <b>multi-region</b> (highest availability). Objects are immutable. Uploading again replaces the object." },
      { s: ["cls"], t: "Storage classes", c: "Same speed (milliseconds) for every class. The difference is <b>price</b>: colder classes cost less to store but more to read, and have a <b>minimum storage duration</b>. Choose by how often you read the data: Standard (often), Nearline (~monthly), Coldline (~quarterly), Archive (~yearly)." },
      { s: ["life"], t: "Lifecycle rules", c: "<b>Object Lifecycle Management</b> automatically changes class or deletes objects based on conditions such as age, number of newer versions, or creation date. Example: move logs to Coldline after 90 days and delete them after 365." },
      { s: ["access"], t: "Controlling access", c: "Use <b>uniform bucket-level access</b> (IAM only, recommended) instead of per-object ACLs. Give someone without a Google account temporary access with a <b>signed URL</b>, for example a download link that expires in 1 hour." },
      { s: ["ver"], t: "Protecting data", c: "<b>Object versioning</b> keeps old versions when an object is overwritten or deleted. A <b>retention policy</b> blocks deletion for N days. <b>Bucket Lock</b> makes that permanent for compliance (WORM). <b>Soft delete</b> keeps deleted objects for 7 days by default." },
    ],
  };

  /* 12. Database decision tree */
  D.db = {
    title: "Which database should I use?",
    svg: [
      box("start", 350, 15, 200, 50, "dark", "What kind of data?"),
      edge("start", [[400, 65], [190, 110]], { c: "gray" }),
      edge("start", [[450, 65], [450, 110]], { c: "gray" }),
      edge("start", [[500, 65], [740, 110]], { c: "gray" }),
      box("start", 90, 110, 200, 50, "blue", "Relational (SQL)", "tables, transactions"),
      box("start", 350, 110, 200, 50, "amber", "NoSQL", "flexible / huge scale"),
      box("start", 640, 110, 200, 50, "purple", "Analytics", "reports on big data"),
      edge("sql", [[150, 160], [87, 220]], { c: "blue", label: "regional", lp: [95, 195] }),
      edge("sql", [[230, 160], [232, 220]], { c: "blue", label: "global", lp: [262, 195] }),
      box("sql", 20, 220, 135, 70, "blue", "Cloud SQL", "MySQL/PG/SQL Svr"),
      box("sql", 165, 220, 135, 70, "blue", "Spanner", "global, 99.999%"),
      box("sql", 20, 305, 280, 52, "blue", "AlloyDB", "fastest PostgreSQL-compatible"),
      edge("nosql", [[410, 160], [383, 220]], { c: "amber", label: "documents", lp: [372, 195] }),
      edge("nosql", [[490, 160], [522, 220]], { c: "amber", label: "wide-column", lp: [548, 195] }),
      box("nosql", 315, 220, 135, 70, "amber", "Firestore", "mobile/web apps"),
      box("nosql", 460, 220, 135, 70, "amber", "Bigtable", "IoT, time series, PB"),
      box("bq", 605, 220, 275, 70, "purple", "BigQuery", "serverless SQL warehouse"),
      edge("bq", [[740, 160], [742, 220]], { c: "purple", p: true }),
      txt("bq", 742, 320, "pay per TB scanned or slots", "sub", "middle"),
      box("misc", 315, 305, 280, 52, "red", "Memorystore", "Redis cache, sub-ms"),
      box("misc", 20, 400, 860, 56, "green", "🪣 Files, images, video, backups → Cloud Storage (not a database!)"),
    ].join(""),
    steps: [
      { s: ["start"], t: "Start with the shape of your data", c: "Most exam scenarios are decided in two questions: <b>Is it relational?</b> and <b>What scale and reach?</b> Learn the keywords in each box." },
      { s: ["sql"], t: "Relational", c: "<b>Cloud SQL</b>: managed MySQL, PostgreSQL or SQL Server. Regional. HA uses a standby in another zone. Read replicas scale reads. Best for lift-and-shift. <b>Spanner</b>: relational with <b>horizontal scaling</b> and strong consistency <b>globally</b>. 'Global', 'unlimited scale' or '99.999%' means Spanner. <b>AlloyDB</b>: high-performance PostgreSQL." },
      { s: ["nosql"], t: "NoSQL", c: "<b>Firestore</b>: document database for mobile/web apps, offline sync, serverless. <b>Bigtable</b>: wide-column, very high throughput and low latency at TB–PB scale (IoT, time series, ad-tech), HBase API. Not for small data (under 1 TB)." },
      { s: ["bq"], t: "Analytics", c: "<b>BigQuery</b> is a serverless data warehouse. Run SQL over terabytes or petabytes in seconds. It's for <b>analytics (OLAP)</b>, not app transactions. Use <code>--dry-run</code> to estimate how many bytes a query scans (the cost)." },
      { s: ["misc"], t: "Cache & files", c: "<b>Memorystore</b> = managed Redis/Memcached for caching and sessions. Unstructured blobs (images, videos, backups) go in <b>Cloud Storage</b>, not a database." },
    ],
  };

  /* 13. Operations suite */
  D.ops = {
    title: "Observability: Cloud Logging + Cloud Monitoring",
    svg: [
      ico("src", 70, 90, "🖥", "VM + Ops Agent"),
      ico("src", 70, 215, "☸️", "GKE"),
      ico("src", 70, 340, "🐳", "Cloud Run"),
      box("log", 200, 60, 210, 70, "blue", "📜 Cloud Logging", "stores & searches logs"),
      edge("log", [[98, 90], [200, 95]], { c: "blue", p: true }),
      edge("log", [[98, 210], [200, 110]], { c: "blue", p: true, begin: 0.5 }),
      edge("log", [[98, 335], [200, 120]], { c: "blue", p: true, begin: 1 }),
      box("sink", 470, 60, 170, 70, "purple", "Log Router", "sinks + filters"),
      edge("sink", [[410, 95], [470, 95]], { c: "purple", p: true }),
      box("sink", 710, 20, 165, 42, "purple", "BigQuery", ""),
      box("sink", 710, 74, 165, 42, "green", "Cloud Storage", ""),
      box("sink", 710, 128, 165, 42, "amber", "Pub/Sub", ""),
      edge("sink", [[640, 85], [710, 41]], { c: "purple" }),
      edge("sink", [[640, 95], [710, 95]], { c: "green" }),
      edge("sink", [[640, 105], [710, 149]], { c: "amber" }),
      txt("sink", 560, 155, "analyze / archive / stream", "sub", "middle"),
      box("mon", 200, 245, 210, 70, "green", "📈 Cloud Monitoring", "metrics, dashboards, uptime"),
      edge("mon", [[98, 100], [200, 265]], { c: "green", dash: true, p: true, pc: "green" }),
      edge("mon", [[98, 220], [200, 280]], { c: "green", dash: true }),
      edge("mon", [[98, 345], [200, 295]], { c: "green", dash: true }),
      box("alert", 470, 245, 170, 70, "red", "🚨 Alert policy", "CPU > 80% for 5 min"),
      box("alert", 710, 250, 165, 60, "amber", "📱 Notify", "email · SMS · Slack"),
      edge("alert", [[410, 280], [470, 280]], { c: "red", p: true }),
      edge("alert", [[640, 280], [710, 280]], { c: "amber", p: true, begin: 0.6 }),
      box("audit", 200, 380, 675, 66, "gray", "🔍 Cloud Audit Logs — who did what, where, when?", "Admin Activity (always on, free) · Data Access (off by default) · System Event · Policy Denied"),
    ].join(""),
    steps: [
      { s: ["src"], t: "Collect telemetry", c: "Google services (GKE, Cloud Run, App Engine) send logs and metrics automatically. For <b>Compute Engine VMs</b>, install the <b>Ops Agent</b> to collect app logs and OS metrics such as memory and disk usage." },
      { s: ["log"], t: "Cloud Logging", c: "All logs end up in <b>Cloud Logging</b>. Search them in Logs Explorer or with <code>gcloud logging read</code>. Default retention: <b>30 days</b> in the <code>_Default</code> bucket (configurable) and 400 days for Admin Activity audit logs (<code>_Required</code> bucket)." },
      { s: ["sink"], t: "Log Router & sinks", c: "A <b>sink</b> exports matching logs: to <b>BigQuery</b> (SQL analysis), <b>Cloud Storage</b> (cheap long-term archive, compliance), or <b>Pub/Sub</b> (stream to a SIEM like Splunk). Use an <b>aggregated sink</b> at the org/folder level to collect logs from every project." },
      { s: ["mon", "alert"], t: "Monitoring & alerting", c: "<b>Cloud Monitoring</b> collects metrics, builds dashboards and runs <b>uptime checks</b>. An <b>alerting policy</b> (condition + duration) notifies <b>channels</b> (email, SMS, Slack, PagerDuty, Pub/Sub). A <b>metrics scope</b> lets one project monitor many projects." },
      { s: ["audit"], t: "Audit logs", c: "<b>Admin Activity</b> logs (who created or changed resources) are always on and free. <b>Data Access</b> logs (who read data) are <b>off by default</b> except for BigQuery. Turn them on in IAM → Audit Logs. They can create a lot of logs, which costs money." },
    ],
  };

  /* 14. IaC + Pub/Sub */
  D.iac = {
    title: "Infrastructure as Code (Terraform) and Pub/Sub messaging",
    svg: [
      txt("tf", 30, 30, "Infrastructure as Code", "title-txt"),
      box("tf", 30, 55, 160, 62, "gray", "📄 main.tf", "resources in code"),
      box("plan", 240, 55, 170, 62, "amber", "terraform plan", "preview the changes"),
      edge("plan", [[190, 86], [240, 86]], { c: "amber", p: true }),
      box("apply", 460, 55, 170, 62, "green", "terraform apply", "make it real"),
      edge("apply", [[410, 86], [460, 86]], { c: "green", p: true }),
      zone("apply", 680, 40, 200, 130, "blue", "Google Cloud"),
      box("apply", 695, 70, 80, 40, "blue", "VPC"), box("apply", 785, 70, 80, 40, "blue", "VM"),
      box("apply", 695, 118, 80, 40, "blue", "Bucket"), box("apply", 785, 118, 80, 40, "blue", "SQL"),
      edge("apply", [[630, 86], [680, 86]], { c: "green", p: true, begin: 0.5 }),
      box("apply", 460, 140, 170, 50, "purple", "state file", "in a GCS bucket"),
      edge("apply", [[545, 117], [545, 140]], { c: "purple", noArrow: true }),
      txt("ps", 30, 250, "Pub/Sub messaging (asynchronous, decoupled)", "title-txt"),
      ico("ps", 90, 360, "🛒", "Order service", "publisher"),
      box("ps", 220, 330, 160, 62, "blue", "📨 Topic", "orders"),
      edge("ps", [[118, 360], [220, 360]], { c: "blue", p: true, label: "publish", lp: [165, 352] }),
      box("fan", 460, 280, 190, 52, "amber", "Subscription: email", "pull / push"),
      box("fan", 460, 390, 190, 52, "amber", "Subscription: stock", "pull / push"),
      edge("fan", [[380, 350], [460, 306]], { c: "amber", p: true }),
      edge("fan", [[380, 372], [460, 416]], { c: "amber", p: true, begin: 0.4 }),
      ico("fan", 780, 306, "✉️", "Email service"),
      ico("fan", 780, 416, "📦", "Inventory service"),
      edge("fan", [[650, 306], [752, 306]], { c: "green", p: true, begin: 0.8 }),
      edge("fan", [[650, 416], [752, 416]], { c: "green", p: true, begin: 1.1 }),
    ].join(""),
    steps: [
      { s: ["tf"], t: "Write infrastructure as code", c: "Instead of clicking, describe resources in files. <b>Terraform</b> (HCL) is the main IaC tool for Google Cloud. <b>Infrastructure Manager</b> runs Terraform for you as a managed service. The old <b>Deployment Manager</b> is discontinued." },
      { s: ["plan"], t: "terraform plan", c: "<code>terraform init</code> downloads the Google provider. <code>terraform plan</code> shows exactly what will be created, changed or destroyed <b>before</b> anything happens." },
      { s: ["apply"], t: "terraform apply & state", c: "<code>terraform apply</code> creates the resources. Terraform records what it manages in a <b>state file</b>. For teams, store it in a <b>Cloud Storage backend</b> so everyone shares it. Benefits: repeatable, reviewable (Git), easy to destroy." },
      { s: ["ps"], t: "Pub/Sub topics", c: "<b>Pub/Sub</b> is global, serverless messaging. A <b>publisher</b> sends messages to a <b>topic</b> without knowing who will read them. This <b>decouples</b> services and absorbs traffic spikes." },
      { s: ["fan"], t: "Subscriptions & fan-out", c: "Each <b>subscription</b> gets its own copy of every message (fan-out). Subscribers <b>pull</b> messages or receive them by <b>push</b> to an HTTPS endpoint, then <b>acknowledge</b> them. Unacked messages are redelivered (at-least-once). Retention is 7 days by default." },
    ],
  };

  /* 0. IT basics: what happens when you open a website */
  D.basics = {
    title: "What happens when you open a website",
    svg: [
      ico("you", 80, 230, "🧑‍💻", "You", "browser"),
      box("dns", 200, 50, 190, 64, "amber", "DNS", "the internet's phone book"),
      edge("dns", [[80, 202], [80, 70], [200, 70]], { c: "amber", p: true, label: "shop.com?", lp: [140, 62] }),
      edge("dns", [[200, 98], [120, 98], [120, 212]], { c: "amber", p: true, label: "203.0.113.10", lp: [160, 130] }),
      box("fw", 250, 200, 140, 64, "red", "Firewall", "port 443 allowed"),
      edge("fw", [[108, 232], [250, 232]], { c: "blue", p: true, label: "HTTPS request" }),
      zone("srv", 440, 130, 430, 220, "blue", "Private network 10.0.1.0/24"),
      box("srv", 465, 200, 160, 64, "blue", "Web server", "10.0.1.5"),
      edge("srv", [[390, 232], [465, 232]], { c: "blue", p: true }),
      box("db", 700, 200, 150, 64, "green", "Database", "10.0.1.9 port 5432"),
      edge("db", [[625, 220], [700, 220]], { c: "green", p: true, label: "query" , lp: [662, 216] }),
      edge("db", [[700, 246], [625, 246]], { c: "green", p: true, begin: 1 }),
      edge("back", [[545, 264], [545, 400], [80, 400], [80, 300]], { c: "purple", p: true, dur: 3, label: "web page comes back (200 OK)", lp: [310, 396] }),
    ].join(""),
    steps: [
      { s: ["you"], t: "You type shop.com", c: "Your browser is the <b>client</b>: the one that asks. The computer that answers is the <b>server</b>." },
      { s: ["dns"], t: "DNS finds the address", c: "Computers use numbers, not names. <b>DNS</b> turns shop.com into an <b>IP address</b>. In Google Cloud this job is done by <b>Cloud DNS</b>." },
      { s: ["fw"], t: "The firewall checks the request", c: "A <b>port</b> is like a numbered door. HTTPS uses door 443. The <b>firewall</b> only lets in traffic for doors you open." },
      { s: ["srv"], t: "The web server receives it", c: "The server sits in a private network. In Google Cloud the network is a <b>VPC</b> and the server could be a <b>VM</b> or <b>Cloud Run</b>." },
      { s: ["db"], t: "The server asks the database", c: "The app reads the products from a <b>database</b>. The database has no public door, so people on the internet can't reach it directly." },
      { s: ["back"], t: "The page comes back", c: "The server sends the page with a status code: <b>200</b> OK, <b>403</b> not allowed, <b>404</b> not found, <b>500</b> server error. You now know the path that most cloud systems follow." },
    ],
  };

  /* 15. AI agents and accelerators */
  D.ai = {
    title: "AI on Google Cloud: agents, GPUs and TPUs",
    svg: [
      ico("user", 80, 130, "🧑", "Customer"),
      zone("agent", 180, 40, 690, 200, "blue", "Gemini Enterprise Agent Platform"),
      box("agent", 210, 100, 190, 70, "blue", "Agent Runtime", "runs your agent, managed"),
      edge("agent", [[108, 130], [210, 130]], { c: "blue", p: true }),
      box("model", 480, 70, 170, 58, "purple", "Gemini model", "thinks and answers"),
      edge("model", [[400, 120], [480, 99]], { c: "purple", p: true }),
      box("model", 480, 155, 170, 58, "amber", "Tools", "APIs, BigQuery"),
      edge("model", [[400, 150], [480, 184]], { c: "amber", p: true }),
      box("mem", 690, 110, 160, 64, "green", "Sessions + Memory", "remembers the chat"),
      edge("mem", [[305, 170], [305, 226], [770, 226], [770, 174]], { c: "green", p: true, dur: 3 }),
      txt("hw", 40, 290, "Training or running your own model? Pick the chip", "title-txt"),
      box("hw", 40, 310, 250, 70, "gray", "CPU", "normal apps, small models"),
      box("hw", 320, 310, 250, 70, "red", "GPU", "flexible: CUDA, PyTorch, graphics"),
      box("hw", 600, 310, 270, 70, "blue", "TPU", "Google chip for large ML, JAX"),
      box("dev", 40, 405, 400, 56, "green", "Workbench / BigQuery notebooks", "explore data with Python"),
      box("dev", 470, 405, 400, 56, "amber", "Cloud Workstations", "managed developer machines"),
    ].join(""),
    steps: [
      { s: ["user", "agent"], t: "Agent Runtime", c: "An <b>AI agent</b> is an app that uses a model to decide what to do next. <b>Agent Runtime</b> (formerly Vertex AI Agent Engine) hosts and scales it, so you manage no servers." },
      { s: ["model"], t: "Model and tools", c: "The agent asks a <b>model</b> such as Gemini to reason, and calls <b>tools</b> (APIs, databases) to get facts or do work." },
      { s: ["mem"], t: "Sessions and memory", c: "<b>Sessions</b> keep the current conversation. <b>Memory Bank</b> keeps useful facts for later conversations." },
      { s: ["hw"], t: "CPU, GPU or TPU?", c: "<b>CPU</b> for normal work. <b>GPU</b> for flexible parallel work (CUDA, graphics, most ML). <b>TPU</b> for large machine-learning jobs built mostly from matrix maths." },
      { s: ["dev"], t: "Places to work", c: "<b>Workbench</b> and <b>BigQuery notebooks</b> are for data work in Python. <b>Cloud Workstations</b> give developers ready, centrally managed coding machines." },
    ],
  };

  window.DIAGRAMS = D;

  /* ---------- player ---------- */
  window.renderDiagram = function (el, key, onComplete) {
    const d = D[key];
    if (!d) { el.innerHTML = "<p>Diagram not found.</p>"; return; }
    el.innerHTML = `<div class="diagram-wrap">
      <div class="diagram-stage"><svg viewBox="0 0 900 ${d.h || 480}" role="img" aria-label="${d.title}">${DEFS}${d.svg}</svg></div>
      <div class="diagram-caption"><span class="step-no"></span><div><b class="st"></b><div class="sc muted" style="margin-top:4px"></div></div></div>
      <div class="diagram-controls">
        <button class="btn" data-a="prev">← Back</button>
        <button class="btn primary" data-a="next">Next →</button>
        <button class="btn" data-a="play">▶ Play</button>
        <button class="btn" data-a="all">Show all</button>
        <div class="dots">${d.steps.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div>
        <div class="spacer"></div><span class="muted small">${d.title}</span>
      </div></div>`;
    const all = new Set(d.steps.flatMap((s) => s.s));
    let cur = 0, timer = null;
    const groups = el.querySelectorAll(".d-el");
    function show(i, showAll) {
      cur = Math.max(0, Math.min(d.steps.length - 1, i));
      const vis = new Set(d.steps.slice(0, cur + 1).flatMap((s) => s.s));
      const hl = new Set(showAll ? [] : d.steps[cur].s);
      groups.forEach((g) => {
        const id = g.dataset.id;
        g.classList.toggle("hidden", !showAll && all.has(id) && !vis.has(id));
        g.classList.toggle("hl", hl.has(id));
      });
      const st = d.steps[cur];
      el.querySelector(".step-no").textContent = showAll ? "All" : `${cur + 1}/${d.steps.length}`;
      el.querySelector(".st").textContent = showAll ? d.title : st.t;
      el.querySelector(".sc").innerHTML = showAll ? "Every step is shown at once. Press Back or Next to walk through it again." : st.c;
      el.querySelectorAll(".dots i").forEach((x, k) => x.classList.toggle("on", k <= cur));
      if (cur === d.steps.length - 1 || showAll) onComplete && onComplete();
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a="play"]').textContent = "▶ Play"; }
    el.querySelector(".diagram-controls").addEventListener("click", (e) => {
      const a = e.target.dataset.a, di = e.target.dataset.i;
      if (di !== undefined) { stop(); return show(+di); }
      if (a === "prev") { stop(); show(cur - 1); }
      if (a === "next") { stop(); show(cur + 1); }
      if (a === "all") { stop(); show(d.steps.length - 1, true); }
      if (a === "play") {
        if (timer) return stop();
        if (cur === d.steps.length - 1) show(0);
        e.target.textContent = "⏸ Pause";
        timer = setInterval(() => {
          if (!document.body.contains(el)) return clearInterval(timer);
          if (cur >= d.steps.length - 1) return stop();
          show(cur + 1);
        }, 5500);
      }
    });
    show(0);
  };
})();
