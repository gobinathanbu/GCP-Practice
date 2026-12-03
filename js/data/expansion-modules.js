/* Two extra modules: IT basics (first) and AI & developer tools (last) */
ACE.modules.unshift({
  id: "it-basics", short: "Start Here: IT Basics", title: "Start Here: Computers, Networks & Linux for Beginners", icon: "🌱", domains: [1],
  summary: "No background needed. Learn the few IT ideas that every Google Cloud lesson depends on.",
  analogy: { emoji: "🍽️", text: "A website is like a <b>restaurant</b>. You are the customer (<b>client</b>). The waiter carries your order (<b>request</b>) to the kitchen (<b>server</b>), which takes ingredients from the store room (<b>database</b>). The street address is the <b>IP address</b>, the numbered doors are <b>ports</b>, and the guard is the <b>firewall</b>." },
  diagram: "basics",
  lessons: [
    { t: "The parts of a computer, and their cloud names", h: `
      <table><tr><th>Part</th><th>What it does</th><th>In Google Cloud</th></tr>
      <tr><td>CPU</td><td>Does the thinking</td><td>vCPU, chosen by machine type</td></tr>
      <tr><td>Memory (RAM)</td><td>Short-term desk space; empty after power off</td><td>GB of memory, chosen by machine type</td></tr>
      <tr><td>Disk</td><td>Long-term cupboard; keeps data</td><td>Persistent Disk, Hyperdisk</td></tr>
      <tr><td>Operating system</td><td>Runs the machine (Linux, Windows)</td><td>Image</td></tr>
      <tr><td>Network card</td><td>Talks to other computers</td><td>Network interface in a VPC</td></tr></table>
      <p>A <b>virtual machine (VM)</b> is a pretend computer running inside a big real one. A <b>container</b> is lighter: just your app and what it needs, sharing the host's operating system.</p>` },
    { t: "IP addresses and CIDR, made visual", h: `
      <p>An IPv4 address such as <code>10.0.1.5</code> is 32 bits. The number after the slash says how many bits are <b>fixed</b> (blue). The rest (green) are free for your machines. <b>Bigger slash number = smaller network.</b></p>
      <div class="note"><input type="range" min="8" max="29" value="24" style="width:100%" oninput="cidrCalc(this.value)" aria-label="Prefix length"/>
      <div id="cidrBits"><span class="muted">Move the slider to see the bits.</span></div><div id="cidrOut" style="margin-top:8px"><b>10.0.0.0/24</b> = 256 addresses, 252 usable in a Google Cloud subnet</div></div>
      <ul><li>Each step down in the slash number <b>doubles</b> the size: /24 = 256, /23 = 512, /22 = 1,024.</li>
      <li><b>Private ranges</b> (inside networks only): <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>.</li>
      <li><code>0.0.0.0/0</code> means <b>everyone</b>. A <code>/32</code> means exactly one address.</li></ul>` },
    { t: "Ports, protocols and DNS", h: `
      <table><tr><th>Port</th><th>Used for</th></tr><tr><td>22</td><td>SSH (log in to Linux)</td></tr><tr><td>3389</td><td>RDP (log in to Windows)</td></tr><tr><td>80 / 443</td><td>HTTP / HTTPS (websites)</td></tr><tr><td>53</td><td>DNS</td></tr><tr><td>3306 / 5432</td><td>MySQL / PostgreSQL</td></tr></table>
      <ul><li><b>TCP</b> checks that everything arrives (web, SSH, databases). <b>UDP</b> is faster but doesn't check (games, voice).</li>
      <li><b>Ingress</b> = traffic coming in. <b>Egress</b> = traffic going out.</li>
      <li>DNS records: <b>A</b> = name to IPv4 address, <b>CNAME</b> = name to another name, <b>MX</b> = mail.</li></ul>` },
    { t: "Linux commands you need for the labs", h: `
      <table><tr><th>Command</th><th>Meaning</th></tr><tr><td><code>pwd</code>, <code>ls</code>, <code>cd folder</code></td><td>Where am I, what is here, go there</td></tr><tr><td><code>cat file</code></td><td>Show a file</td></tr><tr><td><code>nano file</code></td><td>Edit a file (Ctrl+O saves, Ctrl+X exits)</td></tr><tr><td><code>export NAME=value</code></td><td>Remember a value as <code>$NAME</code> until this session ends</td></tr><tr><td><code>sudo command</code></td><td>Run as administrator</td></tr><tr><td><code>curl URL</code></td><td>Fetch a web address</td></tr><tr><td><code>a | grep word</code></td><td>Keep only lines containing the word</td></tr></table>
      <p>A <code>\\</code> at the end of a line means the command continues on the next line.</p>` },
    { t: "API, JSON, YAML and how to read exam questions", h: `
      <ul><li><b>API</b>: a menu of requests that one program can send to another. Everything in Google Cloud is an API.</li>
      <li><b>JSON</b> and <b>YAML</b>: text formats for settings. JSON uses braces; YAML uses indentation, so spaces matter.</li>
      <li><b>Latency</b>: how long one request takes. <b>Throughput</b>: how much work per second. <b>Availability</b>: how often it works.</li>
      <li><b>RPO</b>: how much data you can lose. <b>RTO</b>: how long you can be down.</li></ul>
      <div class="note"><b>Exam method:</b> (1) read the last sentence first, (2) underline the limit: cheapest, least effort, most secure, (3) remove answers that break it, (4) choose the simplest Google-managed answer left.</div>` },
  ],
  commands: [["pwd && ls -la", "Show where you are and every file here."], ["export NAME=gcp && echo $NAME", "Save a value and print it."], ["curl -I https://example.com", "Show only the response headers, including the status code."], ["nslookup example.com", "Ask DNS for the address of a name."]],
  tips: ["<b>/24 = 256 addresses.</b> Google Cloud reserves 4 in each primary subnet range, leaving 252.", "A firewall source of <code>0.0.0.0/0</code> on port 22 or 3389 is almost always a wrong answer.", "Low RPO means little data loss. Low RTO means fast recovery."],
  lab: { title: "Your first terminal session", goal: "Get comfortable typing commands. Nothing here can break anything.", cost: "Free", time: "25 min", steps: [
    { t: "Open <b>console.cloud.google.com</b>, sign in, and click the Cloud Shell icon <code>&gt;_</code>. No project yet? Do the first steps of the next module's lab, then come back. You can skip the key box above for this lab." },
    { t: "Look around and make a folder:", c: "pwd\nmkdir -p practice && cd practice\necho 'hello cloud' > note.txt\ncat note.txt" },
    { t: "Ask DNS for an address, then fetch a page's headers:", c: "nslookup example.com\ncurl -I https://example.com" },
    { t: "Run a tiny web server in the background, call it, then stop it:", c: "python3 -m http.server 8080 &\nsleep 1\ncurl localhost:8080\nkill %1" },
    { t: "Run your first container:", c: "docker run --rm hello-world" } ] },
  quiz: [
    { q: "How many addresses are in a /23 range?", o: ["512", "256", "1,024", "128"], a: 0, e: "32 − 23 = 9 free bits, and 2 to the power 9 is 512." },
    { q: "Which range is the largest?", o: ["10.0.0.0/24", "10.0.0.0/28", "10.0.0.0/16", "10.0.0.0/20"], a: 2, e: "The smaller the number after the slash, the larger the network." },
    { q: "Which port is used for SSH?", o: ["443", "3389", "80", "22"], a: 3, e: "SSH uses TCP port 22. RDP uses 3389." },
    { q: "A business can lose at most 5 minutes of data after a disaster. What does this describe?", o: ["RTO", "RPO", "Latency", "Throughput"], a: 1, e: "Recovery Point Objective is the maximum data loss, measured in time." },
    { q: "What does DNS do?", o: ["Blocks attacks", "Stores files", "Turns names into IP addresses", "Encrypts disks"], a: 2, e: "DNS is the phone book of the internet." },
    { q: "A request returns HTTP 403. What does it usually mean?", o: ["You are not allowed", "The page does not exist", "Everything worked", "The server crashed"], a: 0, e: "403 is Forbidden. In Google Cloud it often points to a missing IAM permission." },
  ],
});

ACE.modules.push({
  id: "ai-tools", short: "AI, GPUs & Dev Tools", title: "AI Agents, GPUs/TPUs, Notebooks & AI-Assisted Tools", icon: "🧠", domains: [3, 2],
  summary: "The newest part of the exam guide: where AI workloads run, which chip to choose, and the tools that help you work.",
  analogy: { emoji: "👩‍🍳", text: "A <b>CPU</b> is one excellent chef who can cook anything. A <b>GPU</b> is a hundred cooks chopping at the same time. A <b>TPU</b> is a machine built only for one kind of chopping, at huge scale. An <b>AI agent</b> is a head waiter who understands the request and then calls the right people to get it done." },
  diagram: "ai",
  lessons: [
    { t: "Agent Runtime and choosing where an agent runs", h: `
      <p><b>Agent Runtime on Gemini Enterprise Agent Platform</b> (formerly Vertex AI Agent Engine) is a fully managed place to deploy and scale AI agents. The platform also offers sessions, Memory Bank, code execution, and tracing and logging.</p>
      <table><tr><th>You need…</th><th>Choose</th></tr><tr><td>A managed home for an agent, with sessions and memory</td><td>Agent Runtime</td></tr><tr><td>An agent in your own container, with HTTP control</td><td>Cloud Run</td></tr><tr><td>Full Kubernetes control or your own GPU model serving</td><td>GKE</td></tr></table>
      <p>Deployment in short: write the agent (for example with Agent Development Kit), choose a project and region, give it a least-privilege identity, deploy, then check its logs and traces.</p>
      <div class="warn">This product was renamed recently. Follow the current deployment guide in Google's docs, because commands may change.</div>` },
    { t: "GPU or TPU?", h: `
      <table><tr><th></th><th>GPU</th><th>TPU</th></tr><tr><td>Best for</td><td>Flexible parallel work: ML, graphics, video, simulations</td><td>Large ML training and serving, mostly matrix maths</td></tr><tr><td>Clues</td><td>CUDA, custom GPU code, rendering</td><td>JAX, very large models, long training</td></tr><tr><td>Avoid when</td><td>A CPU is enough</td><td>You need CUDA, graphics or custom operations it doesn't support</td></tr></table>
      <ul><li>Accelerators exist only in <b>some zones</b> and need <b>quota</b>. Check both first.</li>
      <li>GPU VMs can't live-migrate, so the maintenance policy must be <b>TERMINATE</b>. Install GPU drivers.</li>
      <li>In GKE, add a GPU or TPU <b>node pool</b>, or request the accelerator in an Autopilot Pod.</li></ul>` },
    { t: "Notebooks and developer environments", h: `
      <ul><li><b>Agent Platform Workbench</b> (formerly Vertex AI Workbench): managed JupyterLab on a VM you can size. <b>Stop idle instances</b> or turn on idle shutdown to save money.</li>
      <li><b>BigQuery notebooks</b>: Python and SQL next to your BigQuery data.</li>
      <li><b>Cloud Workstations</b>: managed developer machines from a shared configuration. Good when code must not sit on laptops and everyone needs the same tools.</li>
      <li><b>Cloud Shell</b>: free and quick, but small and temporary.</li></ul>` },
    { t: "AI tools that help you plan and fix", h: `
      <table><tr><th>Tool</th><th>Use it to</th></tr><tr><td><b>Gemini Cloud Assist</b></td><td>Design, troubleshoot and optimise from the Console in plain language</td></tr><tr><td><b>Gemini CLI</b></td><td>Work with Gemini from your terminal</td></tr><tr><td><b>Google Antigravity</b></td><td>Develop software with AI agents in a coding environment</td></tr><tr><td><b>Application Design Center</b></td><td>Design and share application templates, built on Terraform components</td></tr></table>
      <div class="note"><b>Golden rule:</b> AI output can be wrong. Review the plan, check permissions and cost, and test before production. AI help never replaces least privilege.</div>` },
  ],
  commands: [["gcloud compute accelerator-types list --filter=\"zone:us-central1-a\"", "See which GPUs a zone offers."], ["gcloud compute instances create gpu-vm --zone=us-central1-a --machine-type=n1-standard-4 --accelerator=type=nvidia-tesla-t4,count=1 --maintenance-policy=TERMINATE", "Create a VM with a GPU attached. This costs real money and needs quota."], ["gcloud workbench instances list --location=us-central1-a", "List Workbench notebook instances."], ["gcloud workstations clusters list --region=us-central1", "List Cloud Workstations clusters."]],
  tips: ["<b>CUDA or rendering → GPU.</b> Very large matrix-heavy ML with JAX → <b>TPU</b>.", "GPU VM won't create? Check <b>quota</b>, <b>zone availability</b> and <b>maintenance policy TERMINATE</b>.", "\"Managed runtime for an AI agent\" → <b>Agent Runtime</b>.", "\"Same secure dev setup for everyone, no code on laptops\" → <b>Cloud Workstations</b>."],
  lab: { title: "Explore AI hardware and your own resources safely", goal: "Look without creating anything expensive.", cost: "Free: these steps only read information", time: "20 min", steps: [
    { t: "List GPUs in one zone, then in another. Notice they differ:", c: "gcloud compute accelerator-types list --filter=\"zone:us-central1-a\"\ngcloud compute accelerator-types list --filter=\"zone:asia-south1-a\"" },
    { t: "Open <b>IAM &amp; Admin → Quotas</b> and search for <b>GPUs (all regions)</b>. New projects often have 0." },
    { t: "Open the Gemini icon in the Console, if your account has it, and ask: <i>Which compute service fits a small container that gets few requests?</i> Compare the answer with the Serverless module." },
    { t: "Open <b>BigQuery</b> and find the option to create a <b>notebook</b>. Look, but don't start a runtime unless you accept the cost." },
    { t: "Find <b>Cloud Hub</b> with the Console search bar and look at its Health and Quotas pages." } ] },
  quiz: [
    { q: "A team's rendering software depends on CUDA. Which accelerator should it use?", o: ["TPU", "GPU", "Local SSD", "Larger CPU only"], a: 1, e: "CUDA is NVIDIA GPU technology." },
    { q: "A VM with an attached GPU fails to create because of its host maintenance setting. What should you set?", o: ["MIGRATE", "Automatic restart off", "TERMINATE", "Spot"], a: 2, e: "VMs with GPUs can't live-migrate, so they must terminate during host maintenance." },
    { q: "Your team built an AI agent and wants managed scaling, sessions and no servers. Where should it run?", o: ["Agent Runtime", "Unmanaged instance group", "Bigtable", "Cloud Composer"], a: 0, e: "Agent Runtime is the managed runtime for deploying and scaling agents." },
    { q: "Contractors must code in identical environments and source code must not stay on their laptops. What fits best?", o: ["Cloud Shell", "Shared VM with one login", "Cloud Build", "Cloud Workstations"], a: 3, e: "Cloud Workstations provides managed, consistent development environments hosted in Google Cloud." },
    { q: "Workbench notebook costs are high because instances run all night unused. What is the simplest fix?", o: ["Use larger machines", "Enable idle shutdown", "Move notebooks to Cloud SQL", "Add a load balancer"], a: 1, e: "Idle shutdown stops instances that nobody is using." },
    { q: "Platform engineers want to share approved, Terraform-based application templates with developers. Which tool is designed for this?", o: ["Cloud Trace", "Memorystore", "Application Design Center", "Cloud Scheduler"], a: 2, e: "Application Design Center lets teams design, share and deploy application templates." },
  ],
});
