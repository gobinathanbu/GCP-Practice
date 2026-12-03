/* Modules 11–14: Cloud Storage, Databases, Operations, IaC & data services */
ACE.modules.push({
  id: "storage",
  short: "Cloud Storage",
  title: "Cloud Storage: Buckets, Classes, Lifecycle & Access",
  icon: "🪣",
  domains: [2, 3, 4],
  summary: "Object storage for anything: choose locations and storage classes, automate lifecycle, and share data securely.",
  analogy: { emoji: "📦", text: "Cloud Storage is a giant <b>warehouse with lockers</b>. A <b>bucket</b> is your rented section (with a name nobody else in the world can use). <b>Objects</b> are the boxes inside. Boxes you open daily sit at the front (<b>Standard</b>). Rarely opened boxes go to cheaper back rooms (<b>Nearline → Coldline → Archive</b>), but fetching from the back costs a small fee. A <b>signed URL</b> is a temporary visitor pass for one box." },
  diagram: "gcs",
  lessons: [
    { t: "Buckets & objects", h: `
      <ul>
        <li><b>Bucket names are globally unique</b> and can't be renamed. To rename, create a new bucket and copy the data.</li>
        <li><b>Location type</b> (chosen at creation):
          <ul><li><b>Region</b>: lowest cost and latency for compute in that region.</li>
          <li><b>Dual-region</b>: two specific regions, optional turbo replication (15-minute RPO).</li>
          <li><b>Multi-region</b> (US, EU, ASIA): highest availability, good for serving content globally.</li></ul></li>
        <li>Objects can be up to <b>5 TiB</b> each. Folders are just name prefixes (<code>logs/2026/a.txt</code>), unless you turn on hierarchical namespace.</li>
        <li>Strong consistency: as soon as an upload succeeds, every read sees it.</li>
      </ul>` },
    { t: "Storage classes", h: `
      <table>
        <tr><th>Class</th><th>Access pattern</th><th>Minimum storage duration</th><th>Retrieval fee</th></tr>
        <tr><td><b>Standard</b></td><td>Frequently accessed ("hot") data, websites, analytics</td><td>None</td><td>None</td></tr>
        <tr><td><b>Nearline</b></td><td>About once a month (backups)</td><td>30 days</td><td>Yes</td></tr>
        <tr><td><b>Coldline</b></td><td>About once a quarter (disaster recovery)</td><td>90 days</td><td>Higher</td></tr>
        <tr><td><b>Archive</b></td><td>Less than once a year (legal or compliance archive)</td><td>365 days</td><td>Highest</td></tr>
      </table>
      <p>All classes have <b>millisecond access</b> (unlike tape). You set a <b>default class</b> on the bucket, and each object can have its own class. <b>Autoclass</b> moves objects between classes automatically based on how often they're accessed.</p>` },
    { t: "Lifecycle, versioning & retention", h: `
      <ul>
        <li><b>Object Lifecycle Management</b>: rules with an <i>action</i> (SetStorageClass, Delete, AbortIncompleteMultipartUpload) and <i>conditions</i> (age, createdBefore, numNewerVersions, isLive, matchesStorageClass…). Classes can only move "colder".</li>
        <li><b>Object Versioning</b>: overwritten or deleted objects become <i>noncurrent</i> versions. Combine with a lifecycle rule such as "keep only 3 noncurrent versions".</li>
        <li><b>Soft delete</b>: deleted objects can be restored for 7 days by default.</li>
        <li><b>Retention policy</b>: objects can't be deleted or replaced until they reach a minimum age. <b>Bucket Lock</b> makes the policy permanent (WORM compliance, for example SEC or FINRA rules).</li>
        <li><b>Object holds</b>: temporary or event-based holds for individual objects (legal hold).</li>
      </ul>` },
    { t: "Access control & data transfer", h: `
      <ul>
        <li><b>Uniform bucket-level access</b> (recommended): IAM only, on the bucket or project. <b>Fine-grained</b>: IAM plus per-object ACLs (legacy).</li>
        <li>Common roles: <code>storage.objectViewer</code> (read), <code>storage.objectCreator</code> (write, no overwrite or delete), <code>storage.objectUser</code> / <code>storage.objectAdmin</code>, <code>storage.admin</code> (everything, including bucket settings).</li>
        <li><b>Public access prevention</b> blocks making data public. Making something public = granting <code>allUsers</code> objectViewer.</li>
        <li><b>Signed URLs</b>: give anyone (without a Google account) time-limited read or write access to one object.</li>
        <li><b>Moving data in</b>: <code>gcloud storage cp/rsync</code> for small to medium amounts; <b>Storage Transfer Service</b> for other clouds (S3, Azure), URLs, on-premises file systems or scheduled syncs; <b>Transfer Appliance</b> (a physical device shipped to you) for hundreds of TB to PB with limited bandwidth.</li>
      </ul>` },
  ],
  commands: [
    ["gcloud storage buckets create gs://my-unique-bucket-2026 --location=us-central1 --default-storage-class=STANDARD --uniform-bucket-level-access", "Create a regional bucket with uniform access."],
    ["gcloud storage cp report.pdf gs://my-unique-bucket-2026/docs/", "Upload a file."],
    ["gcloud storage rsync ./site gs://my-unique-bucket-2026/site --recursive", "Sync a local folder to a bucket."],
    ["gcloud storage ls -l gs://my-unique-bucket-2026/**", "List all objects recursively, with sizes."],
    ["gcloud storage buckets update gs://my-unique-bucket-2026 --versioning", "Turn on object versioning."],
    ["gcloud storage buckets update gs://my-unique-bucket-2026 --lifecycle-file=lifecycle.json", "Apply lifecycle rules from a JSON file."],
    ["gcloud storage objects update gs://my-unique-bucket-2026/old.zip --storage-class=COLDLINE", "Change one object's class."],
    ["gcloud storage sign-url gs://my-unique-bucket-2026/report.pdf --duration=1h --private-key-file=key.json", "Create a signed URL valid for 1 hour (you can also use --impersonate-service-account)."],
    ["gsutil mb -l US gs://legacy-style-bucket", "Legacy gsutil syntax: mb = make bucket. You may still see it in exam questions."],
  ],
  tips: [
    "Match the access pattern to the class: <b>monthly → Nearline</b>, <b>quarterly → Coldline</b>, <b>yearly or never → Archive</b>.",
    "\"Automatically move or delete old objects\" → <b>Object Lifecycle Management</b>.",
    "\"Let a customer without a Google account download one file for 24 hours\" → <b>signed URL</b>.",
    "\"Data must not be deleted for 7 years (regulation)\" → <b>retention policy + Bucket Lock</b>.",
    "\"Migrate 500 TB from on-premises with slow internet\" → <b>Transfer Appliance</b>. \"Sync from Amazon S3 every day\" → <b>Storage Transfer Service</b>.",
    "\"Protect against accidental overwrite or delete\" → <b>Object Versioning</b> (plus soft delete).",
  ],
  lab: {
    title: "Buckets, lifecycle rules, versioning and a static website",
    goal: "Create a bucket, apply a lifecycle policy, try versioning, and host a public static page.",
    cost: "Free tier (5 GB in US regions)",
    time: "35 min",
    steps: [
      { t: "Create a bucket:", c: "export B=gs://$PROJECT_ID-gcs-lab\ngcloud storage buckets create $B --location=us-central1 --uniform-bucket-level-access" },
      { t: "Turn on versioning, upload a file twice, and list the versions:", c: "gcloud storage buckets update $B --versioning\necho v1 > note.txt && gcloud storage cp note.txt $B\necho v2 > note.txt && gcloud storage cp note.txt $B\ngcloud storage ls -a $B/note.txt" },
      { t: "Write a lifecycle policy: move to Nearline after 30 days, delete after 365 days, keep only 2 old versions:", c: "cat > lifecycle.json <<'EOF'\n{\"rule\":[\n {\"action\":{\"type\":\"SetStorageClass\",\"storageClass\":\"NEARLINE\"},\"condition\":{\"age\":30}},\n {\"action\":{\"type\":\"Delete\"},\"condition\":{\"age\":365}},\n {\"action\":{\"type\":\"Delete\"},\"condition\":{\"numNewerVersions\":2,\"isLive\":false}}\n]}\nEOF\ngcloud storage buckets update $B --lifecycle-file=lifecycle.json\ngcloud storage buckets describe $B --format=\"default(lifecycle_config)\"" },
      { t: "Create a static website bucket and make it public:", c: "export W=gs://$PROJECT_ID-site\ngcloud storage buckets create $W --location=us-central1 --uniform-bucket-level-access\necho '<h1>My first GCS website 🚀</h1>' > index.html\ngcloud storage cp index.html $W\ngcloud storage buckets add-iam-policy-binding $W --member=allUsers --role=roles/storage.objectViewer\ngcloud storage buckets update $W --web-main-page-suffix=index.html" },
      { t: "Open <code>https://storage.googleapis.com/YOUR_PROJECT_ID-site/index.html</code> in your browser." },
      { t: "In the Console, open the bucket's <b>Lifecycle</b> and <b>Protection</b> tabs to see your settings." },
    ],
    cleanup: "gcloud storage rm -r $B $W",
  },
  quiz: [
    { q: "Backups are written daily and restored about once a month for testing. Which storage class gives the lowest total cost?", o: ["Standard", "Nearline", "Coldline", "Archive"], a: 1, e: "Nearline is designed for data accessed about once a month (30-day minimum). Colder classes would add higher retrieval costs." },
    { q: "Log files should move to Coldline after 90 days and be deleted after 1 year, automatically. What should you configure?", o: ["A cron job on a VM using gcloud storage", "Object Lifecycle Management rules on the bucket", "A retention policy", "Autoclass with Archive disabled"], a: 1, e: "Lifecycle rules with age conditions automatically change the storage class and delete objects." },
    { q: "A partner without a Google account must download one confidential report within the next 2 hours. What should you do?", o: ["Make the object public", "Generate a signed URL that expires in 2 hours", "Create a Google account for them", "Email the file"], a: 1, e: "Signed URLs grant time-limited access to a specific object to anyone who has the link. No Google identity needed." },
    { q: "Financial regulations require that trade records can't be deleted or modified for 7 years, even by admins. What should you use?", o: ["Object Versioning", "A retention policy of 7 years locked with Bucket Lock", "IAM deny on storage.objects.delete", "Archive storage class"], a: 1, e: "A locked retention policy enforces WORM storage. Not even project owners can delete objects early or remove the policy." },
    { q: "You need to migrate 400 TB from your data center to Cloud Storage. Your internet connection is 100 Mbps. What is the best option?", o: ["gcloud storage cp in parallel", "Transfer Appliance", "Storage Transfer Service over the internet", "Cloud VPN"], a: 1, e: "400 TB over 100 Mbps would take about a year. Transfer Appliance ships a physical device, which is much faster for huge datasets with limited bandwidth." },
    { q: "Users accidentally overwrite important files in a bucket. You want to be able to recover previous copies. What should you enable?", o: ["Object Versioning", "Uniform bucket-level access", "Requester Pays", "Cloud CDN"], a: 0, e: "Versioning keeps noncurrent versions when objects are overwritten or deleted, so you can restore them." },
  ],
});

ACE.modules.push({
  id: "databases",
  short: "Databases & BigQuery",
  title: "Databases & Analytics: Cloud SQL, Spanner, Firestore, Bigtable, BigQuery",
  icon: "🗄️",
  domains: [2, 3],
  summary: "Choose the right managed database for each scenario. This is one of the most tested topics.",
  analogy: { emoji: "🗂️", text: "Databases are different kinds of <b>filing systems</b>. <b>Cloud SQL</b> is a neat filing cabinet with labelled drawers (tables) in one office. <b>Spanner</b> is the same cabinet magically kept in sync across offices worldwide. <b>Firestore</b> is a folder of flexible documents for your mobile app. <b>Bigtable</b> is a giant, super-fast logbook for billions of sensor readings. <b>BigQuery</b> is the analyst's library, where you ask questions over all of history." },
  diagram: "db",
  lessons: [
    { t: "Relational: Cloud SQL, AlloyDB, Spanner", h: `
      <ul>
        <li><b>Cloud SQL</b>: managed <b>MySQL, PostgreSQL, SQL Server</b>. Regional. Google handles patching, backups and replication.
          <ul>
            <li><b>High availability</b>: a primary + standby in another zone with synchronous replication and automatic failover. Protects against <b>zone</b> failure.</li>
            <li><b>Read replicas</b>: scale reads (same region, cross-region, or external). Can be promoted for disaster recovery.</li>
            <li><b>Automated backups</b> + <b>point-in-time recovery</b> (binary logs or WAL).</li>
            <li>Connect securely with the <b>Cloud SQL Auth Proxy</b> or private IP. Up to 64 TB of storage.</li>
          </ul></li>
        <li><b>AlloyDB for PostgreSQL</b>: high-performance PostgreSQL-compatible database for demanding transactional and hybrid analytics workloads.</li>
        <li><b>Spanner</b>: relational + SQL + strong consistency + <b>horizontal scaling</b> across regions or globally, with up to <b>99.999%</b> availability. Choose it for global apps (banking, gaming, inventory) that have outgrown a single database instance.</li>
      </ul>` },
    { t: "NoSQL: Firestore, Bigtable, Memorystore", h: `
      <ul>
        <li><b>Firestore</b>: serverless <b>document</b> database (collections → documents). Real-time listeners, offline sync for mobile and web, ACID transactions, automatic scaling. Great for user profiles, game state and product catalogs.</li>
        <li><b>Bigtable</b>: <b>wide-column</b> NoSQL. Single-digit ms latency at millions of operations per second, TB to PB scale. Used for IoT and time series, financial ticks and ad-tech. HBase-compatible. Row-key design is everything. Scale by adding nodes. Not a good fit for under 1 TB.</li>
        <li><b>Memorystore</b>: managed <b>Redis</b>, Valkey or Memcached for in-memory caching, sessions and leaderboards (sub-millisecond).</li>
      </ul>` },
    { t: "BigQuery: serverless data warehouse", h: `
      <ul>
        <li>Analytics (OLAP) with standard SQL over TB to PB of data. No servers or indexes to manage.</li>
        <li>Structure: <b>project → dataset</b> (has a location) <b>→ tables/views</b>.</li>
        <li>Pricing: <b>storage</b> (active or long-term) + <b>compute</b> (on-demand per TB scanned, or reserved <b>slots</b>). Cut costs by <b>partitioning</b> (by date) and <b>clustering</b> tables, selecting only the columns you need (avoid <code>SELECT *</code>), and estimating first with <code>--dry_run</code>.</li>
        <li>Load data from Cloud Storage, stream it in, or query external data (federated). Common IAM roles: <code>bigquery.dataViewer</code>, <code>bigquery.dataEditor</code>, <code>bigquery.jobUser</code> (to run queries), <code>bigquery.user</code>.</li>
      </ul>` },
    { t: "Decision cheat-sheet", h: `
      <table>
        <tr><th>Scenario keywords</th><th>Service</th></tr>
        <tr><td>MySQL/PostgreSQL/SQL Server, lift-and-shift, regional, &lt; 64 TB</td><td>Cloud SQL</td></tr>
        <tr><td>Relational + global + horizontal scale + 99.999%</td><td>Spanner</td></tr>
        <tr><td>Mobile/web app, documents, real-time sync, offline</td><td>Firestore</td></tr>
        <tr><td>Huge throughput, low latency, time series, IoT, HBase</td><td>Bigtable</td></tr>
        <tr><td>Analytics, data warehouse, SQL over PBs, BI dashboards</td><td>BigQuery</td></tr>
        <tr><td>Cache, session store, sub-ms latency</td><td>Memorystore</td></tr>
        <tr><td>Images, videos, backups, unstructured blobs</td><td>Cloud Storage</td></tr>
      </table>` },
  ],
  commands: [
    ["gcloud sql instances create db1 --database-version=POSTGRES_16 --edition=ENTERPRISE --tier=db-custom-1-3840 --region=us-central1 --availability-type=REGIONAL", "Create a Cloud SQL PostgreSQL instance with HA."],
    ["gcloud sql databases create shop --instance=db1", "Create a database inside the instance."],
    ["gcloud sql users set-password postgres --instance=db1 --password=CHANGE_ME", "Set a user's password."],
    ["gcloud sql connect db1 --user=postgres", "Connect with the psql/mysql client (from Cloud Shell)."],
    ["gcloud sql backups create --instance=db1", "Take an on-demand backup."],
    ["gcloud sql instances create db1-replica --master-instance-name=db1 --region=us-east1", "Create a cross-region read replica."],
    ["bq mk --dataset --location=US $PROJECT_ID:sales", "Create a BigQuery dataset."],
    ["bq query --use_legacy_sql=false --dry_run 'SELECT name FROM `bigquery-public-data.usa_names.usa_1910_2013` LIMIT 10'", "Estimate bytes scanned (cost) without running the query."],
    ["bq load --source_format=CSV --autodetect sales.orders gs://my-bucket/orders.csv", "Load a CSV from Cloud Storage into a table."],
  ],
  tips: [
    "\"Global\", \"horizontally scalable relational\", \"99.999%\" → <b>Spanner</b>. \"Existing MySQL app, minimal changes\" → <b>Cloud SQL</b>.",
    "\"Cloud SQL must survive a zone outage\" → enable <b>HA (regional)</b>. \"Too many reads\" → <b>read replicas</b>. \"Region-level DR\" → <b>cross-region replica</b>.",
    "\"Millions of IoT sensor writes per second, time series\" → <b>Bigtable</b>.",
    "\"Estimate the cost of a BigQuery query before running it\" → <b>--dry_run</b> (or the query validator in the Console).",
    "\"Reduce BigQuery cost for date-filtered queries\" → <b>partition</b> the table by date.",
    "A user can see data but can't run queries → they also need <b>bigquery.jobUser</b> (to create query jobs).",
  ],
  lab: {
    title: "Query public data in BigQuery and create a Cloud SQL database",
    goal: "Get hands-on with the two most-tested data services.",
    cost: "BigQuery: free (1 TB of queries per month). Cloud SQL: about US$0.05–0.10 per hour, so delete it at the end!",
    time: "45 min",
    steps: [
      { t: "Dry-run a query on a public dataset to see its cost:", c: "bq query --use_legacy_sql=false --dry_run \\\n'SELECT name, SUM(number) AS total FROM `bigquery-public-data.usa_names.usa_1910_2013` GROUP BY name ORDER BY total DESC LIMIT 10'" },
      { t: "Run it for real (remove --dry_run):", c: "bq query --use_legacy_sql=false \\\n'SELECT name, SUM(number) AS total FROM `bigquery-public-data.usa_names.usa_1910_2013` GROUP BY name ORDER BY total DESC LIMIT 10'" },
      { t: "Create your own dataset and save query results into a table:", c: "bq mk --dataset --location=US $PROJECT_ID:lab\nbq query --use_legacy_sql=false --destination_table=lab.top_names \\\n'SELECT name, SUM(number) AS total FROM `bigquery-public-data.usa_names.usa_1910_2013` GROUP BY name'" },
      { t: "Create a small Cloud SQL for MySQL instance (takes about 5–10 minutes):", c: "gcloud services enable sqladmin.googleapis.com\ngcloud sql instances create lab-mysql --database-version=MYSQL_8_0 --edition=ENTERPRISE --tier=db-f1-micro --region=us-central1 --root-password=ChangeMe123!" },
      { t: "Create a database, connect and create a table:", c: "gcloud sql databases create shop --instance=lab-mysql\ngcloud sql connect lab-mysql --user=root\n-- inside mysql:\nUSE shop; CREATE TABLE products (id INT PRIMARY KEY, name VARCHAR(50));\nINSERT INTO products VALUES (1,'Laptop'); SELECT * FROM products; exit" },
      { t: "Open <b>SQL → lab-mysql</b> in the Console. Look at Backups, Replicas and the \"Edit\" page, where you would turn on High availability." },
    ],
    cleanup: "gcloud sql instances delete lab-mysql --quiet\nbq rm -r -f $PROJECT_ID:lab",
  },
  quiz: [
    { q: "A global e-commerce company needs a relational database with strong consistency for inventory across North America, Europe and Asia, and it must scale horizontally. Which service fits?", o: ["Cloud SQL with read replicas", "Spanner", "Firestore", "Bigtable"], a: 1, e: "Spanner is the only relational database with global, strongly consistent, horizontally scalable transactions." },
    { q: "Your Cloud SQL for PostgreSQL database must keep running automatically if its zone fails. What should you configure?", o: ["A read replica in the same zone", "High availability (regional) configuration", "Daily automated backups", "A larger machine tier"], a: 1, e: "HA configuration keeps a synchronous standby in another zone and fails over automatically." },
    { q: "An IoT platform ingests millions of sensor readings per second and needs single-digit ms reads by device and time. Which database should you use?", o: ["Cloud SQL", "BigQuery", "Bigtable", "Memorystore"], a: 2, e: "Bigtable is built for high-throughput, low-latency wide-column workloads such as time series and IoT." },
    { q: "Analysts want to run SQL over 50 TB of sales history with no infrastructure to manage. What should you use?", o: ["Cloud SQL", "BigQuery", "Firestore", "Spanner"], a: 1, e: "BigQuery is a serverless data warehouse built for large-scale analytical SQL." },
    { q: "Before running an expensive BigQuery query, you want to know how much data it will scan. What should you do?", o: ["Run it with LIMIT 10", "Use the --dry_run flag (or check the query validator)", "Check Cloud Monitoring", "Export the table first"], a: 1, e: "A dry run returns the bytes that would be processed without running the query or being charged. Note: LIMIT does NOT reduce bytes scanned." },
    { q: "A mobile app needs a database with real-time updates to clients and offline support, without managing servers. What should you use?", o: ["Firestore", "Bigtable", "Cloud SQL", "Spanner"], a: 0, e: "Firestore is a serverless document database with real-time listeners and offline sync SDKs for mobile and web." },
    { q: "A user has bigquery.dataViewer on a dataset but gets an error when running a query in their project. What is missing?", o: ["bigquery.admin", "bigquery.jobUser (permission to create query jobs)", "storage.objectViewer", "Owner"], a: 1, e: "Running a query creates a job. Users need bigquery.jobs.create (for example bigquery.jobUser) in the project where the query runs, plus data access." },
  ],
});

ACE.modules.push({
  id: "operations",
  short: "Monitoring & Logging",
  title: "Operations: Cloud Monitoring, Logging, Audit Logs & Troubleshooting",
  icon: "📈",
  domains: [3, 4],
  summary: "Keep solutions healthy: metrics, dashboards, alerts, log sinks, audit logs, and the tools for finding problems.",
  analogy: { emoji: "🩺", text: "Running production without monitoring is like <b>driving at night with no dashboard</b>. <b>Cloud Monitoring</b> is your speedometer and warning lights (metrics + alerts). <b>Cloud Logging</b> is the car's black box (what happened, line by line). <b>Audit logs</b> are the CCTV camera: who opened the door and when." },
  diagram: "ops",
  lessons: [
    { t: "Cloud Monitoring", h: `
      <ul>
        <li>Collects <b>metrics</b> from Google Cloud services automatically. For VMs, install the <b>Ops Agent</b> to get memory, disk-usage and app metrics. Without it, you only see hypervisor-level metrics such as CPU.</li>
        <li><b>Dashboards</b> (predefined and custom), <b>Metrics Explorer</b> (ad-hoc charts using PromQL or the builder).</li>
        <li><b>Alerting policies</b>: condition (e.g. CPU &gt; 80% for 5 min, or a log-based condition) → <b>notification channels</b> (email, SMS, Slack, PagerDuty, webhooks, Pub/Sub, mobile app).</li>
        <li><b>Uptime checks</b>: probe your URL from locations worldwide and alert if it's down.</li>
        <li><b>Metrics scope</b>: one "scoping" project can view metrics from many projects. Use it for a central operations team.</li>
        <li><b>Custom metrics</b> and <b>log-based metrics</b> (count specific log entries, e.g. errors).</li>
        <li>Also: <b>Managed Service for Prometheus</b> for GKE, and <b>SLO monitoring</b>.</li>
      </ul>` },
    { t: "Cloud Logging", h: `
      <ul>
        <li>Stores logs from Google Cloud services, the Ops Agent, apps (stdout on Cloud Run and GKE) and audit logs. Search them in <b>Logs Explorer</b> with the Logging query language, for example <code>resource.type="gce_instance" AND severity>=ERROR</code>.</li>
        <li><b>Log buckets</b>: <code>_Required</code> (audit/admin logs, 400 days, can't be changed) and <code>_Default</code> (30 days, configurable). You can also create custom buckets.</li>
        <li><b>Log Router + sinks</b>: export logs to <b>Cloud Storage</b> (cheap long-term archive), <b>BigQuery</b> (analysis), <b>Pub/Sub</b> (stream to Splunk or a SIEM), or another log bucket. Exclusion filters drop noisy logs to save money.</li>
        <li><b>Aggregated sinks</b> at the organization or folder level collect logs from all child projects.</li>
        <li>The sink's <b>writer identity</b> (a service account) needs permission on the destination, e.g. BigQuery Data Editor.</li>
      </ul>` },
    { t: "Cloud Audit Logs", h: `
      <table>
        <tr><th>Type</th><th>Records</th><th>Default</th></tr>
        <tr><td><b>Admin Activity</b></td><td>Changes to configuration or metadata (create VM, change IAM)</td><td>Always on, free, can't be disabled</td></tr>
        <tr><td><b>Data Access</b></td><td>Reading data or metadata, user data changes (read object, query table)</td><td><b>Off</b> (except BigQuery). You pay for the volume</td></tr>
        <tr><td><b>System Event</b></td><td>Google-initiated actions (live migration)</td><td>Always on</td></tr>
        <tr><td><b>Policy Denied</b></td><td>Access denied by a security policy (VPC Service Controls)</td><td>On</td></tr>
      </table>
      <p>Viewing audit logs needs <code>roles/logging.viewer</code>. Data Access logs need <code>roles/logging.privateLogViewer</code>.</p>` },
    { t: "Troubleshooting toolbox", h: `
      <ul>
        <li><b>Error Reporting</b>: groups application exceptions and errors.</li>
        <li><b>Cloud Trace</b>: request latency across services (distributed tracing).</li>
        <li><b>Cloud Profiler</b>: CPU and memory usage by function in production code.</li>
        <li><b>Network Intelligence Center → Connectivity Tests</b>: "why can't VM A reach B?" It checks routes and firewall rules.</li>
        <li><b>VPC Flow Logs</b>: samples of network traffic, for troubleshooting and security.</li>
        <li><b>Serial console output</b>: debug a VM that won't boot: <code>gcloud compute instances get-serial-port-output</code>.</li>
        <li><b>Active Assist / Recommender</b>: idle VMs, rightsizing, unused IPs, IAM recommendations.</li>
        <li><b>Google Cloud Service Health</b> / Status dashboard: is it a Google-side incident?</li>
      </ul>` },
  ],
  commands: [
    ["gcloud logging read 'resource.type=\"gce_instance\" AND severity>=ERROR' --limit=20 --freshness=1d", "Read recent error logs from VMs."],
    ["gcloud logging sinks create audit-to-bq bigquery.googleapis.com/projects/$PROJECT_ID/datasets/audit_logs --log-filter='logName:\"cloudaudit.googleapis.com\"'", "Export audit logs to BigQuery."],
    ["gcloud logging sinks create org-archive storage.googleapis.com/my-log-archive --organization=ORG_ID --include-children --log-filter='severity>=WARNING'", "Aggregated org-level sink to Cloud Storage."],
    ["gcloud logging metrics create error_count --description=\"App errors\" --log-filter='severity>=ERROR'", "Create a log-based metric."],
    ["gcloud compute instances get-serial-port-output web-1 --zone=us-central1-a", "See boot output of a VM (troubleshoot startup)."],
    ["curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh && sudo bash add-google-cloud-ops-agent-repo.sh --also-install", "Install the Ops Agent on a VM."],
  ],
  tips: [
    "\"Need memory/disk utilization metrics of VMs\" → install the <b>Ops Agent</b>.",
    "\"Keep logs for 7 years cheaply\" → <b>log sink to Cloud Storage</b> (Archive/Coldline). \"Analyze logs with SQL\" → sink to <b>BigQuery</b>. \"Send to third-party SIEM\" → sink to <b>Pub/Sub</b>.",
    "\"Collect logs from all projects in the org\" → <b>aggregated sink</b> at the org level with <code>--include-children</code>.",
    "\"Who deleted the VM?\" → <b>Admin Activity audit logs</b>. \"Who read the files in the bucket?\" → enable <b>Data Access audit logs</b> (before the event!).",
    "\"Monitor many projects from one place\" → add them to a <b>metrics scope</b>.",
    "\"Be notified when the website is down\" → <b>uptime check + alerting policy</b>.",
  ],
  lab: {
    title: "Uptime check, alerting policy and a log sink",
    goal: "Set up monitoring and log routing like an SRE would.",
    cost: "Free (small volume)",
    time: "40 min",
    steps: [
      { t: "Deploy something to monitor. Reuse the Cloud Run hello service:", c: "gcloud run deploy hello --image=us-docker.pkg.dev/cloudrun/container/hello --region=us-central1 --allow-unauthenticated\ngcloud run services describe hello --region=us-central1 --format=\"value(status.url)\"" },
      { t: "In the Console: <b>Monitoring → Uptime checks → Create</b>. Protocol HTTPS, hostname = your Cloud Run URL (without https://), check every 1 minute." },
      { t: "In the same wizard, create an <b>alert</b> and a <b>notification channel</b> (your email). Save it." },
      { t: "Look at the logs from the CLI:", c: "gcloud logging read 'resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"hello\"' --limit=5 --format=\"table(timestamp,severity,httpRequest.status)\"" },
      { t: "Create a BigQuery dataset and a sink that sends audit logs there:", c: "bq mk --dataset --location=US $PROJECT_ID:audit_logs\ngcloud logging sinks create audit-to-bq bigquery.googleapis.com/projects/$PROJECT_ID/datasets/audit_logs \\\n  --log-filter='logName:\"cloudaudit.googleapis.com\"'" },
      { t: "The command prints a <b>writer identity</b> (a service account). Grant it access to the dataset:", c: "WRITER=$(gcloud logging sinks describe audit-to-bq --format='value(writerIdentity)')\ngcloud projects add-iam-policy-binding $PROJECT_ID --member=\"$WRITER\" --role=roles/bigquery.dataEditor" },
      { t: "Do something that creates an audit log (e.g. <code>gcloud storage buckets create gs://$PROJECT_ID-audit-test --location=us-central1</code>). After a few minutes, query the new tables in the BigQuery console." },
      { t: "Open <b>IAM &amp; Admin → Audit Logs</b> and see where you would turn on Data Access logs per service." },
    ],
    cleanup: "gcloud run services delete hello --region=us-central1 --quiet\ngcloud logging sinks delete audit-to-bq --quiet\nbq rm -r -f $PROJECT_ID:audit_logs\ngcloud storage buckets delete gs://$PROJECT_ID-audit-test\n# Also delete the uptime check and alert policy in the Console",
  },
  quiz: [
    { q: "You need to see memory utilization of your Compute Engine VMs in Cloud Monitoring, but the metric isn't available. What should you do?", o: ["Enable the Compute Engine API", "Install the Ops Agent on the VMs", "Enable Data Access audit logs", "Use a larger machine type"], a: 1, e: "Memory and disk-usage metrics come from inside the guest OS, so they need the Ops Agent." },
    { q: "Compliance requires keeping all audit logs for 5 years at the lowest cost. What should you do?", o: ["Increase the _Default bucket retention to 5 years", "Create a log sink that exports audit logs to a Cloud Storage bucket using Archive or Coldline storage", "Export to BigQuery", "Take daily screenshots"], a: 1, e: "Cloud Storage (with a cold storage class and optionally a retention lock) is the cheapest long-term option for log archives." },
    { q: "Security wants to know who deleted a production VM yesterday. Where should you look?", o: ["Data Access audit logs", "Admin Activity audit logs", "VPC Flow Logs", "Cloud Trace"], a: 1, e: "Deleting a VM is a configuration change. It's always recorded in Admin Activity audit logs." },
    { q: "You must collect logs from all 200 projects in your organization into one BigQuery dataset. What is the most efficient approach?", o: ["Create a sink in each project", "Create an aggregated sink at the organization level with --include-children", "Use a script to copy logs every night", "Use a metrics scope"], a: 1, e: "Aggregated sinks at the org or folder level route logs from all child resources with a single configuration." },
    { q: "You want to be alerted by SMS when your public website stops responding. What should you configure?", o: ["An uptime check with an alerting policy and an SMS notification channel", "A log sink to Pub/Sub", "Cloud Trace", "A budget alert"], a: 0, e: "Uptime checks probe the endpoint from multiple locations, and the alerting policy sends notifications to your configured channels." },
    { q: "A VM fails to boot after a configuration change, and you can't SSH in. What should you check first?", o: ["Billing reports", "The serial port output of the VM", "VPC Flow Logs", "BigQuery audit tables"], a: 1, e: "Serial console output shows the boot process and startup-script errors even when SSH isn't available." },
  ],
});

ACE.modules.push({
  id: "iac",
  short: "IaC, Pub/Sub & Data",
  title: "Infrastructure as Code, Pub/Sub, Data Pipelines & CI/CD",
  icon: "🧩",
  domains: [2, 3],
  summary: "Automate infrastructure with Terraform, decouple apps with Pub/Sub, and know the data-processing services.",
  analogy: { emoji: "🍳", text: "<b>Infrastructure as Code</b> is a <b>recipe</b>: instead of cooking from memory each time (clicking in the Console), you write the recipe once and anyone can cook the exact same dish again. <b>Pub/Sub</b> is a <b>notice board</b>: the order team pins a note (message) once, and every team subscribed to that board (email, inventory, shipping) gets its own copy, at its own pace." },
  diagram: "iac",
  lessons: [
    { t: "Infrastructure as Code (IaC)", h: `
      <ul>
        <li><b>Terraform</b> (HashiCorp, HCL language) is the most common IaC tool for Google Cloud. Workflow: <code>terraform init</code> → <code>plan</code> → <code>apply</code> → (<code>destroy</code>).</li>
        <li><b>State</b>: Terraform tracks what it created in a state file. Teams store it in a <b>Cloud Storage backend</b> with locking.</li>
        <li><b>Infrastructure Manager</b>: Google's managed service that runs Terraform for you (with state, logs and IAM).</li>
        <li><b>Deployment Manager</b> (YAML/Jinja) is the old Google tool. Google ended support in 2026 and new users can't start with it. Use Terraform or Infrastructure Manager.</li>
        <li><b>Config Connector</b>: manage Google Cloud resources as Kubernetes objects.</li>
        <li>Benefits: repeatable environments (dev = prod), code review in Git, a version history, and fast disaster recovery.</li>
      </ul>
      <pre style="background:#0f172a;color:#e2e8f0;padding:12px;border-radius:10px;font-size:.82rem">resource "google_storage_bucket" "logs" {
  name     = "acme-logs-2026"
  location = "US"
  lifecycle_rule {
    condition { age = 90 }
    action    { type = "Delete" }
  }
}</pre>` },
    { t: "Pub/Sub messaging", h: `
      <ul>
        <li>Global, serverless, asynchronous messaging. <b>Publishers</b> send to a <b>topic</b>. Each <b>subscription</b> receives every message, and <b>subscribers</b> read from a subscription.</li>
        <li>Delivery: <b>pull</b> (subscriber asks for messages) or <b>push</b> (Pub/Sub POSTs to an HTTPS endpoint such as Cloud Run). Plus <b>BigQuery</b> and <b>Cloud Storage</b> subscriptions that write directly.</li>
        <li>At-least-once delivery. Messages must be <b>acknowledged</b> before the ack deadline, or they're redelivered. Exactly-once and ordering keys are optional.</li>
        <li>Default retention 7 days (up to 31). <b>Dead-letter topics</b> catch messages that keep failing.</li>
        <li>Use it to decouple microservices, buffer traffic spikes, fan out events, and ingest streaming data.</li>
      </ul>` },
    { t: "Data processing services (know what each does)", h: `
      <table>
        <tr><th>Service</th><th>What it is</th></tr>
        <tr><td><b>Dataflow</b></td><td>Serverless stream and batch processing (Apache Beam). Example: Pub/Sub → transform → BigQuery.</td></tr>
        <tr><td><b>Dataproc</b></td><td>Managed <b>Hadoop/Spark</b> clusters that start in about 90 seconds. Lift-and-shift of existing Spark jobs.</td></tr>
        <tr><td><b>Cloud Composer</b></td><td>Managed <b>Apache Airflow</b> for orchestrating workflows (DAGs).</td></tr>
        <tr><td><b>Data Fusion</b></td><td>Visual, code-free ETL pipelines.</td></tr>
        <tr><td><b>Cloud Scheduler</b></td><td>Managed cron: trigger HTTP, Pub/Sub or App Engine on a schedule.</td></tr>
        <tr><td><b>Cloud Tasks</b></td><td>Queue of individual tasks with rate limits and retries.</td></tr>
        <tr><td><b>Workflows</b></td><td>Serverless orchestration of API and service calls.</td></tr>
        <tr><td><b>Vertex AI</b></td><td>Machine learning platform: train, deploy, and use Gemini models.</td></tr>
      </table>` },
    { t: "CI/CD on Google Cloud", h: `
      <ul>
        <li><b>Cloud Build</b>: serverless CI. Runs steps in containers from a <code>cloudbuild.yaml</code>. Triggers on Git pushes (GitHub, GitLab, Bitbucket).</li>
        <li><b>Artifact Registry</b>: stores container images and packages built by CI.</li>
        <li><b>Cloud Deploy</b>: managed continuous delivery to GKE and Cloud Run, with promotion through dev → staging → prod and approvals.</li>
        <li>Typical flow: <i>git push → Cloud Build (test, build image) → Artifact Registry → Cloud Deploy → GKE or Cloud Run</i>.</li>
      </ul>` },
  ],
  commands: [
    ["terraform init && terraform plan && terraform apply", "The core Terraform workflow."],
    ["gcloud pubsub topics create orders", "Create a topic."],
    ["gcloud pubsub subscriptions create orders-email --topic=orders --ack-deadline=30", "Create a pull subscription."],
    ["gcloud pubsub subscriptions create orders-push --topic=orders --push-endpoint=https://my-service-xyz.run.app/", "Create a push subscription."],
    ["gcloud pubsub topics publish orders --message='{\"id\":42}'", "Publish a message."],
    ["gcloud pubsub subscriptions pull orders-email --auto-ack --limit=5", "Pull and acknowledge messages."],
    ["gcloud scheduler jobs create pubsub nightly --schedule=\"0 2 * * *\" --topic=orders --message-body=run --location=us-central1", "Cron job that publishes to Pub/Sub every night at 2 AM."],
    ["gcloud builds submit --config=cloudbuild.yaml .", "Run a Cloud Build pipeline."],
  ],
  tips: [
    "\"Repeatably create identical environments\" / \"version-control infrastructure\" → <b>Terraform</b> (or Infrastructure Manager).",
    "\"Decouple services\", \"absorb spikes\", \"asynchronous\", \"fan out to many consumers\" → <b>Pub/Sub</b>.",
    "\"Existing Hadoop/Spark jobs, minimal changes\" → <b>Dataproc</b>. \"New serverless streaming pipeline\" → <b>Dataflow</b>.",
    "\"Orchestrate a multi-step data workflow with dependencies (Airflow)\" → <b>Cloud Composer</b>.",
    "\"Run a job every hour without a VM\" → <b>Cloud Scheduler</b> (to trigger Cloud Run, functions or Pub/Sub).",
    "\"Automatically build and test on every git push\" → <b>Cloud Build triggers</b>.",
  ],
  lab: {
    title: "Terraform a bucket + build a Pub/Sub fan-out",
    goal: "Create infrastructure with Terraform in Cloud Shell, then see fan-out messaging with Pub/Sub.",
    cost: "Free",
    time: "40 min",
    steps: [
      { t: "Create a Terraform folder and a main.tf in Cloud Shell (Terraform is preinstalled):", c: "mkdir -p ~/tf-lab && cd ~/tf-lab\ncat > main.tf <<EOF\nprovider \"google\" {\n  project = \"$PROJECT_ID\"\n  region  = \"us-central1\"\n}\nresource \"google_storage_bucket\" \"demo\" {\n  name     = \"$PROJECT_ID-tf-demo\"\n  location = \"US\"\n  uniform_bucket_level_access = true\n  force_destroy = true\n}\nresource \"google_pubsub_topic\" \"orders\" {\n  name = \"orders\"\n}\nEOF" },
      { t: "Initialize, plan and apply. Read the plan carefully before you type <i>yes</i>:", c: "terraform init\nterraform plan\nterraform apply" },
      { t: "Verify what Terraform created, then look at the state:", c: "gcloud storage buckets list --filter=\"name~tf-demo\"\ngcloud pubsub topics list\nterraform state list" },
      { t: "Create two subscriptions on the Terraform-managed topic (fan-out):", c: "gcloud pubsub subscriptions create email-sub --topic=orders\ngcloud pubsub subscriptions create stock-sub --topic=orders" },
      { t: "Publish 3 messages, then pull from <b>each</b> subscription. Both receive all 3:", c: "for i in 1 2 3; do gcloud pubsub topics publish orders --message=\"order-$i\"; done\ngcloud pubsub subscriptions pull email-sub --auto-ack --limit=10\ngcloud pubsub subscriptions pull stock-sub --auto-ack --limit=10" },
      { t: "Delete the subscriptions, then destroy everything Terraform created:", c: "gcloud pubsub subscriptions delete email-sub stock-sub\nterraform destroy" },
    ],
  },
  quiz: [
    { q: "Your team wants to create identical dev, staging and prod environments, keep the infrastructure definitions in Git and review changes before applying them. What should you use?", o: ["Bash scripts with gcloud", "Terraform (or Infrastructure Manager) with plan before apply", "Click through the Console carefully", "Deployment Manager, since it's the newest tool"], a: 1, e: "Terraform is declarative IaC. 'plan' shows changes for review, and the same code can deploy every environment. Deployment Manager is discontinued." },
    { q: "An order service must notify email, inventory and analytics services. Each must get every order, and the order service must not wait for them. What should you use?", o: ["Direct HTTP calls to each service", "A Pub/Sub topic with one subscription per consuming service", "A shared Cloud SQL table", "Cloud Tasks"], a: 1, e: "Pub/Sub fan-out: each subscription receives its own copy of every message, and publishing is asynchronous." },
    { q: "A company has hundreds of existing Apache Spark jobs on-premises and wants to move them to Google Cloud with minimal code changes. Which service?", o: ["Dataflow", "Dataproc", "BigQuery", "Cloud Composer"], a: 1, e: "Dataproc runs managed Hadoop and Spark clusters, so existing jobs work with little or no change." },
    { q: "You need to trigger a Cloud Run job every night at 1 AM without running any VM. What should you use?", o: ["A cron job on a Compute Engine VM", "Cloud Scheduler", "Pub/Sub alone", "Cloud Composer"], a: 1, e: "Cloud Scheduler is a fully managed cron service that can call HTTP endpoints, Pub/Sub or Cloud Run jobs." },
    { q: "A Pub/Sub subscriber crashes before acknowledging a message. What happens to the message?", o: ["It's lost", "It's redelivered after the acknowledgment deadline expires", "It goes to Cloud Storage", "It's deleted from the topic"], a: 1, e: "Pub/Sub uses at-least-once delivery. Unacknowledged messages are redelivered after the ack deadline." },
    { q: "Every push to the main branch should automatically run tests, build a container image and store it. What should you use?", o: ["Cloud Build trigger + Artifact Registry", "Cloud Scheduler + Compute Engine", "Dataflow", "Cloud Composer"], a: 0, e: "Cloud Build triggers run your build steps on Git events and push the resulting images to Artifact Registry." },
  ],
});
