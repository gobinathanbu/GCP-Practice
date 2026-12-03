/* Extra lessons and commands that close gaps against the official exam guide */
(function () {
  const add = (id, lessons, commands) => {
    const m = ACE.modules.find((x) => x.id === id);
    m.lessons.push(...lessons);
    m.commands.push(...commands);
  };

  add("hierarchy", [
    { t: "Two ways to get an Organization, and checking what's available", h: `
      <ul><li><b>Domain-based organization</b>: comes with Google Workspace or Cloud Identity for your company domain.</li>
      <li><b>Standalone organization</b>: needs no domain or Cloud Identity. It is created automatically for eligible <b>new</b> Google Cloud accounts. Existing accounts don't get one.</li>
      <li><b>Before you design</b>, check that the product or machine type exists in your chosen region and zone, and that your <b>quota</b> is enough.</li>
      <li><b>Cloud Asset Inventory</b>: search, export and monitor metadata about your resources and IAM policies across projects. It keeps up to 35 days of history. Export to BigQuery for analysis. <b>Gemini Cloud Assist</b> can answer questions about your resources in plain language.</li></ul>` },
  ], [
    ["gcloud organizations list", "See the organizations you can access."],
    ["gcloud resource-manager folders create --display-name=Engineering --organization=ORG_ID", "Create a folder."],
    ["gcloud asset search-all-resources --scope=projects/$PROJECT_ID", "Search every resource in a project (enable cloudasset.googleapis.com first)."],
    ["gcloud compute machine-types list --filter=\"zone:asia-south1-a AND name~^e2\"", "Check that a machine type exists in a zone."],
  ]);

  add("iam", [
    { t: "Cloud Identity users, and Workforce vs Workload federation", h: `
      <ul><li>Manage people in the <b>Admin console</b> (admin.google.com): by hand, by CSV upload, through an API, or automatically by syncing from a directory.</li></ul>
      <table><tr><th></th><th>Workforce Identity Federation</th><th>Workload Identity Federation</th></tr>
      <tr><td>For</td><td><b>People</b>: employees, partners</td><td><b>Software</b>: GitHub Actions, AWS, Azure, on-premises apps</td></tr>
      <tr><td>Signs in with</td><td>Your identity provider (Entra ID, Okta) over OIDC or SAML</td><td>The workload's own token</td></tr>
      <tr><td>Avoids</td><td>Syncing users into Cloud Identity</td><td>Service account keys</td></tr>
      <tr><td>Set up at</td><td>Organization</td><td>Project</td></tr></table>
      <div class="note"><b>Memory trick:</b> work<b>force</b> = people. work<b>load</b> = programs.</div>` },
  ], [["gcloud iam workforce-pools list --organization=ORG_ID --location=global", "List workforce pools (for people)."]]);

  add("service-accounts", [
    { t: "Short-lived credentials, federation and GKE, step by step", h: `
      <p><b>Short-lived token:</b> a person with <i>Token Creator</i> asks for a token that normally lasts up to 1 hour. Nothing to rotate.</p>
      <p><b>Workload Identity Federation in 4 steps:</b></p><ol><li>Create a <b>pool</b>.</li><li>Add a <b>provider</b> (for example GitHub's OIDC issuer).</li><li>Map attributes and add a <b>condition</b> so only your repository is accepted.</li><li>Grant that identity a role directly, or let it impersonate a service account.</li></ol>
      <p><b>GKE app to Google API:</b> turn on Workload Identity Federation for GKE (always on in Autopilot), create a Kubernetes service account, then grant IAM access to it. Don't store key files in Kubernetes Secrets.</p>` },
    { t: "Configure CMEK without the classic mistake", h: `
      <ol><li>Create a <b>key ring</b> and <b>key</b> in Cloud KMS, in a location that matches the data.</li><li>Give the <b>service's own service agent</b> the role <b>Cloud KMS CryptoKey Encrypter/Decrypter</b>.</li><li>Set the key on the resource.</li></ol>
      <div class="warn">Step 2 is what people forget. The service agent needs the role, not the user. If the key is disabled, the data can't be read. Changing a bucket's default key affects new objects only.</div>` },
  ], [
    ["gcloud auth print-access-token --impersonate-service-account=app-sa@$PROJECT_ID.iam.gserviceaccount.com", "Create a short-lived token without a key."],
    ["gcloud iam workload-identity-pools create github-pool --location=global", "Step 1 of Workload Identity Federation."],
    ["gcloud kms keyrings create my-ring --location=us-central1", "Create a key ring."],
    ["gcloud kms keys create my-key --keyring=my-ring --location=us-central1 --purpose=encryption", "Create an encryption key."],
    ["gcloud storage buckets update gs://my-bucket --default-encryption-key=projects/$PROJECT_ID/locations/us-central1/keyRings/my-ring/cryptoKeys/my-key", "Use the key for new objects in a bucket."],
  ]);

  add("vpc", [
    { t: "Cloud NGFW policies and secure Tags", h: `
      <p><b>Cloud Next Generation Firewall (NGFW)</b> is Google Cloud's firewall service. Besides classic VPC firewall rules, it has <b>firewall policies</b>: a group of rules you can attach at organization, folder or network level.</p>
      <table><tr><th></th><th>Network tag</th><th>Secure Tag</th></tr><tr><td>What it is</td><td>A plain text label on a VM</td><td>A key and value controlled by IAM</td></tr><tr><td>Works in</td><td>VPC firewall rules</td><td>Cloud NGFW firewall policies</td></tr><tr><td>Who can attach it</td><td>Anyone who can edit the VM</td><td>Only people with the Tag User role</td></tr></table>
      <p>Every rule answers: <b>direction, priority, action, source or destination, target, protocol and port</b>.</p>` },
    { t: "Routes, static IPs, Cloud DNS and Network Service Tiers", h: `
      <ul><li><b>Routes</b> say where packets go. Subnet routes are automatic. Add a <b>custom static route</b> to send a range to a next hop such as a VPN tunnel or an appliance VM. The <b>most specific</b> range wins. A VM that forwards traffic needs IP forwarding enabled.</li>
      <li><b>Static internal IP</b>: keeps a private address. <b>Static external IP</b>: keeps a public one. Global load balancers use <b>global</b> addresses; VMs use <b>regional</b> ones.</li>
      <li><b>Cloud DNS</b>: a <b>public zone</b> answers the internet; a <b>private zone</b> answers only chosen VPCs.</li></ul>
      <table><tr><th></th><th>Premium Tier (default)</th><th>Standard Tier</th></tr><tr><td>Travels on</td><td>Google's network most of the way</td><td>The public internet most of the way</td></tr><tr><td>Good for</td><td>Global users, best performance</td><td>Lower cost, users near one region</td></tr><tr><td>Global load balancing, Cloud CDN</td><td>Yes</td><td>No</td></tr></table>` },
  ], [
    ["gcloud compute routes create to-office --network=my-vpc --destination-range=192.168.0.0/16 --next-hop-vpn-tunnel=my-tunnel --next-hop-vpn-tunnel-region=us-central1", "Add a custom static route."],
    ["gcloud compute addresses create db-ip --region=us-central1 --subnet=subnet-a --addresses=10.0.1.50", "Reserve a static internal IP."],
    ["gcloud compute network-firewall-policies create my-policy --global", "Create a global network firewall policy."],
    ["gcloud compute network-firewall-policies rules create 1000 --firewall-policy=my-policy --global-firewall-policy --direction=INGRESS --action=allow --layer4-configs=tcp:443 --src-ip-ranges=0.0.0.0/0", "Add a rule to the policy."],
    ["gcloud compute network-firewall-policies associations create --firewall-policy=my-policy --network=my-vpc --global-firewall-policy", "Attach the policy to a VPC. Until you do, it has no effect."],
    ["gcloud dns managed-zones create my-zone --dns-name=example.com. --description=demo --visibility=public", "Create a public DNS zone."],
    ["gcloud dns record-sets create www.example.com. --zone=my-zone --type=A --ttl=300 --rrdatas=203.0.113.10", "Add an A record."],
  ]);

  add("compute", [
    { t: "Connecting safely: SSH keys, OS Login and IAP", h: `
      <table><tr><th>Method</th><th>How it works</th><th>Use when</th></tr><tr><td>Metadata SSH keys</td><td>Public keys stored on the project or VM</td><td>Small, simple setups</td></tr><tr><td><b>OS Login</b> (recommended)</td><td>SSH access controlled by IAM roles</td><td>Teams, audits, people leaving</td></tr><tr><td><b>IAP tunnel</b></td><td>SSH with no external IP</td><td>Private VMs</td></tr></table>
      <p>OS Login roles: <b>Compute OS Login</b> = normal user. <b>Compute OS Admin Login</b> = with sudo. OS Login and IAP work well together.</p>` },
    { t: "VM Manager, snapshot schedules and choosing a disk", h: `
      <ul><li><b>VM Manager</b> looks after many VMs: <b>Patch</b> (install updates on a schedule), <b>OS inventory</b> (what is installed) and <b>OS policies</b> (keep software in the state you want).</li>
      <li><b>Snapshot schedule</b>: create a resource policy, then attach it to the disk. One without the other does nothing.</li></ul>
      <table><tr><th>Need</th><th>Disk</th></tr><tr><td>Normal VM in one zone</td><td>Zonal Persistent Disk or Hyperdisk Balanced</td></tr><tr><td>Survive a zone failure</td><td>Regional Persistent Disk or Hyperdisk Balanced High Availability</td></tr><tr><td>Set IOPS and throughput separately from size</td><td>Hyperdisk</td></tr><tr><td>Fastest temporary space</td><td>Local SSD</td></tr></table>` },
  ], [
    ["gcloud compute project-info add-metadata --metadata=enable-oslogin=TRUE", "Turn on OS Login for the whole project."],
    ["gcloud compute project-info add-metadata --metadata=enable-osconfig=TRUE", "Turn on VM Manager's OS Config agent for the project (also enable osconfig.googleapis.com)."],
    ["gcloud compute os-config patch-jobs execute --instance-filter-all", "Patch every VM in the project now."],
    ["gcloud compute resource-policies create snapshot-schedule daily-snap --region=us-central1 --daily-schedule --start-time=03:00 --max-retention-days=14", "Create a daily snapshot schedule."],
    ["gcloud compute disks add-resource-policies web-1 --zone=us-central1-a --resource-policies=daily-snap", "Attach the schedule to a disk."],
    ["gcloud compute instances create custom-1 --zone=us-central1-a --custom-cpu=4 --custom-memory=10GB --custom-vm-type=n2", "Create a custom machine type."],
    ["gcloud compute snapshots list", "View snapshots (use delete NAME to remove one)."],
  ]);

  add("gke", [
    { t: "Pod requests, limits and the three autoscalers", h: `
      <ul><li><b>Request</b> = the CPU and memory reserved for a Pod. The scheduler uses it. In <b>Autopilot you are generally billed on requests</b>, so oversized requests waste money.</li>
      <li><b>Limit</b> = the most it may use. Going over the <b>memory</b> limit kills the container (OOMKilled). Going over the <b>CPU</b> limit only slows it.</li></ul>
      <table><tr><th>Problem</th><th>Autoscaler</th></tr><tr><td>More traffic</td><td>Horizontal (HPA): more Pods</td></tr><tr><td>Pod size is wrong</td><td>Vertical (VPA): better requests</td></tr><tr><td>No node has room</td><td>Cluster autoscaler: more nodes</td></tr></table>
      <div class="warn">Don't let HPA and VPA both act on the same CPU or memory metric. They fight.</div>` },
    { t: "StatefulSets, private clusters, images and traffic splitting", h: `
      <ul><li><b>StatefulSet</b>: stable Pod names (db-0, db-1), each with its own <b>PersistentVolumeClaim</b>. For databases.</li>
      <li><b>Private nodes</b> have no external IP. They need Cloud NAT to reach the public internet.</li>
      <li><b>ImagePullBackOff?</b> Check the image path, then check that the <b>node service account</b> has <b>Artifact Registry Reader</b> on the repository's project.</li>
      <li><b>Traffic splitting</b>: use weighted backends with the Gateway API, or simply run more replicas of one version than the other.</li>
      <li><b>Debug order</b>: <code>get pods</code> → <code>describe pod</code> → <code>logs</code>.</li></ul>
      <table><tr><th>Status</th><th>Usual meaning</th></tr><tr><td>Pending</td><td>No node has enough room</td></tr><tr><td>ImagePullBackOff</td><td>Wrong image name or no permission</td></tr><tr><td>CrashLoopBackOff</td><td>The app starts and crashes; read the logs</td></tr></table>` },
  ], [
    ["gcloud components install kubectl", "Install kubectl on your laptop (Cloud Shell already has it)."],
    ["kubectl get nodes,pods,services --all-namespaces", "See the cluster's inventory."],
    ["kubectl describe pod POD_NAME", "See events that explain a problem."],
    ["kubectl logs POD_NAME --previous", "Read the logs of the crashed container."],
    ["kubectl set resources deployment web --requests=cpu=250m,memory=512Mi --limits=memory=512Mi", "Set requests and limits."],
    ["gcloud container clusters update my-std --zone=us-central1-a --node-pool=default-pool --enable-autoscaling --min-nodes=1 --max-nodes=5", "Turn on node pool autoscaling."],
    ["gcloud container node-pools delete old-pool --cluster=my-std --zone=us-central1-a", "Remove a node pool."],
    ["gcloud artifacts repositories add-iam-policy-binding my-repo --location=us-central1 --member=serviceAccount:NODE_SA_EMAIL --role=roles/artifactregistry.reader", "Let GKE nodes pull private images."],
  ]);

  add("serverless", [
    { t: "Eventarc: connect events to code", h: `
      <p><b>Eventarc</b> delivers events from a source to a destination such as Cloud Run. A <b>trigger</b> is the rule.</p>
      <ol><li>A file lands in a bucket.</li><li>The trigger matches event type <b>object finalized</b> and that bucket.</li><li>Eventarc calls your service, using a service account that needs <b>Cloud Run Invoker</b> and <b>Eventarc Event Receiver</b>.</li></ol>
      <div class="warn">If your function writes its result to the <b>same bucket</b>, it triggers itself forever. Write to a different bucket.</div>` },
  ], [
    ["gcloud eventarc triggers create new-file --location=us-central1 --destination-run-service=resizer --destination-run-region=us-central1 --event-filters=type=google.cloud.storage.object.v1.finalized --event-filters=bucket=my-uploads --service-account=SA_EMAIL", "Run a service whenever a file is uploaded."],
    ["gcloud run services update api --region=us-central1 --concurrency=40", "Change how many requests one instance handles at once."],
  ]);

  add("storage", [
    { t: "File storage choices and estimating cost", h: `
      <table><tr><th>Clue</th><th>Choose</th></tr><tr><td>Objects over HTTP, backups, data lake</td><td>Cloud Storage</td></tr><tr><td>Simple shared NFS folder for many VMs or Pods</td><td><b>Filestore</b></td></tr><tr><td>NetApp features, or both NFS and Windows SMB shares</td><td><b>Google Cloud NetApp Volumes</b></td></tr><tr><td>Very fast parallel files for AI and HPC</td><td><b>Managed Lustre</b></td></tr></table>
      <p><b>Cloud Storage bill</b> = data stored + operations + retrieval (cold classes) + network egress + early deletion. Use the <b>Pricing Calculator</b>. Archive looks cheapest, but it costs more overall if you read or delete the data early.</p>` },
  ], [["gcloud storage du gs://my-bucket --summarize --readable-sizes", "See how much data a bucket holds."], ["gcloud transfer jobs list", "List Storage Transfer Service jobs."]]);

  add("databases", [
    { t: "Query, back up and restore each database", h: `
      <table><tr><th>Database</th><th>Query it with</th><th>Protect it with</th></tr>
      <tr><td>Cloud SQL</td><td><code>gcloud sql connect</code>, Cloud SQL Studio</td><td>Automated and on-demand backups, point-in-time recovery</td></tr>
      <tr><td>AlloyDB</td><td>psql, AlloyDB Studio</td><td>Continuous and on-demand backups</td></tr>
      <tr><td>Spanner</td><td><code>gcloud spanner databases execute-sql</code></td><td>Backups, export, point-in-time recovery</td></tr>
      <tr><td>Firestore</td><td>Console, client libraries</td><td>Scheduled backups, export to Cloud Storage, point-in-time recovery</td></tr>
      <tr><td>Bigtable</td><td><code>cbt read</code></td><td>Backups of a table, replication</td></tr>
      <tr><td>BigQuery</td><td><code>bq query</code></td><td>Time travel (7 days by default), table snapshots</td></tr></table>
      <div class="warn"><b>High availability is not a backup.</b> A wrong DELETE is copied to the standby immediately. Only a backup or point-in-time recovery brings the data back.</div>` },
    { t: "Multi-region, diagnosis, Kafka and job status", h: `
      <ul><li><b>Multi-region redundancy</b>: Cloud Storage dual/multi-region, Spanner and Firestore multi-region, Bigtable replication, Cloud SQL cross-region replica (you promote it yourself).</li>
      <li><b>Query Insights</b>: which queries are slow and why. <b>Index advisor</b>: suggests missing indexes. <b>Database Center</b>: one dashboard for the health of your whole database fleet (not real time).</li>
      <li><b>Managed Service for Apache Kafka</b>: choose it when apps already use Kafka. For new Google-native messaging, choose <b>Pub/Sub</b>.</li>
      <li><b>Job status</b>: BigQuery job history or <code>bq ls -j</code>; Dataflow's job page or <code>gcloud dataflow jobs list</code>.</li></ul>` },
  ], [
    ["gcloud sql backups list --instance=db1", "Find a backup ID."],
    ["gcloud sql backups restore BACKUP_ID --restore-instance=db1", "Restore a backup. This overwrites the target instance's data."],
    ["gcloud firestore export gs://my-bucket/backup", "Export Firestore to Cloud Storage."],
    ["gcloud spanner databases execute-sql mydb --instance=my-inst --sql=\"SELECT 1\"", "Query Spanner."],
    ["cbt -project $PROJECT_ID -instance my-bt read my-table count=10", "Read 10 rows from Bigtable."],
    ["bq ls -j -n 10", "List your 10 latest BigQuery jobs."],
    ["gcloud dataflow jobs list --region=us-central1 --status=active", "See running Dataflow jobs."],
  ]);

  add("operations", [
    { t: "Network logs, Log Analytics, custom metrics and Prometheus", h: `
      <table><tr><th>Question</th><th>Log to check</th></tr><tr><td>Who changed this resource?</td><td>Admin Activity audit log</td></tr><tr><td>Who read this data?</td><td>Data Access audit log</td></tr><tr><td>Which IPs talked to my VM, and how much?</td><td>VPC Flow Logs (turn on per subnet)</td></tr><tr><td>Which firewall rule allowed or denied it?</td><td>Firewall Rules Logging (turn on per rule)</td></tr></table>
      <ul><li><b>Log Analytics</b>: upgrade a log bucket, then query its logs with <b>SQL</b>, with no export needed.</li>
      <li><b>Custom metric</b>: your app sends its own number, for example through OpenTelemetry. <b>Log-based metric</b>: counts matching log lines.</li>
      <li><b>Managed Service for Prometheus</b>: keep Prometheus and PromQL while Google stores the data. On GKE, turn on managed collection and add a <b>PodMonitoring</b> resource.</li></ul>` },
    { t: "Is it Google or is it me? Health and optimisation tools", h: `
      <table><tr><th>Tool</th><th>What it tells you</th></tr><tr><td><b>Personalized Service Health</b></td><td>Google incidents that affect <b>your</b> projects</td></tr><tr><td><b>Cloud Hub</b></td><td>One view of incidents, alerts, quotas, cost and maintenance for your apps</td></tr><tr><td><b>Active Assist</b></td><td>Recommendations: idle VMs, right-sizing, unused permissions</td></tr><tr><td><b>Gemini Cloud Assist</b></td><td>Plain-language help with metrics, logs and troubleshooting</td></tr><tr><td><b>Cloud Trace</b></td><td>Where a request spends its time</td></tr><tr><td><b>Cloud Profiler</b></td><td>Which code uses CPU or memory</td></tr></table>` },
  ], [
    ["gcloud compute networks subnets update subnet-a --region=us-central1 --enable-flow-logs", "Turn on VPC Flow Logs for a subnet."],
    ["gcloud compute firewall-rules update allow-web --enable-logging", "Turn on logging for a firewall rule."],
    ["gcloud logging buckets update _Default --location=global --enable-analytics", "Upgrade a log bucket to Log Analytics."],
    ["gcloud recommender recommendations list --recommender=google.compute.instance.MachineTypeRecommender --location=us-central1-a --project=$PROJECT_ID", "List VM right-sizing recommendations."],
  ]);

  add("iac", [
    { t: "Which infrastructure tool for which job?", h: `
      <table><tr><th>Clue</th><th>Tool</th></tr><tr><td>Describe any cloud resource in code</td><td>Terraform</td></tr><tr><td>Run Terraform as a Google-managed service</td><td>Infrastructure Manager</td></tr><tr><td>Ready-made design for a whole production organization</td><td><b>Fabric FAST</b> (Terraform in stages)</td></tr><tr><td>Manage Google Cloud resources with Kubernetes YAML</td><td><b>Config Connector</b></td></tr><tr><td>Package and install apps on Kubernetes</td><td><b>Helm</b> (packages are called charts)</td></tr><tr><td>Design and share application templates</td><td>Application Design Center</td></tr></table>
      <ul><li><b>Drift</b>: someone changed a resource by hand. <code>terraform plan</code> shows it.</li><li><code>terraform import</code> brings an existing resource under Terraform's control.</li><li>Never put secrets in code, and protect the state file: it can contain sensitive values.</li></ul>` },
  ], [["helm install my-app ./my-chart", "Install an app on Kubernetes from a chart."], ["helm rollback my-app 1", "Go back to release revision 1."], ["terraform import google_storage_bucket.demo my-existing-bucket", "Start managing an existing bucket."]]);

  ACE.glossary = [
    ["API", "A menu of requests one program can send to another."], ["Anycast IP", "One address announced from many places; users reach the nearest."], ["Autoscaling", "Adding or removing capacity automatically."], ["Binding", "A role attached to a list of principals."], ["Bucket", "A container for files in Cloud Storage."], ["Canary release", "Sending a small share of users to a new version first."], ["CIDR", "A way to write an IP range, such as 10.0.0.0/24."], ["Cluster", "A group of machines working together."], ["Cold start", "The delay when a service starts from zero."], ["Container", "An app packed with everything it needs to run."], ["Container image", "The saved package a container starts from."], ["Daemon", "A program that keeps running in the background."], ["Egress / Ingress", "Traffic going out / coming in."], ["Encryption at rest", "Data scrambled while stored."], ["Failover", "Switching to a standby when the main one fails."], ["Federation", "Trusting sign-ins from another identity system."], ["High availability", "Designed to keep working when a part fails."], ["Idempotent", "Safe to repeat: the result stays the same."], ["IOPS", "Disk reads and writes per second."], ["Latency", "How long one request takes."], ["Least privilege", "Only the access needed, nothing more."], ["Live migration", "Moving a running VM to another host without stopping it."], ["Load balancer", "Spreads requests over many servers."], ["Manifest", "A YAML file describing a Kubernetes object."], ["Metadata", "Data about data, such as a VM's settings."], ["NAT", "Lets private machines share public addresses to go out."], ["Node", "A machine in a cluster."], ["OLAP / OLTP", "Analysing lots of data / many small transactions."], ["Orchestration", "Automatic coordination of many parts."], ["Peering", "A private link between two networks."], ["Pod", "The smallest thing Kubernetes runs."], ["Principal", "Who is asking: a person, group or service account."], ["Quota", "A limit on how much you can use."], ["Region / Zone", "A geographic area / an isolated location inside it."], ["Replica", "A copy."], ["Rollback", "Going back to the previous version."], ["RPO / RTO", "How much data you may lose / how long you may be down."], ["Serverless", "Servers exist, but you never manage them."], ["SLA", "A promised level of availability."], ["Snapshot", "A saved copy of a disk at one moment."], ["SSO", "One sign-in for many systems."], ["Stateful / Stateless", "Remembers data between requests / does not."], ["Subnet", "A slice of a network with its own IP range."], ["Throughput", "How much work gets done per second."], ["TLS", "The encryption behind HTTPS."], ["Token", "A temporary digital pass."], ["VM", "A virtual computer inside a real one."], ["Webhook", "A web address another system calls when something happens."], ["WORM", "Write once, read many: can't be changed."], ["YAML", "A settings format where indentation matters."],
  ];
  ACE.flashcards.push(
    ["Workforce vs Workload Identity Federation?", "Workforce = people. Workload = programs."], ["Network tag vs secure Tag?", "Network tag: plain text, VPC firewall rules. Secure Tag: IAM-controlled, NGFW policies."], ["Standard Tier and global load balancing?", "Not supported. Use Premium Tier."], ["SSH access controlled by IAM?", "OS Login."], ["Patch many VMs on a schedule?", "VM Manager (Patch)."], ["Wrong DELETE in an HA database?", "Restore from backup or point-in-time recovery. HA does not help."], ["CMEK: who needs the Encrypter/Decrypter role?", "The service's service agent."], ["Autopilot billing is mostly based on?", "Pod resource requests."], ["Query logs with SQL, no export?", "Log Analytics."], ["Google incident affecting my project?", "Personalized Service Health."], ["Managed home for an AI agent?", "Agent Runtime."], ["GPU VM maintenance policy?", "TERMINATE."], ["Parallel file system for AI/HPC?", "Managed Lustre."], ["Dashboard for a database fleet?", "Database Center."], ["Kubernetes YAML to manage GCP resources?", "Config Connector."]);
})();
