/* Modules 1–5: foundations, hierarchy & billing, tools, IAM, service accounts */
window.ACE = window.ACE || { modules: [] };
ACE.modules = ACE.modules || [];

ACE.modules.push({
  id: "cloud-basics",
  short: "Cloud & GCP Basics",
  title: "Cloud Computing & Google Cloud's Global Infrastructure",
  icon: "☁️",
  domains: [1],
  summary: "What the cloud really is, the service models (IaaS, PaaS, SaaS, serverless), and how Google's regions and zones work.",
  analogy: { emoji: "🏨", text: "Running your own data center is like <b>owning a house</b>: you buy everything up front and fix every leak yourself. The cloud is like a <b>hotel</b>: you get a room when you need it, pay per night, and the hotel handles the plumbing. A <b>region</b> is a city where the hotel chain has buildings. A <b>zone</b> is one building in that city, with its own power and staff." },
  diagram: "global",
  lessons: [
    { t: "What is cloud computing?", h: `
      <p>Cloud computing means renting computing resources (servers, storage, databases, networks) <b>on demand over the internet</b> and paying only for what you use.</p>
      <ul>
        <li><b>On-demand self-service</b>: create a server in seconds from a website or command. No purchase order needed.</li>
        <li><b>Elastic</b>: scale up for a sale or festival, then scale back down.</li>
        <li><b>Pay-as-you-go</b>: an operating expense (OpEx) instead of a big up-front capital expense (CapEx).</li>
        <li><b>Global</b>: deploy close to users anywhere in the world.</li>
        <li><b>Managed</b>: Google handles hardware, power, cooling, physical security and much of the software patching.</li>
      </ul>
      <div class="note">💡 <b>Shared responsibility:</b> Google secures the <i>cloud itself</i> (hardware, network, data centers). You secure what you put <i>in</i> the cloud (your IAM settings, data, firewall rules, app code). The more managed the service, the less you are responsible for.</div>` },
    { t: "Service models: IaaS → PaaS → SaaS → Serverless", h: `
      <table>
        <tr><th>Model</th><th>You manage</th><th>Google Cloud example</th></tr>
        <tr><td><b>IaaS</b> (infrastructure)</td><td>OS, runtime, app, data</td><td>Compute Engine (VMs)</td></tr>
        <tr><td><b>Containers</b></td><td>Container images, cluster config</td><td>Google Kubernetes Engine (GKE)</td></tr>
        <tr><td><b>PaaS</b> (platform)</td><td>Just your code + config</td><td>App Engine</td></tr>
        <tr><td><b>Serverless</b></td><td>Code or container only; scales to zero</td><td>Cloud Run, Cloud Run functions, BigQuery</td></tr>
        <tr><td><b>SaaS</b> (software)</td><td>Only your data/usage</td><td>Gmail, Google Workspace</td></tr>
      </table>
      <p>A rule of thumb the exam loves: <b>choose the most managed service that meets the requirements</b>. It means less work and fewer chances to make mistakes.</p>` },
    { t: "Regions, zones and resource scope", h: `
      <ul>
        <li><b>Region</b>: an independent geographic area, such as <code>us-central1</code> (Iowa), <code>asia-south1</code> (Mumbai) or <code>asia-south2</code> (Delhi).</li>
        <li><b>Zone</b>: an isolated location inside a region, such as <code>asia-south1-a</code>. Most regions have 3 zones.</li>
        <li><b>Multi-region</b>: a large area, such as <code>US</code>, <code>EU</code> or <code>ASIA</code>, used by services like Cloud Storage and BigQuery.</li>
      </ul>
      <table>
        <tr><th>Scope</th><th>Examples</th><th>Survives…</th></tr>
        <tr><td>Zonal</td><td>VM instance, persistent disk, zonal GKE cluster</td><td>nothing; a zone outage takes it down</td></tr>
        <tr><td>Regional</td><td>Subnet, regional MIG, Cloud SQL HA, Cloud Run, regional disk</td><td>a zone outage</td></tr>
        <tr><td>Multi-region / Global</td><td>VPC network, images, snapshots, global LB, Spanner multi-region, Cloud Storage multi-region</td><td>a region outage</td></tr>
      </table>
      <p><b>How to choose a region:</b> (1) close to your users for low latency, (2) data-residency or compliance rules, (3) the services and machine types you need are available there, (4) price, which differs slightly between regions.</p>` },
    { t: "Getting started for free", h: `
      <ul>
        <li><b>Free Trial</b>: new accounts get <b>US$300 in credits for 90 days</b>. You are not charged automatically when the trial ends; you must choose to upgrade.</li>
        <li><b>Always Free tier</b>: for example, one <code>e2-micro</code> VM per month in some US regions, 5 GB of Cloud Storage in US regions, and 1 TB of BigQuery queries per month.</li>
        <li><b>Google Cloud Skills Boost</b> also has guided labs with temporary accounts.</li>
      </ul>
      <div class="warn">⚠️ Always delete lab resources when you finish, and set a <b>budget alert</b> (Module 2). These are good habits in real jobs too.</div>` },
  ],
  commands: [
    ["gcloud compute regions list", "List every region available to your project."],
    ["gcloud compute zones list --filter=\"region:asia-south1\"", "List the zones in the Mumbai region. --filter works on almost every list command."],
    ["gcloud config list", "Show your active account, project and default region/zone."],
    ["gcloud config set compute/region asia-south1", "Set a default region so you don't have to type --region every time."],
    ["gcloud config set compute/zone asia-south1-a", "Set a default zone."],
  ],
  tips: [
    "If a question says a design must survive a <b>zone</b> failure, the answer spreads resources across zones (regional MIG, regional cluster, Cloud SQL HA). For a <b>region</b> failure, you need multi-region (global LB with backends in 2 regions, Spanner multi-region, multi-region bucket).",
    "<b>\"Least operational overhead\"</b> or <b>\"fully managed\"</b> in a question means picking the most managed service, usually serverless (Cloud Run, BigQuery, Firestore).",
    "Know the naming: region = <code>us-central1</code>, zone = <code>us-central1-a</code>.",
  ],
  lab: {
    title: "Create your Google Cloud account and explore",
    goal: "Sign up for the free trial, look around the Console, and run your first gcloud commands in Cloud Shell.",
    cost: "Free (uses no resources)",
    time: "30 min",
    steps: [
      { t: "Go to <b>cloud.google.com/free</b> and start the free trial with your Google account. You'll need a card for identity verification. You won't be charged unless you upgrade." },
      { t: "In the Console (console.cloud.google.com), find the <b>project picker</b> at the top. A project called <i>My First Project</i> was created for you." },
      { t: "Open the ☰ navigation menu and <b>pin</b> (📌) these products: Compute Engine, VPC network, Cloud Storage, IAM & Admin, Billing, Kubernetes Engine and Cloud Run." },
      { t: "Click the <b>Activate Cloud Shell</b> button (<code>&gt;_</code>, top right). Wait for the terminal to open, then check who you are:", c: "gcloud auth list\ngcloud config list" },
      { t: "List the regions and count them:", c: "gcloud compute regions list\ngcloud compute regions list --format=\"value(name)\" | wc -l" },
      { t: "List the zones of the region closest to you:", c: "gcloud compute zones list --filter=\"region:asia-south1\"" },
      { t: "Set your default region and zone:", c: "gcloud config set compute/region asia-south1\ngcloud config set compute/zone asia-south1-a" },
    ],
  },
  quiz: [
    { q: "Your app must stay available if a single Google Cloud zone fails. What is the minimum scope you should deploy it with?", o: ["A single VM in one zone", "Resources spread across multiple zones in one region", "Resources in two different projects", "A larger machine type"], a: 1, e: "A zonal failure only affects one zone, so spreading across zones in the same region (for example a regional MIG) is enough. Multi-region is only needed to survive a full region outage." },
    { q: "Which Google Cloud service is the best example of Infrastructure as a Service (IaaS)?", o: ["App Engine", "Compute Engine", "BigQuery", "Gmail"], a: 1, e: "Compute Engine gives you virtual machines. You manage the OS and everything above it, which is the definition of IaaS." },
    { q: "Which of these is a valid zone name?", o: ["us-central1", "us-central1-b", "US", "central-us-1b"], a: 1, e: "Zone = region name + a letter suffix, for example us-central1-b. 'us-central1' is a region and 'US' is a multi-region." },
    { q: "A company in India must keep customer data inside India because of regulations. What is the MOST important factor when choosing a region?", o: ["The cheapest region", "Data residency: choose asia-south1 or asia-south2", "The region with the most zones", "Use any region with a multi-region bucket"], a: 1, e: "Compliance and data-residency rules come first. Mumbai (asia-south1) and Delhi (asia-south2) keep the data in India." },
    { q: "Under the shared responsibility model, which is the CUSTOMER's responsibility on Compute Engine?", o: ["Physical security of the data center", "Patching the guest operating system and setting firewall rules", "Replacing failed hard drives", "Maintaining the network between regions"], a: 1, e: "With IaaS, Google manages the physical layer. You manage the guest OS, your app, your data, IAM and firewall configuration." },
  ],
});

ACE.modules.push({
  id: "hierarchy",
  short: "Projects & Billing",
  title: "Resource Hierarchy, Projects, Billing & Budgets",
  icon: "🏢",
  domains: [1],
  summary: "How Google Cloud organizes everything (Organization → Folders → Projects → Resources), and how to control costs.",
  analogy: { emoji: "🏫", text: "Think of a <b>school</b>. The <b>Organization</b> is the whole school. <b>Folders</b> are departments, like Science and Arts. <b>Projects</b> are classrooms. <b>Resources</b> are the desks and computers in each classroom. A rule set by the principal (org) applies to every classroom. The <b>billing account</b> is the school's bank account that pays for the classrooms." },
  diagram: "hierarchy",
  lessons: [
    { t: "The resource hierarchy", h: `
      <ul>
        <li><b>Organization</b>: the root node. It's created automatically when you use <b>Google Workspace</b> or <b>Cloud Identity</b> with your domain. Without one, your projects have no organization ("No organization").</li>
        <li><b>Folders</b>: optional groupings. They can be nested, for example <i>Company → Engineering → Team-A → Prod</i>.</li>
        <li><b>Projects</b>: required. Every resource belongs to exactly <b>one</b> project. Projects are the boundary for billing, APIs, quotas and (by default) IAM.</li>
        <li><b>Resources</b>: VMs, buckets, databases and so on.</li>
      </ul>
      <p><b>Policies are inherited downward.</b> The effective IAM policy on a resource is the <b>union</b> of the policy on that resource and every ancestor's policy.</p>` },
    { t: "Projects in detail", h: `
      <table>
        <tr><th>Identifier</th><th>Example</th><th>Notes</th></tr>
        <tr><td>Project name</td><td>Payments Prod</td><td>Human-friendly, can be changed, need not be unique</td></tr>
        <tr><td>Project ID</td><td>payments-prod-4821</td><td><b>Globally unique, permanent</b>. Used in commands and URLs</td></tr>
        <tr><td>Project number</td><td>415104041262</td><td>Assigned by Google. Used in some service account emails</td></tr>
      </table>
      <ul>
        <li>Each project must <b>enable the APIs</b> it uses, for example the Compute Engine API.</li>
        <li><b>Quotas</b> limit how much you can use, for example CPUs per region. You can request an increase in IAM &amp; Admin → Quotas.</li>
        <li>Deleting a project <b>shuts it down</b> and schedules deletion after <b>30 days</b>. You can restore it during that window.</li>
        <li>Best practice: <b>separate projects per environment</b> (dev, test, prod) and per application, for clear isolation and billing.</li>
      </ul>` },
    { t: "Billing accounts", h: `
      <ul>
        <li>A <b>Cloud Billing account</b> holds the payment method (card or invoice) and pays for one or more projects.</li>
        <li>A project is linked to <b>at most one</b> billing account. Without a linked billing account, you can't use paid services.</li>
        <li>Key billing roles:
          <ul>
            <li><b>Billing Account Administrator</b>: manages the billing account and links projects.</li>
            <li><b>Billing Account User</b>: can <i>link projects</i> to the billing account. Combine it with Project Creator to let someone create billed projects.</li>
            <li><b>Billing Account Viewer</b>: sees costs (good for finance teams).</li>
            <li><b>Project Billing Manager</b>: links or unlinks a <i>project</i> (granted on the project).</li>
          </ul></li>
        <li><b>Billing export to BigQuery</b>: detailed cost data you can analyze with SQL or show in Looker Studio dashboards.</li>
      </ul>` },
    { t: "Budgets & alerts (cost control)", h: `
      <ul>
        <li>A <b>budget</b> tracks spending against an amount, for example ₹5,000 per month, and sends <b>alerts</b> at thresholds such as 50%, 90% and 100% (actual or forecasted).</li>
        <li><b>Important:</b> budgets <b>do NOT stop spending</b>. They only notify you.</li>
        <li>To act automatically, send budget notifications to <b>Pub/Sub</b> and trigger a Cloud Run function. It can, for example, unlink billing or stop VMs.</li>
        <li>Alerts go to billing admins by default. Add <b>Cloud Monitoring notification channels</b> to alert more people.</li>
      </ul>` },
    { t: "Organization policies", h: `
      <p>The <b>Organization Policy Service</b> sets guardrails on <i>what</i> can be configured, no matter who has IAM permission. Examples of constraints:</p>
      <ul>
        <li><code>gcp.resourceLocations</code>: only allow resources in certain regions (data residency).</li>
        <li><code>iam.disableServiceAccountKeyCreation</code>: block downloadable SA keys.</li>
        <li><code>compute.vmExternalIpAccess</code>: block external IPs on VMs.</li>
        <li><code>iam.allowedPolicyMemberDomains</code>: only allow identities from your domain (domain-restricted sharing).</li>
      </ul>
      <div class="note">IAM = <b>WHO</b> can do things. Org Policy = <b>WHAT</b> configurations are allowed at all. They work together.</div>` },
  ],
  commands: [
    ["gcloud projects create my-ace-lab-12345 --name=\"ACE Lab\"", "Create a project. The ID must be globally unique: 6–30 characters, lowercase letters, digits and hyphens."],
    ["gcloud projects list", "List projects you can access."],
    ["gcloud config set project my-ace-lab-12345", "Make it the default project for later commands."],
    ["gcloud billing accounts list", "Find your billing account ID (looks like 0X0X0X-0X0X0X-0X0X0X)."],
    ["gcloud billing projects link my-ace-lab-12345 --billing-account=0X0X0X-0X0X0X-0X0X0X", "Link the project to a billing account."],
    ["gcloud services enable compute.googleapis.com storage.googleapis.com", "Enable APIs in the current project."],
    ["gcloud services list --enabled", "See which APIs are enabled."],
    ["gcloud projects delete my-ace-lab-12345", "Shut down a project. It can be restored within 30 days."],
  ],
  tips: [
    "\"Let the finance team see costs without changing anything\" → <b>Billing Account Viewer</b>. \"Let developers create projects that are billed to the company\" → <b>Project Creator</b> + <b>Billing Account User</b>.",
    "Budgets <b>alert</b>, they don't <b>cap</b>. To automatically stop spending, use budget → Pub/Sub → Cloud Run function.",
    "\"Analyze costs by team or label with SQL / dashboards\" → <b>billing export to BigQuery</b>, plus <b>labels</b> on resources (for example <code>team=payments</code>).",
    "\"Restrict which regions resources can be created in\" → Organization Policy <code>gcp.resourceLocations</code>, not IAM.",
  ],
  lab: {
    title: "Create a project, link billing and set a budget",
    goal: "Build a clean project for the rest of your labs, with a safety budget alert.",
    cost: "Free",
    time: "25 min",
    steps: [
      { t: "In Cloud Shell, create a project. Use your own unique suffix:", c: "export PROJECT_ID=ace-lab-$RANDOM\ngcloud projects create $PROJECT_ID --name=\"ACE Lab\"\necho $PROJECT_ID" },
      { t: "Find your billing account and link it:", c: "gcloud billing accounts list\ngcloud billing projects link $PROJECT_ID --billing-account=YOUR_BILLING_ID" },
      { t: "Make it your default project and enable the APIs you'll need later:", c: "gcloud config set project $PROJECT_ID\ngcloud services enable compute.googleapis.com container.googleapis.com run.googleapis.com sqladmin.googleapis.com" },
      { t: "In the Console, go to <b>Billing → Budgets &amp; alerts → Create budget</b>. Scope it to your project, set an amount (for example US$10) and thresholds at 50%, 90% and 100%." },
      { t: "Look at <b>IAM &amp; Admin → Quotas &amp; system limits</b>. Search for \"CPUs\" to see your regional vCPU quota." },
      { t: "Check the hierarchy: open <b>IAM &amp; Admin → Manage resources</b> and see where your project sits." },
    ],
  },
  quiz: [
    { q: "Your finance team needs to view Google Cloud costs for all projects but must not change anything. Which role should you grant them?", o: ["Billing Account Administrator", "Billing Account Viewer on the billing account", "Project Viewer on every project", "Owner on the organization"], a: 1, e: "Billing Account Viewer lets them see spending and invoices for every project linked to that billing account, with no ability to change anything (least privilege)." },
    { q: "You set a budget of $1,000 with an alert at 100%. Spending reaches $1,000. What happens?", o: ["All resources are stopped automatically", "Billing is disabled automatically", "Alert emails are sent, but resources keep running and costs continue", "The project is deleted"], a: 2, e: "Budgets only send notifications. To take action automatically, route budget alerts to Pub/Sub and trigger a function." },
    { q: "Developers should be able to create new projects billed to the company billing account. Which roles do they need? (Choose 2)", o: ["Project Creator on the organization or folder", "Billing Account User on the billing account", "Billing Account Administrator", "Organization Administrator"], a: [0, 1], e: "Project Creator lets them create projects. Billing Account User lets them link those projects to the billing account. Admin roles would be more than they need." },
    { q: "Company policy says resources may only be created in EU regions. What is the best way to enforce this across all projects?", o: ["Tell developers to use EU regions", "Use an Organization Policy with the resource locations constraint at the org level", "Create a custom IAM role without the create permission", "Delete non-EU resources each week"], a: 1, e: "The gcp.resourceLocations Organization Policy constraint blocks resources in non-allowed locations, whoever creates them. Setting it at the org level means every project inherits it." },
    { q: "Which project identifier is globally unique and can never be changed?", o: ["Project name", "Project ID", "Project label", "Billing account ID"], a: 1, e: "The project ID is chosen at creation, is globally unique and is permanent. The name can be changed. The project number is assigned by Google." },
    { q: "Management wants a monthly dashboard of costs broken down by team, using SQL. What should you do?", o: ["Download the PDF invoice", "Label resources by team and enable billing export to BigQuery", "Create one billing account per team", "Use Cloud Monitoring uptime checks"], a: 1, e: "Labels attach team metadata to resources. Billing export to BigQuery lets you query costs by label and build dashboards, for example in Looker Studio." },
  ],
});

ACE.modules.push({
  id: "tools",
  short: "Console, Shell & gcloud",
  title: "Working with Google Cloud: Console, Cloud Shell & gcloud CLI",
  icon: "⌨️",
  domains: [1, 3],
  summary: "The tools you'll use every day, and how gcloud commands are built so you can guess them on the exam.",
  analogy: { emoji: "🚗", text: "The <b>Console</b> is driving an automatic car: easy and visual. <b>gcloud</b> is driving a manual: more control, faster once you learn it, and you can <b>script</b> it. Both drive the same car, which is the <b>Google Cloud APIs</b>." },
  diagram: "gcloud",
  lessons: [
    { t: "The four ways in", h: `
      <ul>
        <li><b>Cloud Console</b>: web UI. Good for exploring and one-off tasks.</li>
        <li><b>Cloud Shell</b>: browser terminal on a small temporary VM. You're already logged in. It has gcloud, kubectl, terraform, docker, git, Python and Node, plus a code editor and <b>5 GB of persistent home directory</b>. Sessions end after inactivity, but files in $HOME stay.</li>
        <li><b>Google Cloud CLI (gcloud)</b>: install it on your machine, then run <code>gcloud init</code>.</li>
        <li><b>Client libraries / REST APIs</b>: used from application code.</li>
      </ul>
      <p>Mobile: the <b>Google Cloud app</b> lets you check status, billing and alerts, and stop or start VMs from your phone.</p>` },
    { t: "How a gcloud command is built", h: `
      <p>Almost every command follows this pattern:</p>
      <pre style="background:#0f172a;color:#e2e8f0;padding:12px;border-radius:10px">gcloud [GROUP] [SUBGROUP] [RESOURCE] [ACTION] [NAME] --flags
gcloud compute   instances   create   web-1  --zone=us-central1-a
gcloud container clusters    get-credentials my-cluster --region=us-central1
gcloud iam service-accounts  create  app-sa</pre>
      <ul>
        <li>Common actions: <code>create</code>, <code>list</code>, <code>describe</code>, <code>update</code>, <code>delete</code>.</li>
        <li>Release tracks: <code>gcloud alpha ...</code>, <code>gcloud beta ...</code> for preview features.</li>
        <li>Help: <code>gcloud compute instances create --help</code> or <code>gcloud help compute</code>.</li>
        <li>Output: <code>--format=json|yaml|table|value(...)</code>. Filter: <code>--filter="status=RUNNING"</code>.</li>
      </ul>` },
    { t: "Configurations: switching projects quickly", h: `
      <p>A <b>configuration</b> is a named set of properties: account, project, region and zone.</p>
      <ul>
        <li><code>gcloud config configurations create prod</code> creates and activates a config.</li>
        <li><code>gcloud config set project payments-prod</code> sets a property in the active config.</li>
        <li><code>gcloud config configurations activate dev</code> switches config.</li>
        <li><code>gcloud config configurations list</code> lists them all.</li>
        <li>Or override per command: <code>--project=xyz</code>.</li>
      </ul>
      <div class="note">Authentication: <code>gcloud auth login</code> = log in <i>gcloud</i> as you. <code>gcloud auth application-default login</code> = give <i>your local code</i> credentials (Application Default Credentials).</div>` },
    { t: "Other command-line tools", h: `
      <table>
        <tr><th>Tool</th><th>Used for</th></tr>
        <tr><td><code>gcloud storage</code> (new) / <code>gsutil</code> (legacy)</td><td>Cloud Storage buckets & objects</td></tr>
        <tr><td><code>bq</code></td><td>BigQuery datasets, tables and queries</td></tr>
        <tr><td><code>kubectl</code></td><td>Kubernetes objects inside a GKE cluster (pods, deployments, services)</td></tr>
        <tr><td><code>cbt</code></td><td>Bigtable</td></tr>
        <tr><td><code>terraform</code></td><td>Infrastructure as Code</td></tr>
      </table>
      <p><b>Remember:</b> <code>gcloud container clusters ...</code> manages the <i>cluster itself</i> (create, resize, upgrade). <code>kubectl</code> manages <i>what runs inside</i> it.</p>` },
  ],
  commands: [
    ["gcloud init", "First-time setup: log in, choose a project, and set a default region and zone."],
    ["gcloud config configurations create dev", "Create a new named configuration (and activate it)."],
    ["gcloud config configurations activate prod", "Switch to the prod configuration."],
    ["gcloud compute instances list --format=\"table(name,zone,status)\" --filter=\"status=RUNNING\"", "Format and filter output."],
    ["gcloud compute instances describe web-1 --zone=us-central1-a --format=\"value(networkInterfaces[0].networkIP)\"", "Pull out a single value, which is great in scripts."],
    ["gcloud components list", "See installed gcloud components (on a local install)."],
    ["gcloud compute instances create --help", "Full help for any command."],
  ],
  tips: [
    "Exam questions often show 4 commands and ask which one works. Check the <b>group</b> (compute, container, iam, storage…), the <b>resource</b> and the <b>action</b>. Made-up verbs like <code>gcloud vm start</code> are wrong.",
    "\"Work in multiple projects from the CLI and switch between them easily\" → <b>gcloud configurations</b>.",
    "Cloud Shell's home directory is persistent (5 GB). Files saved outside $HOME are lost when the session ends.",
  ],
  lab: {
    title: "Master gcloud configurations, formats and filters",
    goal: "Create dev and prod configurations, switch between them, and practise output formatting.",
    cost: "Free",
    time: "25 min",
    steps: [
      { t: "See your current configuration:", c: "gcloud config configurations list" },
      { t: "Create a <b>dev</b> configuration pointing to your lab project:", c: "gcloud config configurations create dev\ngcloud config set account $(gcloud auth list --filter=status:ACTIVE --format='value(account)')\ngcloud config set project $PROJECT_ID\ngcloud config set compute/region us-central1" },
      { t: "Switch back to the default one, then back to dev:", c: "gcloud config configurations activate default\ngcloud config configurations activate dev" },
      { t: "Practise formats. Output as JSON, then a table, then just values:", c: "gcloud compute zones list --limit=3 --format=json\ngcloud compute zones list --filter=\"name~^asia\" --format=\"table(name,region.basename(),status)\"\ngcloud compute zones list --format=\"value(name)\" --limit=5" },
      { t: "Explore help. Find the flag to create a VM <b>without</b> an external IP:", c: "gcloud compute instances create --help | grep -i -A3 \"no-address\"" },
      { t: "Open the <b>Cloud Shell Editor</b> (Open Editor button), create a file <code>~/notes.md</code> and write down 3 commands you learned. It will still be there tomorrow." },
    ],
  },
  quiz: [
    { q: "You manage dev and prod projects and want to switch your gcloud CLI context between them quickly, each with its own default region. What should you use?", o: ["Edit ~/.bashrc each time", "Create two gcloud configurations and activate the one you need", "Use two different Google accounts", "Use Cloud Shell for prod and a laptop for dev"], a: 1, e: "Named gcloud configurations store project, account, region and zone. 'gcloud config configurations activate NAME' switches between them." },
    { q: "Which tool should you use to create a Deployment inside a GKE cluster?", o: ["gcloud container clusters create", "kubectl", "bq", "gcloud compute instances create"], a: 1, e: "kubectl manages Kubernetes objects inside a cluster. gcloud container manages the cluster resource itself." },
    { q: "What is true about Cloud Shell?", o: ["It's a paid VM that runs 24/7", "It has 5 GB of persistent storage in your home directory and comes with gcloud preinstalled", "It can only be used for Cloud Storage", "It needs you to install the SDK first"], a: 1, e: "Cloud Shell is free and temporary, but $HOME (5 GB) persists. gcloud, kubectl, terraform and more are preinstalled, and you're already authenticated." },
    { q: "A local Python script using Google client libraries needs your user credentials for development. Which command should you run?", o: ["gcloud auth login", "gcloud auth application-default login", "gcloud init --python", "gcloud iam keys create"], a: 1, e: "'application-default login' creates Application Default Credentials that client libraries pick up automatically. 'gcloud auth login' only authenticates the gcloud CLI." },
    { q: "Which command correctly lists only RUNNING VM names?", o: ["gcloud compute instances list --filter=\"status=RUNNING\" --format=\"value(name)\"", "gcloud vm list --running", "gcloud compute list instances --state running", "kubectl get vms"], a: 0, e: "--filter and --format work on gcloud list commands. The pattern is gcloud compute instances list." },
  ],
});

ACE.modules.push({
  id: "iam",
  short: "IAM",
  title: "Identity & Access Management (IAM)",
  icon: "🔐",
  domains: [4],
  summary: "Who can do what on which resource: principals, roles, policies, inheritance and least privilege.",
  analogy: { emoji: "🎫", text: "IAM works like <b>access cards in an office</b>. The <b>principal</b> is the person holding the card. The <b>role</b> is the card type, such as \"Visitor\", \"Engineer\" or \"Facilities\". Each card type opens a set of doors (<b>permissions</b>). The <b>resource</b> is the building or floor where the card works. A card that works for the whole building (org level) also works on every floor below it." },
  diagram: "iam",
  lessons: [
    { t: "Principals (WHO)", h: `
      <ul>
        <li><b>Google account</b>: a person, for example <code>user:alice@example.com</code>.</li>
        <li><b>Google group</b>: <code>group:devs@example.com</code>. <b>Best practice: grant roles to groups.</b> When people join or leave, you only change the group membership.</li>
        <li><b>Service account</b>: an identity for applications (Module 5).</li>
        <li><b>Google Workspace / Cloud Identity domain</b>: <code>domain:example.com</code> (everyone in the domain).</li>
        <li><code>allUsers</code> (anyone on the internet) and <code>allAuthenticatedUsers</code> (any Google account). Be careful: these make things public!</li>
      </ul>
      <p>Identities are managed in <b>Cloud Identity</b> or <b>Google Workspace</b>, not inside IAM. To sync users from Microsoft Active Directory, use <b>Google Cloud Directory Sync (GCDS)</b>. For single sign-on, set up SAML SSO with your identity provider.</p>` },
    { t: "Roles (WHAT)", h: `
      <table>
        <tr><th>Type</th><th>Examples</th><th>Use?</th></tr>
        <tr><td><b>Basic</b></td><td>Owner, Editor, Viewer (and Browser)</td><td>Avoid in production. Thousands of permissions.</td></tr>
        <tr><td><b>Predefined</b></td><td><code>roles/compute.instanceAdmin.v1</code>, <code>roles/storage.objectViewer</code>, <code>roles/container.developer</code></td><td>✅ Preferred. Maintained by Google.</td></tr>
        <tr><td><b>Custom</b></td><td><code>projects/my-proj/roles/vmRestarter</code></td><td>When no predefined role fits least privilege. You maintain it. Created at the org or project level (not folders).</td></tr>
      </table>
      <p>Viewer = read only. Editor = Viewer + modify resources. Owner = Editor + manage IAM and billing for the project.</p>` },
    { t: "Allow policies, inheritance & conditions", h: `
      <ul>
        <li>An <b>allow policy</b> is attached to a resource (org, folder, project or some individual resources). It contains <b>bindings</b>: <i>role → list of members</i>.</li>
        <li><b>Inheritance</b>: effective policy = this resource's policy ∪ all its ancestors' policies. A role granted at the org level <b>cannot be removed</b> at the project level with allow policies.</li>
        <li><b>IAM Conditions</b>: grant access only under certain conditions, for example only until a date (temporary access), only for resources whose name starts with <code>dev-</code>, or only during working hours.</li>
        <li><b>Deny policies</b>: explicitly block certain permissions for certain principals, even if a role allows them. Deny is checked before allow.</li>
      </ul>` },
    { t: "Best practices & troubleshooting", h: `
      <ul>
        <li><b>Least privilege</b>: give only the permissions needed, at the lowest level needed.</li>
        <li>Grant to <b>groups</b>. Use separate projects for prod and dev.</li>
        <li><b>Separation of duties</b>: for example, the person who deploys code is not the person who manages IAM.</li>
        <li>Review access with <b>IAM Recommender</b>, which suggests removing permissions that haven't been used in 90 days.</li>
        <li>Debug "why can't Bob access X?" with <b>Policy Troubleshooter</b>. Find "who can access X?" with <b>Policy Analyzer</b>.</li>
        <li>Audit "who changed IAM?" in <b>Cloud Audit Logs</b> (Admin Activity).</li>
      </ul>` },
  ],
  commands: [
    ["gcloud projects get-iam-policy $PROJECT_ID", "Show the project's allow policy (all bindings)."],
    ["gcloud projects add-iam-policy-binding $PROJECT_ID --member=\"group:devs@example.com\" --role=\"roles/compute.instanceAdmin.v1\"", "Grant a role to a group on a project."],
    ["gcloud projects remove-iam-policy-binding $PROJECT_ID --member=\"user:bob@example.com\" --role=\"roles/editor\"", "Remove a binding."],
    ["gcloud iam roles describe roles/storage.objectViewer", "See which permissions a predefined role contains."],
    ["gcloud iam roles create vmRestarter --project=$PROJECT_ID --title=\"VM Restarter\" --permissions=compute.instances.get,compute.instances.list,compute.instances.reset --stage=GA", "Create a custom role."],
    ["gcloud storage buckets add-iam-policy-binding gs://my-bucket --member=\"user:alice@example.com\" --role=\"roles/storage.objectViewer\"", "Grant a role on a single bucket instead of the whole project."],
  ],
  tips: [
    "Answers using <b>basic roles (Owner/Editor)</b> are almost always wrong when a narrower predefined role exists. The exam rewards <b>least privilege</b>.",
    "\"Many users need the same access\" → put them in a <b>Google group</b> and grant the role to the group.",
    "\"Give a contractor access for 30 days only\" → <b>IAM Conditions</b> with an expiry time.",
    "\"Access is inherited from the folder, and you want to remove it for one project\" → you can't with allow policies. Move the project, change the folder binding, or use a <b>deny policy</b>.",
    "\"Sync users from on-premises Active Directory\" → <b>Google Cloud Directory Sync</b> (and SAML SSO).",
  ],
  lab: {
    title: "Explore roles, grant access, and build a custom role",
    goal: "See the difference between basic, predefined and custom roles, and manage bindings with gcloud.",
    cost: "Free",
    time: "30 min",
    steps: [
      { t: "View your project's current IAM policy. Find yourself as <code>roles/owner</code>:", c: "gcloud projects get-iam-policy $PROJECT_ID --format=yaml" },
      { t: "Compare the size of a basic role and a predefined role:", c: "gcloud iam roles describe roles/editor --format=\"value(includedPermissions)\" | tr ';' '\\n' | wc -l\ngcloud iam roles describe roles/storage.objectViewer" },
      { t: "Create a custom role that can only list and restart VMs:", c: "gcloud iam roles create vmRestarter --project=$PROJECT_ID \\\n  --title=\"VM Restarter\" \\\n  --permissions=compute.instances.get,compute.instances.list,compute.instances.reset \\\n  --stage=GA" },
      { t: "Create a test service account and grant it the custom role. This shows the add-binding pattern:", c: "gcloud iam service-accounts create iam-lab-sa\ngcloud projects add-iam-policy-binding $PROJECT_ID \\\n  --member=\"serviceAccount:iam-lab-sa@$PROJECT_ID.iam.gserviceaccount.com\" \\\n  --role=\"projects/$PROJECT_ID/roles/vmRestarter\"" },
      { t: "In the Console, open <b>IAM &amp; Admin → IAM</b>, find the SA, and click <b>Edit</b> to see the custom role. Then open <b>Policy Troubleshooter</b> and check whether iam-lab-sa has <code>compute.instances.delete</code> (it should say <i>No</i>)." },
      { t: "Remove the binding:", c: "gcloud projects remove-iam-policy-binding $PROJECT_ID \\\n  --member=\"serviceAccount:iam-lab-sa@$PROJECT_ID.iam.gserviceaccount.com\" \\\n  --role=\"projects/$PROJECT_ID/roles/vmRestarter\"" },
    ],
    cleanup: "gcloud iam service-accounts delete iam-lab-sa@$PROJECT_ID.iam.gserviceaccount.com --quiet\ngcloud iam roles delete vmRestarter --project=$PROJECT_ID",
  },
  quiz: [
    { q: "A team of 15 data analysts needs read-only access to BigQuery datasets in one project. People join and leave often. What should you do?", o: ["Grant roles/bigquery.dataViewer to each analyst", "Create a Google group, add the analysts, and grant roles/bigquery.dataViewer to the group on the project", "Grant Viewer on the organization", "Share a service account key with the team"], a: 1, e: "Granting to a group makes onboarding and offboarding a membership change. dataViewer is the least-privilege predefined role for reading data." },
    { q: "Operators should only be able to restart (reset) VMs, not create or delete them. No predefined role fits exactly. What should you do?", o: ["Grant Compute Admin", "Grant Editor", "Create a custom role with compute.instances.get, list and reset", "Grant Compute Viewer"], a: 2, e: "When no predefined role matches least privilege, create a custom role with only the permissions needed." },
    { q: "Alice has roles/storage.admin granted on the Engineering folder. You remove her binding from project eng-dev (inside that folder), but she can still manage buckets there. Why?", o: ["IAM changes take 24 hours", "Roles granted on a parent folder are inherited and can't be removed at the child level", "Storage ignores IAM", "She is using a service account"], a: 1, e: "Effective policy is the union of the resource's and its ancestors' policies. Remove the folder-level binding, or use a deny policy." },
    { q: "An external auditor needs read access to your project for 2 weeks only. What is the BEST approach?", o: ["Grant Viewer and set a calendar reminder to remove it", "Grant a viewer role with an IAM Condition that expires after 2 weeks", "Create a custom role with an expiry", "Give them Owner"], a: 1, e: "IAM Conditions support time-based expiry, so access ends automatically. No one has to remember to remove it." },
    { q: "A user reports 'Permission denied' when starting a VM. Which tool shows why the access is denied?", o: ["Policy Troubleshooter", "Cloud Billing reports", "VPC Flow Logs", "Cloud Trace"], a: 0, e: "Policy Troubleshooter checks whether a principal has a permission on a resource and shows which bindings (or missing bindings) explain the result." },
    { q: "Which of these is a predefined role?", o: ["roles/owner", "roles/compute.networkAdmin", "projects/acme/roles/netReader", "roles/editor"], a: 1, e: "roles/owner and roles/editor are basic roles. projects/.../roles/... is a custom role. roles/compute.networkAdmin is predefined." },
  ],
});

ACE.modules.push({
  id: "service-accounts",
  short: "Service Accounts & Security",
  title: "Service Accounts, Secrets & Encryption",
  icon: "🤖",
  domains: [4],
  summary: "How apps securely prove who they are, why keys are dangerous, and how Google encrypts your data.",
  analogy: { emoji: "🏷️", text: "A <b>service account</b> is like a <b>staff ID badge for a robot</b> that works in your office. The robot (your app) wears the badge, and the doors check the badge, not a password. Downloading a <b>key file</b> is like photocopying the badge. If the copy is lost, anyone can walk in. <b>Impersonation</b> is when a manager briefly borrows the robot's badge (with permission), and every use is logged." },
  diagram: "sa",
  lessons: [
    { t: "Types of service accounts", h: `
      <ul>
        <li><b>User-managed SAs</b>: you create them, for example <code>app-sa@PROJECT_ID.iam.gserviceaccount.com</code>. ✅ Use one per application, with least-privilege roles.</li>
        <li><b>Default service accounts</b>: created when you enable some APIs, for example the <b>Compute Engine default SA</b> <code>PROJECT_NUMBER-compute@developer.gserviceaccount.com</code>. It is often granted the broad <b>Editor</b> role. Avoid it in production.</li>
        <li><b>Service agents</b> (Google-managed): Google uses them to act on your behalf, for example the GKE or Cloud Build service agent. Don't delete their roles.</li>
      </ul>` },
    { t: "A service account is both an identity and a resource", h: `
      <p>As an <b>identity</b>, you grant the SA roles on resources (for example storage.objectViewer on a bucket).</p>
      <p>As a <b>resource</b>, you control <i>who can use</i> the SA:</p>
      <table>
        <tr><th>Role on the SA</th><th>Allows</th></tr>
        <tr><td><b>Service Account User</b> (<code>roles/iam.serviceAccountUser</code>)</td><td>Attach the SA to a VM, Cloud Run service or other resource (act as it through that resource)</td></tr>
        <tr><td><b>Service Account Token Creator</b></td><td><b>Impersonate</b> the SA: create short-lived tokens for it</td></tr>
        <tr><td>Service Account Admin</td><td>Create, update and delete SAs</td></tr>
        <tr><td>Service Account Key Admin</td><td>Manage keys</td></tr>
      </table>
      <div class="warn">Anyone with Service Account User on a powerful SA can effectively gain that SA's permissions by attaching it to a VM they create. Grant it carefully.</div>` },
    { t: "Authenticating workloads — from best to worst", h: `
      <ol>
        <li><b>Attached SA</b> (on a VM, Cloud Run, GKE…): tokens come automatically from the metadata server. ✅</li>
        <li><b>Workload Identity Federation for GKE</b>: a Kubernetes service account is mapped to an IAM SA. ✅</li>
        <li><b>Workload Identity Federation</b>: workloads on AWS, Azure, GitHub Actions or on-premises (OIDC/SAML) exchange their own credentials for short-lived Google tokens. No keys. ✅</li>
        <li><b>Impersonation</b>: a human or another SA with Token Creator gets short-lived tokens. Example: <code>gcloud storage ls --impersonate-service-account=SA</code>. ✅</li>
        <li><b>Service account keys</b> (JSON): last resort. Rotate them, store them in Secret Manager, and block creation with an Org Policy if possible. ⚠️</li>
      </ol>
      <p><b>Access scopes</b> (legacy) also limit what an attached SA can do on a VM. Modern best practice: set scope to <code>cloud-platform</code> and control access with IAM roles.</p>` },
    { t: "Secrets & encryption", h: `
      <ul>
        <li><b>Secret Manager</b>: store API keys, passwords and certificates. Secrets are versioned, controlled by IAM (<code>roles/secretmanager.secretAccessor</code>) and audited. Never put secrets in code or env files in Git.</li>
        <li><b>Encryption at rest is ON by default</b> for all data, using Google-managed keys. You don't need to do anything.</li>
        <li><b>CMEK</b> (Customer-Managed Encryption Keys): you create and control the key in <b>Cloud KMS</b> (rotation, disabling, destroying). Google uses it to encrypt your data. Used for compliance.</li>
        <li><b>CSEK</b> (Customer-Supplied Encryption Keys): you supply the raw key with each request. Google doesn't store it. Only for Compute Engine disks and Cloud Storage. If you lose the key, you lose the data.</li>
        <li>In transit: traffic is encrypted between Google data centers, and HTTPS is used for APIs.</li>
      </ul>` },
  ],
  commands: [
    ["gcloud iam service-accounts create app-sa --display-name=\"App service account\"", "Create a user-managed service account."],
    ["gcloud projects add-iam-policy-binding $PROJECT_ID --member=\"serviceAccount:app-sa@$PROJECT_ID.iam.gserviceaccount.com\" --role=\"roles/storage.objectViewer\"", "Grant the SA a role (the SA as an identity)."],
    ["gcloud iam service-accounts add-iam-policy-binding app-sa@$PROJECT_ID.iam.gserviceaccount.com --member=\"user:you@example.com\" --role=\"roles/iam.serviceAccountTokenCreator\"", "Let a user impersonate the SA (the SA as a resource)."],
    ["gcloud compute instances create vm1 --service-account=app-sa@$PROJECT_ID.iam.gserviceaccount.com --scopes=cloud-platform", "Attach the SA to a VM."],
    ["gcloud storage ls --impersonate-service-account=app-sa@$PROJECT_ID.iam.gserviceaccount.com", "Run a command as the SA, without any key."],
    ["echo -n \"s3cr3t\" | gcloud secrets create db-password --data-file=-", "Store a secret in Secret Manager."],
    ["gcloud secrets versions access latest --secret=db-password", "Read the latest version of a secret."],
  ],
  tips: [
    "\"App on a VM needs to read a bucket — most secure way?\" → create a <b>dedicated SA</b> with <b>Storage Object Viewer</b>, attach it to the VM. Not keys, not the default SA with Editor.",
    "\"GitHub Actions / AWS workload must call Google APIs without storing keys\" → <b>Workload Identity Federation</b>.",
    "\"Developer must test with the SA's permissions\" → grant <b>Service Account Token Creator</b> and use <b>impersonation</b>.",
    "\"Company must control and rotate the encryption keys\" → <b>CMEK with Cloud KMS</b>. \"Google must never hold the key\" → <b>CSEK</b>.",
    "\"Store database passwords securely\" → <b>Secret Manager</b>.",
  ],
  lab: {
    title: "Key-less access with impersonation + Secret Manager",
    goal: "Create a least-privilege SA, use it without any key file, and store a secret.",
    cost: "Free (a few cents at most)",
    time: "30 min",
    steps: [
      { t: "Create a bucket with a test file:", c: "export BUCKET=gs://$PROJECT_ID-sa-lab\ngcloud storage buckets create $BUCKET --location=us-central1\necho \"hello from GCS\" > hello.txt && gcloud storage cp hello.txt $BUCKET" },
      { t: "Create a service account:", c: "gcloud services enable iam.googleapis.com iamcredentials.googleapis.com\ngcloud iam service-accounts create reader-sa --display-name=\"Bucket reader\"\nexport SA=reader-sa@$PROJECT_ID.iam.gserviceaccount.com" },
      { t: "Give the SA read access on <b>this bucket only</b>:", c: "gcloud storage buckets add-iam-policy-binding $BUCKET \\\n  --member=\"serviceAccount:$SA\" --role=\"roles/storage.objectViewer\"" },
      { t: "Let yourself impersonate the SA:", c: "gcloud iam service-accounts add-iam-policy-binding $SA \\\n  --member=\"user:$(gcloud config get-value account)\" \\\n  --role=\"roles/iam.serviceAccountTokenCreator\"" },
      { t: "Read the bucket as the SA. Then try to delete the file, which should FAIL (403) because the SA can only read. It can take 1–2 minutes for IAM changes to apply.", c: "gcloud storage cat $BUCKET/hello.txt --impersonate-service-account=$SA\ngcloud storage rm $BUCKET/hello.txt --impersonate-service-account=$SA" },
      { t: "Store and read a secret:", c: "gcloud services enable secretmanager.googleapis.com\necho -n \"SuperSecret123\" | gcloud secrets create db-password --data-file=-\ngcloud secrets versions access latest --secret=db-password" },
      { t: "In the Console, open <b>Logging → Logs Explorer</b> and search for <code>protoPayload.authenticationInfo.principalEmail</code>. You'll see actions recorded as the SA, with you as the delegating user." },
    ],
    cleanup: "gcloud storage rm -r $BUCKET\ngcloud secrets delete db-password --quiet\ngcloud iam service-accounts delete $SA --quiet",
  },
  quiz: [
    { q: "An application on a Compute Engine VM must upload files to a Cloud Storage bucket. What is the MOST secure way to give it access?", o: ["Create a SA key and store it on the VM", "Use the Compute Engine default SA with Editor", "Create a dedicated SA with roles/storage.objectCreator on the bucket and attach it to the VM", "Make the bucket public"], a: 2, e: "A dedicated, attached SA with a least-privilege role gets automatic short-lived credentials. There are no keys to leak and no broad Editor role." },
    { q: "Your CI/CD pipeline runs in GitHub Actions and must deploy to Google Cloud. Security forbids long-lived keys. What should you use?", o: ["A SA key stored as a GitHub secret", "Workload Identity Federation with GitHub's OIDC provider", "Your personal credentials", "An API key"], a: 1, e: "Workload Identity Federation lets external workloads exchange their own identity tokens for short-lived Google credentials, with no SA keys." },
    { q: "A developer wants to test locally using exactly the permissions of the app's service account, without downloading a key. What should you grant?", o: ["roles/iam.serviceAccountKeyAdmin", "roles/iam.serviceAccountTokenCreator on that SA", "roles/owner", "roles/iam.serviceAccountAdmin"], a: 1, e: "Token Creator allows impersonation, which issues short-lived tokens for the SA. The developer then uses --impersonate-service-account." },
    { q: "A user needs to create VMs that run as service account 'app-sa'. Besides Compute Instance Admin, which role is needed on app-sa?", o: ["Service Account User", "Service Account Admin", "Security Reviewer", "Viewer"], a: 0, e: "Attaching a SA to a resource requires roles/iam.serviceAccountUser on that service account." },
    { q: "Compliance requires that your company can rotate and revoke the keys used to encrypt BigQuery and Cloud Storage data. What should you use?", o: ["Default Google-managed encryption", "Customer-managed encryption keys (CMEK) in Cloud KMS", "Secret Manager", "Encrypt files in the application before upload"], a: 1, e: "CMEK puts the key in Cloud KMS under your control (rotation, disabling, destroying) while Google services still handle encryption for you." },
    { q: "Where should an application's database password be stored?", o: ["In the source code", "In a VM metadata startup script", "In Secret Manager, with access granted to the app's SA", "In a public bucket"], a: 2, e: "Secret Manager provides versioning, IAM access control (secretAccessor) and audit logging for secrets." },
  ],
});
