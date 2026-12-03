/* Modules 6–10: VPC, Compute Engine, Load balancing, GKE, Serverless */
ACE.modules.push({
  id: "vpc",
  short: "VPC Networking",
  title: "VPC Networks, Subnets, Firewalls & Hybrid Connectivity",
  icon: "🌐",
  domains: [2, 4],
  summary: "Build private networks: global VPCs, regional subnets, firewall rules, Cloud NAT, VPN and Shared VPC.",
  analogy: { emoji: "🏘️", text: "A <b>VPC</b> is a <b>gated community</b> that stretches across many cities (regions). Each <b>subnet</b> is a street in one city, with its own house-number range (IP range). <b>Firewall rules</b> are the security guards at each gate. <b>Cloud NAT</b> is a mail room: residents can send letters out, but strangers can't walk in. <b>Cloud VPN</b> is a private tunnel to your old office (on-premises)." },
  diagram: "vpc",
  lessons: [
    { t: "VPC basics", h: `
      <ul>
        <li>A <b>VPC network</b> is <b>global</b>. <b>Subnets</b> are <b>regional</b>. A VPC belongs to one project.</li>
        <li><b>Auto mode</b> VPC: one subnet is created automatically in every region (<code>10.128.0.0/9</code> range). The <code>default</code> network is auto mode and comes with permissive firewall rules (SSH, RDP, ICMP open to the world).</li>
        <li><b>Custom mode</b> VPC: you create subnets and choose the ranges. ✅ Recommended for production. You can convert auto → custom, but not back.</li>
        <li>Subnet IP ranges can be <b>expanded</b> without downtime (<code>gcloud compute networks subnets expand-ip-range</code>), never shrunk. Ranges can't overlap within a VPC.</li>
        <li>Each subnet reserves <b>4 IPs</b> (network, gateway, second-to-last, broadcast). A /29 is the smallest IPv4 range.</li>
        <li><b>Alias IP ranges</b> (secondary ranges) are used by GKE for pod and service IPs.</li>
      </ul>` },
    { t: "IP addresses", h: `
      <ul>
        <li><b>Internal IP</b>: from the subnet. Used for VM-to-VM traffic inside the VPC (even across regions).</li>
        <li><b>External IP</b>: <b>ephemeral</b> (changes when the VM stops) or <b>static</b> (reserved, kept until you release it). External IPv4 addresses are billed, and a reserved one is billed even when no VM uses it.</li>
        <li>You can also <b>reserve a static internal IP</b> for a VM.</li>
        <li><b>Cloud DNS</b>: managed DNS with public and private zones. Internal DNS names: <code>VM_NAME.ZONE.c.PROJECT_ID.internal</code>.</li>
      </ul>` },
    { t: "Firewall rules", h: `
      <ul>
        <li>Defined per VPC, applied to VM instances. <b>Stateful</b>: if traffic is allowed in, the reply is allowed out automatically.</li>
        <li>Parts: <b>direction</b> (ingress/egress), <b>action</b> (allow/deny), <b>priority</b> (0–65535; <b>lower number wins</b>; default 1000), <b>targets</b> (all instances, <b>network tags</b>, or <b>service accounts</b>), <b>source/destination</b> (IP ranges, tags, SAs), <b>protocols/ports</b>.</li>
        <li><b>Implied rules</b> (priority 65535, can't be deleted): <b>deny all ingress</b>, <b>allow all egress</b>.</li>
        <li>Prefer targeting by <b>service account</b> over network tags. Tags can be changed by anyone who can edit the VM.</li>
        <li><b>SSH to private VMs:</b> use <b>Identity-Aware Proxy (IAP) TCP forwarding</b>. Allow ingress from <code>35.235.240.0/20</code> on port 22, and grant <code>roles/iap.tunnelResourceAccessor</code>. No external IP needed.</li>
        <li><b>Hierarchical firewall policies</b> at the org or folder level enforce rules across many VPCs.</li>
        <li><b>VPC Flow Logs</b> (per subnet) and <b>Firewall Rules Logging</b> help you troubleshoot and audit traffic.</li>
      </ul>` },
    { t: "Reaching outside the VPC", h: `
      <table>
        <tr><th>Need</th><th>Use</th></tr>
        <tr><td>Private VMs need outbound internet (updates)</td><td><b>Cloud NAT</b> (regional, needs a Cloud Router)</td></tr>
        <tr><td>Private VMs need Google APIs (Storage, BigQuery)</td><td><b>Private Google Access</b> (turned on per subnet)</td></tr>
        <tr><td>Encrypted link to on-premises over the internet</td><td><b>Cloud VPN</b>. HA VPN = 99.99% SLA, up to ~3 Gbps per tunnel</td></tr>
        <tr><td>High-bandwidth private link to on-premises</td><td><b>Dedicated Interconnect</b> (10, 100 or 400 Gbps links, in a colocation facility) or <b>Partner Interconnect</b> (50 Mbps–50 Gbps through a provider)</td></tr>
        <tr><td>Exchange routes dynamically (BGP)</td><td><b>Cloud Router</b></td></tr>
        <tr><td>Connect two VPCs privately</td><td><b>VPC Network Peering</b> (not transitive; IP ranges can't overlap)</td></tr>
        <tr><td>Central network team, many projects share one network</td><td><b>Shared VPC</b>: a <i>host project</i> shares subnets with <i>service projects</i></td></tr>
      </table>` },
  ],
  commands: [
    ["gcloud compute networks create my-vpc --subnet-mode=custom", "Create a custom-mode VPC."],
    ["gcloud compute networks subnets create subnet-a --network=my-vpc --region=us-central1 --range=10.0.1.0/24 --enable-private-ip-google-access", "Create a subnet with Private Google Access turned on."],
    ["gcloud compute networks subnets expand-ip-range subnet-a --region=us-central1 --prefix-length=20", "Make the subnet bigger without downtime."],
    ["gcloud compute firewall-rules create allow-web --network=my-vpc --direction=INGRESS --action=ALLOW --rules=tcp:80,tcp:443 --target-tags=web --source-ranges=0.0.0.0/0", "Allow HTTP/HTTPS to VMs tagged 'web'."],
    ["gcloud compute firewall-rules create allow-iap-ssh --network=my-vpc --allow=tcp:22 --source-ranges=35.235.240.0/20", "Allow SSH through IAP only."],
    ["gcloud compute routers create nat-router --network=my-vpc --region=us-central1", "Create a Cloud Router (needed for Cloud NAT)."],
    ["gcloud compute routers nats create my-nat --router=nat-router --region=us-central1 --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges", "Create Cloud NAT."],
    ["gcloud compute addresses create web-ip --region=us-central1", "Reserve a static external IP."],
  ],
  tips: [
    "\"VMs have no external IP but must download patches\" → <b>Cloud NAT</b>. \"…must reach Cloud Storage\" → <b>Private Google Access</b>.",
    "\"Subnet is running out of IPs\" → <b>expand the IP range</b> (no need to recreate anything).",
    "\"Securely SSH into VMs without external IPs\" → <b>IAP TCP forwarding</b> (<code>gcloud compute ssh vm --tunnel-through-iap</code>).",
    "\"Central network team controls the network; app teams use it in their own projects\" → <b>Shared VPC</b>.",
    "\"VPC A peers with B and B with C — can A reach C?\" → <b>No</b>, peering is not transitive.",
    "A higher-priority (lower number) <b>deny</b> rule beats a lower-priority allow rule.",
  ],
  lab: {
    title: "Build a custom VPC with firewall rules, IAP SSH and Cloud NAT",
    goal: "Create a production-style network and connect to a VM that has no external IP.",
    cost: "A few cents (e2-micro VM + NAT for ~30 min)",
    time: "40 min",
    steps: [
      { t: "Create a custom VPC and two subnets in different regions:", c: "gcloud compute networks create lab-vpc --subnet-mode=custom\ngcloud compute networks subnets create sub-us --network=lab-vpc --region=us-central1 --range=10.10.1.0/24 --enable-private-ip-google-access\ngcloud compute networks subnets create sub-eu --network=lab-vpc --region=europe-west1 --range=10.10.2.0/24" },
      { t: "Allow internal traffic and IAP SSH:", c: "gcloud compute firewall-rules create lab-allow-internal --network=lab-vpc --allow=tcp,udp,icmp --source-ranges=10.10.0.0/16\ngcloud compute firewall-rules create lab-allow-iap --network=lab-vpc --allow=tcp:22 --source-ranges=35.235.240.0/20" },
      { t: "Create two VMs <b>without external IPs</b>, one in each region:", c: "gcloud compute instances create vm-us --zone=us-central1-a --machine-type=e2-micro --subnet=sub-us --no-address\ngcloud compute instances create vm-eu --zone=europe-west1-b --machine-type=e2-micro --subnet=sub-eu --no-address" },
      { t: "SSH to vm-us through IAP, then ping vm-eu by its internal name (cross-region, private):", c: "gcloud compute ssh vm-us --zone=us-central1-a --tunnel-through-iap\n# inside the VM:\nping -c 3 vm-eu.europe-west1-b\ncurl -m 5 https://example.com   # this fails: no internet access yet\nexit" },
      { t: "Add Cloud NAT for us-central1:", c: "gcloud compute routers create lab-router --network=lab-vpc --region=us-central1\ngcloud compute routers nats create lab-nat --router=lab-router --region=us-central1 --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges" },
      { t: "SSH again and run <code>curl -m 5 https://example.com</code>. It works now (outbound through NAT). The VM still can't be reached from the internet." },
      { t: "Open <b>VPC network → VPC networks → lab-vpc</b> in the Console and look at the subnets, firewall rules and routes tabs." },
    ],
    cleanup: "gcloud compute instances delete vm-us --zone=us-central1-a --quiet\ngcloud compute instances delete vm-eu --zone=europe-west1-b --quiet\ngcloud compute routers delete lab-router --region=us-central1 --quiet\ngcloud compute firewall-rules delete lab-allow-internal lab-allow-iap --quiet\ngcloud compute networks subnets delete sub-us --region=us-central1 --quiet\ngcloud compute networks subnets delete sub-eu --region=europe-west1 --quiet\ngcloud compute networks delete lab-vpc --quiet",
  },
  quiz: [
    { q: "VMs in a private subnet have no external IP addresses. They need to download OS updates from the internet, but must not be reachable from the internet. What should you configure?", o: ["Assign ephemeral external IPs", "Cloud NAT on a Cloud Router for that region", "VPC Peering", "Private Google Access"], a: 1, e: "Cloud NAT allows outbound connections from private VMs and blocks inbound connections started from the internet." },
    { q: "Your subnet 10.0.0.0/24 is almost out of IP addresses. What is the simplest fix with no downtime?", o: ["Create a new VPC", "Expand the subnet's IP range to a larger prefix, for example /22", "Delete old VMs", "Add a secondary VPC with peering"], a: 1, e: "Subnet primary ranges can be expanded in place without disrupting VMs (but they can never be shrunk)." },
    { q: "VM-A is in us-central1 and VM-B is in asia-south1, in the same custom VPC. How can they communicate privately?", o: ["They need a Cloud VPN", "They can talk directly using internal IPs; VPCs are global", "They need VPC Peering", "Only through external IPs"], a: 1, e: "A VPC is global. Subnets in different regions are routable to each other by internal IP (if firewall rules allow it)." },
    { q: "A firewall rule with priority 1000 ALLOWS tcp:22 from anywhere. Another rule with priority 500 DENIES tcp:22 from anywhere. What happens to SSH traffic?", o: ["Allowed, because allow rules win", "Denied, because the lower priority number (500) takes precedence", "Allowed, because 1000 is higher", "Depends on the order the rules were created"], a: 1, e: "Lower number = higher priority. The deny at 500 is evaluated first and wins." },
    { q: "Several app teams have their own projects, but the network team must centrally manage subnets and firewall rules. What should you use?", o: ["VPC Peering between all projects", "Shared VPC with a host project and service projects", "One project for all teams", "Cloud VPN between projects"], a: 1, e: "Shared VPC lets a host project own the network while service projects deploy resources into its subnets. The network team keeps control." },
    { q: "You need a 20 Gbps private, non-internet connection between your data center and Google Cloud. Your data center is in a supported colocation facility. What should you choose?", o: ["HA VPN", "Dedicated Interconnect", "Cloud NAT", "VPC Peering"], a: 1, e: "Dedicated Interconnect provides high-capacity physical links (10 Gbps and up, and you can combine them) that don't use the public internet. VPN goes over the internet with lower per-tunnel bandwidth." },
    { q: "You need SSH access to VMs that have no external IPs, without a bastion host. What is Google's recommended approach?", o: ["Assign external IPs temporarily", "Identity-Aware Proxy TCP forwarding, with a firewall rule allowing 35.235.240.0/20 on port 22", "Cloud NAT", "Open port 22 to 0.0.0.0/0"], a: 1, e: "IAP TCP forwarding tunnels SSH through Google, checks IAM (IAP-secured Tunnel User), and needs ingress from IAP's range only." },
  ],
});

ACE.modules.push({
  id: "compute",
  short: "Compute Engine",
  title: "Compute Engine: Virtual Machines in Depth",
  icon: "🖥️",
  domains: [2, 3],
  summary: "Create and manage VMs: machine types, disks, images, snapshots, startup scripts, Spot VMs and cost savings.",
  analogy: { emoji: "🚚", text: "A VM is like <b>renting a truck</b>. You pick the size (<b>machine type</b>), choose what's already loaded in the back (the <b>image</b>), and can attach extra trailers (<b>disks</b>). A <b>snapshot</b> is a photo of the cargo, so you can load an identical truck in another city. <b>Spot VMs</b> are cheap trucks the rental company can take back at short notice." },
  diagram: "gce",
  lessons: [
    { t: "Creating a VM: the choices", h: `
      <ul>
        <li><b>Zone</b>: VMs are zonal.</li>
        <li><b>Machine type</b>: predefined (e.g. <code>e2-standard-4</code> = 4 vCPU, 16 GB), shared-core (<code>e2-micro</code>, <code>e2-small</code>) or <b>custom</b> (e.g. 6 vCPU + 20 GB). Change the machine type later by <b>stopping</b> the VM, editing it and starting it again.</li>
        <li><b>Boot disk image</b>: public (Debian, Ubuntu, Windows…), custom, or from a machine image.</li>
        <li><b>Service account + scopes</b>, <b>network/subnet</b>, <b>network tags</b>, <b>labels</b>, <b>metadata</b>.</li>
        <li><b>Startup script</b>: metadata key <code>startup-script</code> runs on every boot. Great for installing software.</li>
        <li><b>Availability policy</b>: on host maintenance → <b>live migrate</b> (default, no downtime) or terminate. Automatic restart on crash.</li>
        <li><b>Shielded VM</b> (secure boot, vTPM) and <b>Confidential VM</b> (memory encrypted while in use).</li>
      </ul>` },
    { t: "Disks & storage options", h: `
      <table>
        <tr><th>Type</th><th>Notes</th></tr>
        <tr><td><b>Persistent Disk</b>: pd-standard (HDD), pd-balanced (SSD, default), pd-ssd</td><td>Network block storage. Zonal or <b>regional</b> (synchronously replicated to 2 zones). Can be resized up while running.</td></tr>
        <tr><td><b>Hyperdisk</b> (Balanced, Extreme, Throughput)</td><td>Newer. IOPS and throughput are set separately from size.</td></tr>
        <tr><td><b>Local SSD</b></td><td>Physically attached, very fast, but <b>data is lost</b> when the VM stops. Use it for scratch and cache.</td></tr>
        <tr><td><b>Filestore</b></td><td>Managed NFS file shares for many VMs at once.</td></tr>
      </table>
      <p>A persistent disk can be attached to <b>multiple VMs in read-only mode</b>, but read-write to only one (except with special multi-writer modes).</p>` },
    { t: "Images, snapshots & machine images", h: `
      <ul>
        <li><b>Snapshot</b>: backup of <i>one disk</i>. Incremental and stored in multi-region or regional storage. Use <b>snapshot schedules</b> for automatic backups. Use for backup and restore, or to move a disk to another zone or region.</li>
        <li><b>Custom image</b>: a reusable boot disk template ("golden image") to create many identical VMs. You can share images across projects and group them into <b>image families</b>; the family always points to the latest image.</li>
        <li><b>Machine image</b>: backup of a <i>whole VM</i> (all disks + config + metadata).</li>
        <li><b>Move a VM to another zone</b>: snapshot the disk(s) → create disk(s) in the new zone → create the VM → delete the old one.</li>
      </ul>` },
    { t: "Pricing & cost optimization", h: `
      <ul>
        <li>Billed <b>per second</b> (1-minute minimum). A <b>stopped</b> VM costs nothing for CPU and RAM, but you still pay for its <b>disks</b> and static IPs.</li>
        <li><b>Spot VMs</b> (newer version of preemptible VMs): 60–91% cheaper. Google can stop them anytime with 30 seconds' notice. Use for batch jobs, CI and fault-tolerant work.</li>
        <li><b>Sustained use discounts</b>: automatic, for running a VM a large part of the month (N1, N2 and some others; not E2).</li>
        <li><b>Committed use discounts</b>: 1 or 3 years, up to ~57% off (more for memory-optimized).</li>
        <li><b>Rightsizing recommendations</b>: the Recommender suggests smaller machine types for idle or underused VMs.</li>
        <li><b>Sole-tenant nodes</b>: dedicated physical servers, for licensing or compliance needs.</li>
        <li><b>Google Cloud Marketplace</b>: deploy ready-made software (WordPress, databases) in a few clicks.</li>
      </ul>` },
  ],
  commands: [
    ["gcloud compute instances create web-1 --zone=us-central1-a --machine-type=e2-medium --image-family=debian-12 --image-project=debian-cloud --tags=web", "Create a VM from a public image family."],
    ["gcloud compute instances create web-2 --zone=us-central1-a --metadata-from-file=startup-script=startup.sh", "Create a VM with a startup script."],
    ["gcloud compute instances stop web-1 --zone=us-central1-a && gcloud compute instances set-machine-type web-1 --zone=us-central1-a --machine-type=e2-standard-4", "Change machine type (VM must be stopped)."],
    ["gcloud compute disks resize data-disk --size=200GB --zone=us-central1-a", "Grow a disk (can't shrink)."],
    ["gcloud compute disks snapshot web-1 --zone=us-central1-a --snapshot-names=web-1-snap", "Snapshot a disk."],
    ["gcloud compute images create web-golden --source-disk=web-1 --source-disk-zone=us-central1-a --family=web", "Create a custom image in an image family."],
    ["gcloud compute instances create batch-1 --provisioning-model=SPOT --instance-termination-action=STOP", "Create a Spot VM."],
    ["gcloud compute ssh web-1 --zone=us-central1-a", "SSH into a VM (gcloud manages the SSH keys)."],
  ],
  tips: [
    "\"Cheapest option for fault-tolerant batch processing\" → <b>Spot VMs</b>.",
    "\"Need to change the machine type\" → <b>stop</b> the VM first.",
    "\"Move a VM to another zone or region\" → <b>snapshot → new disk → new VM</b>.",
    "\"Data must survive a zone failure for a stateful VM\" → <b>regional persistent disk</b>.",
    "\"Scratch space with highest IOPS, data loss is fine\" → <b>Local SSD</b>.",
    "\"Same software preinstalled on every new VM\" → a <b>custom image</b> (or a startup script, which is slower at boot).",
  ],
  lab: {
    title: "Launch a web server VM with a startup script, then snapshot it",
    goal: "Create a VM that installs nginx automatically, reach it in your browser, and practise backups.",
    cost: "Free tier eligible (e2-micro in us-central1)",
    time: "40 min",
    steps: [
      { t: "Create a startup script:", c: "cat > startup.sh <<'EOF'\n#!/bin/bash\napt-get update\napt-get install -y nginx\necho \"<h1>Hello from $(hostname) 👋</h1>\" > /var/www/html/index.html\nEOF" },
      { t: "Create the VM with tag <code>web</code>:", c: "gcloud compute instances create web-1 --zone=us-central1-a --machine-type=e2-micro \\\n  --image-family=debian-12 --image-project=debian-cloud \\\n  --tags=web --metadata-from-file=startup-script=startup.sh" },
      { t: "Allow HTTP to tagged VMs (default network):", c: "gcloud compute firewall-rules create allow-http-web --network=default --allow=tcp:80 --target-tags=web --source-ranges=0.0.0.0/0" },
      { t: "Get the external IP and open it in your browser (wait about 1 minute for nginx):", c: "gcloud compute instances describe web-1 --zone=us-central1-a --format=\"value(networkInterfaces[0].accessConfigs[0].natIP)\"" },
      { t: "Take a snapshot of the boot disk:", c: "gcloud compute disks snapshot web-1 --zone=us-central1-a --snapshot-names=web-1-snap" },
      { t: "\"Move\" the server to another zone. Create a disk from the snapshot in us-central1-b, then a VM from that disk:", c: "gcloud compute disks create web-1-copy --zone=us-central1-b --source-snapshot=web-1-snap\ngcloud compute instances create web-1b --zone=us-central1-b --machine-type=e2-micro --disk=name=web-1-copy,boot=yes --tags=web" },
      { t: "Open web-1b's external IP. It serves the same page (hostname shows web-1 because the file was copied with the disk!)." },
    ],
    cleanup: "gcloud compute instances delete web-1 --zone=us-central1-a --quiet\ngcloud compute instances delete web-1b --zone=us-central1-b --quiet\ngcloud compute snapshots delete web-1-snap --quiet\ngcloud compute firewall-rules delete allow-http-web --quiet",
  },
  quiz: [
    { q: "You run a nightly video-transcoding batch job that can restart if interrupted. You want the LOWEST compute cost. What should you use?", o: ["Committed use discounts", "Spot VMs", "Sole-tenant nodes", "Larger standard VMs to finish faster"], a: 1, e: "Spot VMs give the biggest discount (up to 91%) for workloads that can tolerate being stopped." },
    { q: "A VM in us-central1-a must be moved to europe-west1-b. What is the recommended process?", o: ["Edit the VM and change its zone", "Snapshot its disks, create disks from the snapshots in europe-west1-b, create a new VM, delete the old one", "Use VPC Peering", "Export the VM to a bucket and import it in Europe"], a: 1, e: "Snapshots are stored globally (multi-region) and can be restored in any zone. You can't edit the zone of an existing VM." },
    { q: "You need to increase a VM's memory from 4 GB to 16 GB. What must you do first?", o: ["Nothing, it can be done live", "Stop the VM, change the machine type, start it", "Delete and recreate the VM", "Add a second disk"], a: 1, e: "Changing the machine type requires the VM to be stopped." },
    { q: "A database VM needs storage that survives a zone outage with no data loss. What should you use?", o: ["Local SSD", "Regional persistent disk", "Zonal pd-standard with daily snapshots", "Cloud Storage FUSE"], a: 1, e: "A regional persistent disk replicates synchronously to two zones in the region, so you can fail over with zero data loss (RPO = 0)." },
    { q: "Every new VM must have the company's security agent preinstalled and boot quickly. What is the BEST approach?", o: ["A startup script that installs the agent", "A custom image with the agent installed, in an image family", "Install it manually after creation", "Use the Marketplace"], a: 1, e: "A custom (golden) image already contains the software, so VMs boot ready to go. Image families make it easy to always use the latest version." },
    { q: "You stopped a VM to save money. Which charges continue?", o: ["vCPU and memory", "Persistent disks and any reserved static IPs", "Nothing", "Only the license fee"], a: 1, e: "Stopped VMs don't incur CPU or RAM charges, but attached persistent disks and reserved static IP addresses are still billed." },
  ],
});

ACE.modules.push({
  id: "load-balancing",
  short: "Load Balancing & MIGs",
  title: "Instance Groups, Autoscaling & Cloud Load Balancing",
  icon: "⚖️",
  domains: [2, 3],
  summary: "Make apps scalable and highly available with instance templates, managed instance groups, autoscalers and load balancers.",
  analogy: { emoji: "🏬", text: "A <b>load balancer</b> is the <b>receptionist</b> at a busy service center. Customers come to one front desk (one IP) and get sent to a free counter (a healthy VM). The <b>managed instance group</b> is the team of identical clerks. The <b>autoscaler</b> is the manager who calls in extra clerks when the queue grows and sends them home when it's quiet. <b>Health checks</b> make sure nobody is sent to a counter where the clerk is on a break." },
  diagram: "lb",
  lessons: [
    { t: "Instance templates & managed instance groups (MIGs)", h: `
      <ul>
        <li><b>Instance template</b>: saved VM configuration (machine type, image, disks, startup script, tags, SA). Templates are <b>immutable</b>. To change one, create a new template.</li>
        <li><b>Managed instance group (MIG)</b>: identical VMs made from a template. It gives you:
          <ul>
            <li><b>Autoscaling</b> (CPU, LB serving capacity, Cloud Monitoring metrics, schedules)</li>
            <li><b>Autohealing</b>: recreates VMs that fail an application <b>health check</b></li>
            <li><b>Regional MIG</b>: spreads VMs across zones (✅ high availability)</li>
            <li><b>Rolling updates</b>: switch to a new template gradually (<code>maxSurge</code>, <code>maxUnavailable</code>). Canary: update just a few VMs first.</li>
          </ul></li>
        <li><b>Unmanaged instance group</b>: a group of different VMs you manage yourself. No autoscaling or autohealing. Mainly used to put existing VMs behind a load balancer.</li>
        <li><b>Stateful MIGs</b> keep disks and names for stateful apps.</li>
      </ul>` },
    { t: "Choosing a load balancer", h: `
      <table>
        <tr><th>Load balancer</th><th>Layer / traffic</th><th>Scope</th><th>Use when</th></tr>
        <tr><td><b>Application LB (external)</b></td><td>L7 HTTP/HTTPS</td><td>Global (or regional)</td><td>Websites and APIs, URL-path routing, SSL termination, Cloud CDN, Cloud Armor</td></tr>
        <tr><td><b>Application LB (internal)</b></td><td>L7 HTTP/HTTPS</td><td>Regional / cross-region</td><td>Internal microservices</td></tr>
        <tr><td><b>Proxy Network LB (external)</b></td><td>L4 TCP / SSL proxy</td><td>Global</td><td>Non-HTTP TCP apps that need global reach</td></tr>
        <tr><td><b>Passthrough Network LB (external)</b></td><td>L4 TCP/UDP, keeps client IP</td><td>Regional</td><td>UDP (gaming, VoIP), or any protocol where backends must see the client's source IP</td></tr>
        <tr><td><b>Passthrough Network LB (internal)</b></td><td>L4 TCP/UDP</td><td>Regional</td><td>Internal TCP/UDP services, such as a database tier</td></tr>
      </table>
      <p>How to decide: <b>HTTP(S)?</b> → Application LB. <b>External or internal?</b> <b>Global or regional?</b> <b>Need to keep the client IP or use UDP?</b> → Passthrough Network LB.</p>` },
    { t: "How the HTTP(S) load balancer fits together", h: `
      <ol>
        <li><b>Forwarding rule</b>: the external IP + port.</li>
        <li><b>Target HTTP(S) proxy</b>: holds the SSL certificate (Google-managed certificates renew automatically).</li>
        <li><b>URL map</b>: routes by host or path, for example <code>/video/*</code> → video backend, <code>/*</code> → web backend.</li>
        <li><b>Backend service</b>: points to backends (MIGs, NEGs for Cloud Run/GKE, or buckets via backend buckets) and has a <b>health check</b>, session affinity, CDN and Armor settings.</li>
      </ol>
      <div class="note">Firewall: allow health checks from <code>35.191.0.0/16</code> and <code>130.211.0.0/22</code>, or every backend will show as unhealthy.</div>` },
  ],
  commands: [
    ["gcloud compute instance-templates create web-tpl --machine-type=e2-small --image-family=debian-12 --image-project=debian-cloud --tags=web --metadata-from-file=startup-script=startup.sh", "Create an instance template."],
    ["gcloud compute instance-groups managed create web-mig --template=web-tpl --size=2 --region=us-central1", "Create a regional MIG with 2 VMs."],
    ["gcloud compute instance-groups managed set-autoscaling web-mig --region=us-central1 --min-num-replicas=2 --max-num-replicas=6 --target-cpu-utilization=0.6", "Autoscale on CPU (60%)."],
    ["gcloud compute health-checks create http web-hc --port=80 --request-path=/", "Create an HTTP health check."],
    ["gcloud compute instance-groups managed update web-mig --region=us-central1 --health-check=web-hc --initial-delay=120", "Turn on autohealing."],
    ["gcloud compute instance-groups managed rolling-action start-update web-mig --version=template=web-tpl-v2 --region=us-central1 --max-surge=1 --max-unavailable=0", "Rolling update to a new template, with zero downtime."],
    ["gcloud compute backend-services create web-be --protocol=HTTP --health-checks=web-hc --global", "Create a global backend service."],
  ],
  tips: [
    "\"Highly available, scales automatically, survives a zone failure\" → <b>regional MIG + autoscaling + load balancer</b>.",
    "\"Recreate VMs whose application has hung\" → <b>autohealing</b> with a health check (not just the LB health check).",
    "\"Update all VMs to a new version without downtime\" → new instance template + <b>rolling update</b>.",
    "\"Single global IP, users routed to the nearest region, HTTPS\" → <b>global external Application Load Balancer</b>.",
    "\"UDP traffic\" or \"backends must see the client's original IP\" → <b>passthrough Network Load Balancer</b>.",
    "\"Route /api to one service and /static to a bucket\" → <b>URL map</b> on the Application LB (with a backend bucket).",
  ],
  lab: {
    title: "Autoscaling web tier behind a global HTTP load balancer",
    goal: "Build a regional MIG with autohealing and autoscaling, put it behind a global Application LB, and test it.",
    cost: "About US$0.10–0.30 if you clean up within an hour",
    time: "50 min",
    steps: [
      { t: "Create a startup script and an instance template:", c: "cat > startup.sh <<'EOF'\n#!/bin/bash\napt-get update && apt-get install -y nginx\necho \"<h1>Served by $(hostname)</h1>\" > /var/www/html/index.html\nEOF\ngcloud compute instance-templates create web-tpl --machine-type=e2-small \\\n  --image-family=debian-12 --image-project=debian-cloud --tags=web \\\n  --metadata-from-file=startup-script=startup.sh" },
      { t: "Allow the health-check ranges and create a health check:", c: "gcloud compute firewall-rules create allow-hc --network=default --allow=tcp:80 \\\n  --source-ranges=35.191.0.0/16,130.211.0.0/22 --target-tags=web\ngcloud compute health-checks create http web-hc --port=80" },
      { t: "Create a regional MIG with autohealing and autoscaling:", c: "gcloud compute instance-groups managed create web-mig --template=web-tpl --size=2 \\\n  --region=us-central1 --health-check=web-hc --initial-delay=120\ngcloud compute instance-groups managed set-named-ports web-mig --named-ports=http:80 --region=us-central1\ngcloud compute instance-groups managed set-autoscaling web-mig --region=us-central1 \\\n  --min-num-replicas=2 --max-num-replicas=4 --target-cpu-utilization=0.6" },
      { t: "Build the load balancer: backend service → URL map → proxy → forwarding rule:", c: "gcloud compute backend-services create web-be --protocol=HTTP --port-name=http --health-checks=web-hc --global\ngcloud compute backend-services add-backend web-be --instance-group=web-mig --instance-group-region=us-central1 --global\ngcloud compute url-maps create web-map --default-service=web-be\ngcloud compute target-http-proxies create web-proxy --url-map=web-map\ngcloud compute forwarding-rules create web-fr --global --target-http-proxy=web-proxy --ports=80" },
      { t: "Get the LB IP. Wait 3–5 minutes, then refresh it several times. The hostname changes as different VMs answer:", c: "gcloud compute forwarding-rules describe web-fr --global --format=\"value(IPAddress)\"" },
      { t: "Test autohealing: delete one VM from the Console (<b>Compute Engine → VM instances</b>). Watch the MIG recreate it automatically." },
    ],
    cleanup: "gcloud compute forwarding-rules delete web-fr --global --quiet\ngcloud compute target-http-proxies delete web-proxy --quiet\ngcloud compute url-maps delete web-map --quiet\ngcloud compute backend-services delete web-be --global --quiet\ngcloud compute instance-groups managed delete web-mig --region=us-central1 --quiet\ngcloud compute health-checks delete web-hc --quiet\ngcloud compute instance-templates delete web-tpl --quiet\ngcloud compute firewall-rules delete allow-hc --quiet",
  },
  quiz: [
    { q: "Your web app runs on VMs and must scale with traffic and stay available if a zone fails. What should you create?", o: ["A zonal unmanaged instance group", "A regional managed instance group with autoscaling behind a load balancer", "One large VM with a regional disk", "Several VMs with external IPs and DNS round-robin"], a: 1, e: "A regional MIG spreads VMs across zones, autoscales and autoheals. A load balancer gives clients one entry point." },
    { q: "VMs in your MIG sometimes freeze while still powered on. You want them replaced automatically. What should you configure?", o: ["Autoscaling on CPU", "An autohealing health check on the MIG", "Live migration", "A snapshot schedule"], a: 1, e: "Autohealing uses an application health check to detect unresponsive VMs and recreate them." },
    { q: "You must roll out a new app version to a MIG with zero downtime. What should you do?", o: ["Edit the existing instance template", "Create a new instance template and start a rolling update with maxUnavailable=0", "Delete the MIG and recreate it", "SSH into each VM and update it manually"], a: 1, e: "Templates are immutable. A rolling update to a new template, with surge capacity and no unavailable VMs, avoids downtime." },
    { q: "A multiplayer game backend uses UDP and needs to see the client's source IP. Which load balancer fits?", o: ["Global external Application Load Balancer", "External passthrough Network Load Balancer", "Internal Application Load Balancer", "Proxy Network Load Balancer"], a: 1, e: "The passthrough Network LB supports UDP and keeps the client's source IP, because it doesn't proxy the connection." },
    { q: "All backends behind your new HTTP load balancer show as UNHEALTHY, but the app works when you test it on the VM itself. What is the most likely cause?", o: ["The URL map is wrong", "A firewall rule doesn't allow Google's health-check ranges 35.191.0.0/16 and 130.211.0.0/22", "The VMs need external IPs", "Cloud CDN is disabled"], a: 1, e: "Health checks come from Google's specific IP ranges. Without a firewall rule allowing them, every backend fails its health check." },
    { q: "You want one global IP, HTTPS with an automatically renewed certificate, and requests to /images/* served from a Cloud Storage bucket. What do you need?", o: ["Network LB + Cloud NAT", "Global external Application LB with a Google-managed certificate and a URL map that sends /images/* to a backend bucket", "Two separate load balancers", "Cloud DNS weighted routing"], a: 1, e: "The Application LB terminates TLS (Google-managed certs) and URL maps route paths to backend services or backend buckets." },
  ],
});

ACE.modules.push({
  id: "gke",
  short: "Kubernetes Engine",
  title: "Google Kubernetes Engine (GKE)",
  icon: "☸️",
  domains: [2, 3],
  summary: "Run containers at scale: clusters, node pools, Autopilot, Deployments, Services and Artifact Registry.",
  analogy: { emoji: "🚢", text: "Containers are <b>shipping containers</b>: standard boxes that run the same anywhere. <b>Kubernetes</b> is the <b>port authority</b>. You say \"I want 3 containers of the web app always running\", and it decides which ship (<b>node</b>) each goes on, replaces lost ones and balances the load. <b>GKE</b> is a port where Google runs the control tower for you. With <b>Autopilot</b>, Google runs the ships too." },
  diagram: "gke",
  lessons: [
    { t: "Containers & Artifact Registry", h: `
      <ul>
        <li>A <b>container image</b> packages your app and its dependencies. It's built from a <code>Dockerfile</code>.</li>
        <li><b>Cloud Build</b> builds images in the cloud: <code>gcloud builds submit --tag IMAGE</code>.</li>
        <li><b>Artifact Registry</b> stores images (and language packages). Image path: <code>REGION-docker.pkg.dev/PROJECT/REPO/IMAGE:TAG</code>. <i>Container Registry (gcr.io) is deprecated; use Artifact Registry.</i></li>
      </ul>` },
    { t: "Cluster types", h: `
      <table>
        <tr><th></th><th>Autopilot ✅ recommended</th><th>Standard</th></tr>
        <tr><td>Nodes</td><td>Managed by Google</td><td>You manage node pools</td></tr>
        <tr><td>Billing</td><td>Per pod CPU, memory and storage requested</td><td>Per node VM (whether it's used or not)</td></tr>
        <tr><td>Control</td><td>Secure defaults, fewer knobs</td><td>Full control (machine types, GPUs, custom settings)</td></tr>
      </table>
      <ul>
        <li><b>Zonal cluster</b>: one control plane in one zone. <b>Regional cluster</b>: control plane and nodes replicated across 3 zones (higher availability). Autopilot clusters are always regional.</li>
        <li><b>Private cluster</b>: nodes have only internal IPs.</li>
        <li><b>Release channels</b> (Rapid, Regular, Stable) handle automatic upgrades.</li>
      </ul>` },
    { t: "Core Kubernetes objects", h: `
      <table>
        <tr><th>Object</th><th>What it does</th></tr>
        <tr><td><b>Pod</b></td><td>One or more containers that share network and storage. The smallest unit.</td></tr>
        <tr><td><b>Deployment</b></td><td>Keeps N replicas of a pod running and does rolling updates and rollbacks. For stateless apps.</td></tr>
        <tr><td><b>StatefulSet</b></td><td>Pods with stable names and their own persistent volumes (databases).</td></tr>
        <tr><td><b>DaemonSet</b></td><td>One pod on every node (log agents, monitoring).</td></tr>
        <tr><td><b>Job / CronJob</b></td><td>Run to completion, once or on a schedule.</td></tr>
        <tr><td><b>Service</b></td><td>Stable network endpoint. ClusterIP (internal), NodePort, LoadBalancer (external L4 LB).</td></tr>
        <tr><td><b>Ingress / Gateway</b></td><td>HTTP(S) routing that creates a Google Cloud Application LB.</td></tr>
        <tr><td><b>ConfigMap / Secret</b></td><td>Configuration and sensitive values for pods.</td></tr>
        <tr><td><b>Namespace</b></td><td>Logical separation inside a cluster (teams or environments).</td></tr>
      </table>` },
    { t: "Scaling in GKE (3 levels)", h: `
      <ul>
        <li><b>Horizontal Pod Autoscaler (HPA)</b>: more or fewer <b>pods</b> based on CPU or custom metrics. <code>kubectl autoscale deployment web --cpu-percent=60 --min=2 --max=10</code></li>
        <li><b>Vertical Pod Autoscaler (VPA)</b>: adjusts a pod's CPU and memory requests.</li>
        <li><b>Cluster Autoscaler</b>: more or fewer <b>nodes</b> when pods can't be scheduled or nodes are underused (Standard mode, per node pool). Autopilot does this automatically.</li>
        <li>Manually resize a Standard node pool: <code>gcloud container clusters resize CLUSTER --node-pool=POOL --num-nodes=5</code>.</li>
      </ul>
      <p><b>Workload Identity Federation for GKE</b> lets pods call Google APIs as an IAM service account, with no keys.</p>` },
  ],
  commands: [
    ["gcloud container clusters create-auto my-auto --region=us-central1", "Create an Autopilot cluster."],
    ["gcloud container clusters create my-std --zone=us-central1-a --num-nodes=3 --machine-type=e2-standard-2 --enable-autoscaling --min-nodes=1 --max-nodes=5", "Create a Standard cluster with cluster autoscaling."],
    ["gcloud container clusters get-credentials my-auto --region=us-central1", "Configure kubectl to talk to the cluster."],
    ["gcloud container node-pools create gpu-pool --cluster=my-std --zone=us-central1-a --machine-type=n1-standard-4 --accelerator=type=nvidia-tesla-t4,count=1", "Add a node pool with GPUs."],
    ["gcloud artifacts repositories create my-repo --repository-format=docker --location=us-central1", "Create a Docker repository in Artifact Registry."],
    ["gcloud builds submit --tag us-central1-docker.pkg.dev/$PROJECT_ID/my-repo/web:v1", "Build an image with Cloud Build and push it."],
    ["kubectl create deployment web --image=us-docker.pkg.dev/google-samples/containers/gke/hello-app:1.0 --replicas=3", "Create a Deployment."],
    ["kubectl expose deployment web --type=LoadBalancer --port=80 --target-port=8080", "Expose it with an external load balancer."],
    ["kubectl scale deployment web --replicas=5", "Scale pods manually."],
    ["kubectl set image deployment/web hello-app=us-docker.pkg.dev/google-samples/containers/gke/hello-app:2.0", "Rolling update to a new image."],
    ["kubectl rollout undo deployment/web", "Roll back to the previous version."],
  ],
  tips: [
    "\"Run containers on Kubernetes with the least operational overhead\" → <b>GKE Autopilot</b>.",
    "\"Pods are Pending, not enough resources\" → enable <b>cluster autoscaler</b> (or add or resize a node pool).",
    "\"Some workloads need GPUs or high memory\" → add a separate <b>node pool</b> with that machine type.",
    "Know which tool does what: <b>gcloud container</b> = cluster and node pools; <b>kubectl</b> = deployments, pods, services.",
    "\"Store container images privately\" → <b>Artifact Registry</b> (not Container Registry, which is deprecated).",
    "\"Pods need to read from Cloud Storage securely\" → <b>Workload Identity Federation for GKE</b>.",
  ],
  lab: {
    title: "Deploy, expose, scale and update an app on GKE Autopilot",
    goal: "Create an Autopilot cluster, deploy a sample app, expose it to the internet, scale it and roll out a new version.",
    cost: "About US$0.20–0.50 for an hour (Autopilot charges per pod). Delete the cluster when finished!",
    time: "50 min",
    steps: [
      { t: "Enable the API and create an Autopilot cluster (takes about 5–8 minutes):", c: "gcloud services enable container.googleapis.com\ngcloud container clusters create-auto hello-cluster --region=us-central1" },
      { t: "Connect kubectl and look at the nodes:", c: "gcloud container clusters get-credentials hello-cluster --region=us-central1\nkubectl get nodes" },
      { t: "Deploy the sample app with 3 replicas:", c: "kubectl create deployment hello --image=us-docker.pkg.dev/google-samples/containers/gke/hello-app:1.0 --replicas=3\nkubectl get pods -o wide" },
      { t: "Expose it with a LoadBalancer Service. Wait for EXTERNAL-IP, then open http://EXTERNAL-IP:", c: "kubectl expose deployment hello --type=LoadBalancer --port=80 --target-port=8080\nkubectl get service hello --watch" },
      { t: "Scale up and add a Horizontal Pod Autoscaler:", c: "kubectl scale deployment hello --replicas=5\nkubectl autoscale deployment hello --cpu-percent=60 --min=3 --max=8\nkubectl get hpa" },
      { t: "Roll out version 2.0, watch it update, then roll back:", c: "kubectl set image deployment/hello hello-app=us-docker.pkg.dev/google-samples/containers/gke/hello-app:2.0\nkubectl rollout status deployment/hello\nkubectl rollout undo deployment/hello" },
      { t: "In the Console, open <b>Kubernetes Engine → Workloads</b> and <b>Gateways, Services &amp; Ingress</b> to see the same things visually." },
    ],
    cleanup: "kubectl delete service hello\ngcloud container clusters delete hello-cluster --region=us-central1 --quiet",
  },
  quiz: [
    { q: "Your team wants to run containerized microservices on Kubernetes but doesn't want to manage nodes, node upgrades or capacity. What should you choose?", o: ["GKE Standard with manual node pools", "GKE Autopilot", "Compute Engine with Docker installed", "App Engine Flexible"], a: 1, e: "Autopilot is a Kubernetes cluster where Google manages nodes, scaling and security, and you pay per pod." },
    { q: "Pods in your GKE Standard cluster are stuck in 'Pending' because there isn't enough CPU. You want this handled automatically in the future. What should you do?", o: ["Enable Horizontal Pod Autoscaler", "Enable cluster autoscaler on the node pool", "Increase the pod CPU limits", "Use a larger control plane"], a: 1, e: "Cluster autoscaler adds nodes when pods can't be scheduled. HPA adds pods, which would make the problem worse." },
    { q: "Which command configures kubectl to use a GKE cluster?", o: ["kubectl login my-cluster", "gcloud container clusters get-credentials my-cluster --region=us-central1", "gcloud auth kubectl", "gcloud compute ssh my-cluster"], a: 1, e: "get-credentials writes the cluster's endpoint and auth info into your kubeconfig." },
    { q: "Some ML workloads in your Standard cluster need GPUs; others don't. What is the most cost-effective approach?", o: ["Replace all nodes with GPU nodes", "Add a separate node pool with GPU machines (and autoscaling) for those workloads", "Create a second cluster for each workload", "Use Cloud Run"], a: 1, e: "Node pools let one cluster contain different machine types. Schedule GPU workloads onto the GPU pool only." },
    { q: "You want to expose a Deployment to the internet on a stable external IP with a Layer-4 load balancer. Which Service type should you use?", o: ["ClusterIP", "LoadBalancer", "Headless", "ExternalName"], a: 1, e: "type: LoadBalancer provisions a Google Cloud network load balancer with an external IP. ClusterIP is internal only." },
    { q: "Where should you store your private Docker images for GKE?", o: ["Container Registry (gcr.io)", "Artifact Registry", "A Cloud Storage bucket as tar files", "Docker Hub public repositories"], a: 1, e: "Artifact Registry is the recommended, regional, IAM-controlled registry. Container Registry is deprecated." },
  ],
});

ACE.modules.push({
  id: "serverless",
  short: "Serverless",
  title: "Serverless: Cloud Run, Cloud Run functions & App Engine",
  icon: "⚡",
  domains: [2],
  summary: "Deploy code without managing servers. Know when to pick Cloud Run, functions or App Engine.",
  analogy: { emoji: "🚕", text: "Owning a car (a VM) means paying for it even when it's parked. <b>Serverless</b> is like a <b>taxi</b>: it shows up when you need a ride (a request), you pay only for the trip, and when nobody needs a ride there are <b>zero</b> taxis running for you. <b>Cloud Run</b> is a taxi that takes any luggage (any container). <b>Functions</b> is a bike courier for small, quick errands (events)." },
  diagram: "serverless",
  lessons: [
    { t: "Cloud Run", h: `
      <ul>
        <li>Runs <b>stateless containers</b> (any language) behind an HTTPS endpoint. It's regional and fully managed.</li>
        <li><b>Scales automatically</b> from 0 to many instances. Each instance handles multiple requests at once (<b>concurrency</b>, default 80).</li>
        <li>Settings: CPU, memory, <code>--min-instances</code> (avoid cold starts), <code>--max-instances</code> (cap cost), timeout (up to 60 min), env vars, secrets, attached SA, VPC egress.</li>
        <li>Access: public (<code>--allow-unauthenticated</code>) or private (callers need <code>roles/run.invoker</code>). Ingress settings: all, internal, or internal + load balancer.</li>
        <li><b>Revisions</b>: every deploy creates an immutable revision. <b>Split traffic</b> between revisions for canary or blue/green releases, and roll back instantly.</li>
        <li><b>Cloud Run jobs</b>: containers that run to completion (batch), not HTTP.</li>
        <li>Deploy from an image or straight from source: <code>gcloud run deploy --source .</code> (uses Cloud Build).</li>
      </ul>` },
    { t: "Cloud Run functions (formerly Cloud Functions)", h: `
      <ul>
        <li>Write a single function (Node.js, Python, Go, Java, .NET, Ruby, PHP). Google builds and runs it on Cloud Run.</li>
        <li><b>Triggers</b>: HTTP, or <b>events through Eventarc</b>: Cloud Storage (object finalized), Pub/Sub messages, Firestore changes, audit-log events and 90+ other sources.</li>
        <li>Best for small, event-driven glue code: resize images on upload, process Pub/Sub messages, webhooks.</li>
      </ul>` },
    { t: "App Engine", h: `
      <ul>
        <li>The original PaaS. <b>One App Engine app per project</b>, and its <b>region can't be changed</b> after you create it.</li>
        <li><b>Standard</b> environment: specific runtimes in a sandbox, starts in seconds, <b>scales to zero</b>, has a free tier.</li>
        <li><b>Flexible</b> environment: Docker containers on Compute Engine VMs, any runtime, at least 1 instance (no scale to zero), slower to scale.</li>
        <li>Structure: <b>application → services → versions → instances</b>. Configured with <code>app.yaml</code>, deployed with <code>gcloud app deploy</code>.</li>
        <li><b>Traffic splitting</b> across versions (by IP, cookie or random): <code>gcloud app services set-traffic default --splits=v1=0.9,v2=0.1</code>.</li>
        <li>Use <code>--no-promote</code> to deploy a version without sending traffic to it.</li>
      </ul>` },
    { t: "Choosing a compute option", h: `
      <table>
        <tr><th>If the scenario says…</th><th>Choose</th></tr>
        <tr><td>Full OS control, custom kernel, licensed software, lift-and-shift</td><td>Compute Engine</td></tr>
        <tr><td>Kubernetes, many microservices, portability, complex orchestration</td><td>GKE</td></tr>
        <tr><td>Containerized stateless HTTP app, scale to zero, least ops</td><td><b>Cloud Run</b></td></tr>
        <tr><td>Run code when an event happens (file upload, Pub/Sub message)</td><td><b>Cloud Run functions</b></td></tr>
        <tr><td>Web app with code-only deploys, version traffic splitting, existing App Engine app</td><td>App Engine</td></tr>
        <tr><td>Containerized batch task that runs to completion</td><td>Cloud Run jobs (or Batch)</td></tr>
      </table>` },
  ],
  commands: [
    ["gcloud run deploy hello --image=us-docker.pkg.dev/cloudrun/container/hello --region=us-central1 --allow-unauthenticated", "Deploy a public Cloud Run service from an image."],
    ["gcloud run deploy api --source . --region=us-central1", "Build from source and deploy."],
    ["gcloud run services update api --min-instances=1 --max-instances=20 --region=us-central1", "Avoid cold starts and cap scaling."],
    ["gcloud run services update-traffic api --to-revisions=api-00002-abc=10,api-00001-xyz=90 --region=us-central1", "Canary: send 10% of traffic to the new revision."],
    ["gcloud run services add-iam-policy-binding api --member=\"serviceAccount:caller@$PROJECT_ID.iam.gserviceaccount.com\" --role=roles/run.invoker --region=us-central1", "Allow a specific caller to invoke a private service."],
    ["gcloud functions deploy resize --gen2 --runtime=python312 --region=us-central1 --trigger-bucket=my-uploads --entry-point=resize", "Deploy a function triggered by Cloud Storage uploads."],
    ["gcloud app deploy app.yaml --version=v2 --no-promote", "Deploy an App Engine version without sending traffic to it."],
    ["gcloud app services set-traffic default --splits=v1=0.9,v2=0.1", "Split App Engine traffic."],
  ],
  tips: [
    "\"Containerized web app, unpredictable traffic, pay nothing when idle, least management\" → <b>Cloud Run</b>.",
    "\"Process files as soon as they're uploaded to a bucket\" → <b>Cloud Run function with a Cloud Storage trigger</b> (Eventarc).",
    "\"First requests after idle are slow\" → set <b>min instances</b> ≥ 1.",
    "\"Test a new version on 5% of users\" → <b>traffic splitting</b> (Cloud Run revisions or App Engine versions).",
    "App Engine: the <b>region is permanent</b>, and there's <b>one app per project</b>. To change the region, create a new project.",
  ],
  lab: {
    title: "Deploy to Cloud Run, then do a canary release",
    goal: "Deploy a container, make it public, deploy a second revision and split traffic between them.",
    cost: "Free tier (2 million requests per month)",
    time: "30 min",
    steps: [
      { t: "Enable the API and deploy Google's hello container:", c: "gcloud services enable run.googleapis.com\ngcloud run deploy hello --image=us-docker.pkg.dev/cloudrun/container/hello --region=us-central1 --allow-unauthenticated" },
      { t: "Open the Service URL that's printed. Then list the revisions:", c: "gcloud run revisions list --service=hello --region=us-central1" },
      { t: "Deploy a new revision with an env var, but send it <b>no traffic</b> yet:", c: "gcloud run deploy hello --image=us-docker.pkg.dev/cloudrun/container/hello --region=us-central1 \\\n  --set-env-vars=COLOR=blue --no-traffic --tag=blue" },
      { t: "The tag gives you a private test URL (https://blue---hello-...run.app). Open it to test the new revision on its own." },
      { t: "Send 20% of traffic to the new revision (canary):", c: "gcloud run services update-traffic hello --to-tags=blue=20 --region=us-central1" },
      { t: "Promote it to 100%:", c: "gcloud run services update-traffic hello --to-latest --region=us-central1" },
      { t: "In the Console, open <b>Cloud Run → hello</b> and look at the Metrics, Revisions and Logs tabs." },
    ],
    cleanup: "gcloud run services delete hello --region=us-central1 --quiet",
  },
  quiz: [
    { q: "A startup has a containerized REST API with very spiky traffic and often no traffic at night. They want minimal operations and no cost when idle. What should they use?", o: ["GKE Standard", "Compute Engine MIG", "Cloud Run", "App Engine Flexible"], a: 2, e: "Cloud Run runs containers, scales automatically and scales to zero, so you pay nothing when idle. App Engine Flexible always keeps at least one instance." },
    { q: "Thumbnails must be generated automatically whenever an image is uploaded to a Cloud Storage bucket. What is the simplest solution?", o: ["A cron job on a VM that scans the bucket every minute", "A Cloud Run function triggered by the Cloud Storage object-finalized event", "A GKE CronJob", "BigQuery scheduled queries"], a: 1, e: "Event-driven functions with a Cloud Storage trigger (through Eventarc) run only when a file arrives. Nothing to poll or manage." },
    { q: "Users complain that the first request to your Cloud Run service in the morning is slow. How do you fix this?", o: ["Increase max instances", "Set min instances to 1 or more", "Increase the request timeout", "Switch to App Engine Flexible"], a: 1, e: "Min instances keeps warm instances ready, which avoids cold-start latency." },
    { q: "You want to send 10% of App Engine traffic to version v2 and 90% to v1. What should you run?", o: ["gcloud app deploy --traffic=10", "gcloud app services set-traffic default --splits=v1=0.9,v2=0.1", "gcloud app versions migrate v2", "kubectl rollout"], a: 1, e: "set-traffic with --splits divides traffic between versions of an App Engine service." },
    { q: "Your App Engine app was created in us-central and must now run in europe-west. What must you do?", o: ["Change the region in app.yaml", "Run gcloud app update --region", "Create a new project, create the App Engine app in the new region and redeploy", "Use a load balancer to redirect traffic"], a: 2, e: "An App Engine app's region is permanent and there's one app per project, so you need a new project." },
    { q: "A Cloud Run service must only be callable by another internal service running as SA 'orders-sa'. What should you do?", o: ["Deploy with --allow-unauthenticated", "Keep it private and grant roles/run.invoker to orders-sa on the service", "Share the service URL only with that team", "Use a firewall rule"], a: 1, e: "Private Cloud Run services require IAM authentication. Grant run.invoker only to the calling identity." },
  ],
});
