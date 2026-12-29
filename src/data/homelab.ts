export interface HomelabZone {
  name: string;
  tag: string;
  role: string;
  tone: "lan" | "mgmt" | "svc" | "dmz" | "wg";
  services: string[];
}

export interface HomelabPillar {
  title: string;
  summary: string;
  points: string[];
}

export interface HomelabBeforeAfter {
  area: string;
  before: string;
  after: string;
}

export interface HomelabHighlightPoint {
  title: string;
  text: string;
}

export const homelab = {
  name: "Homelab Revamp",
  subtitle: "Segmented, infrastructure-as-code home datacenter",
  eyebrow: "FEATURED INFRASTRUCTURE PROJECT · 2026",
  summary:
    "I rebuilt my two-node Proxmox homelab from a flat, hand-managed LAN into a segmented, infrastructure-as-code platform — with isolated network zones, automated DNS and TLS, encrypted backups, and a tested path for every change.",
  context:
    "The cluster runs self-hosted game servers, Jellyfin media, a media automation stack, internal dashboards, and supporting services across a compact Dell Optiplex node and a QuickSync-capable HP ProDesk node. The old flat-LAN setup had grown organically: an unauthenticated Docker API was reachable on TCP 2375, duplicate proxy and Portainer instances had accumulated, disks were under pressure, DNS and firewall rules were hand-managed, and there were no cluster backup jobs. The revamp treats the whole estate as a designed, testable system: clear network trust boundaries, declarative infrastructure, encrypted secrets, automated delivery checks, and a restore path that has actually been exercised.",
  startingPoints: [
    {
      title: "Everything shared one network",
      text: "Internet-facing apps and internal management lived on the same flat LAN, with permissive firewall rules and an unauthenticated Docker API exposed on TCP 2375.",
    },
    {
      title: "Configuration was hand-edited",
      text: "Guests, DNS, proxies, and firewall rules drifted manually, with duplicate Nginx Proxy Manager and Portainer instances doing overlapping jobs.",
    },
    {
      title: "There was no real safety net",
      text: "No cluster backup jobs existed, disks were running full, and there was no tested way to rebuild or restore the environment.",
    },
  ] satisfies HomelabHighlightPoint[],
  wins: [
    {
      title: "Safer by default",
      text: "Five routed zones put the internet-facing apps in a DMZ, keep management off-limits from the DMZ, and replace broad access with a short, explicit firewall matrix.",
    },
    {
      title: "Reproducible, not hand-built",
      text: "OpenTofu, Ansible, and SOPS-encrypted secrets define the estate as code, with CI validation and a daily drift check watching for changes.",
    },
    {
      title: "Backups that have been proven",
      text: "Encrypted restic backups run on a schedule with application-aware dumps, a monthly integrity check, a quarterly restore drill, and whole-guest vzdump snapshots.",
    },
    {
      title: "Tested before rollout",
      text: "Every phase ran end-to-end against disposable Proxmox and OPNsense replicas first — including firewall behaviour, WireGuard routing, restic restore, and real game-world recovery.",
    },
  ] satisfies HomelabHighlightPoint[],
  role: "Sole architect and implementer — network design, Proxmox/OPNsense/Cloudflare/IaC implementation, Ansible roles, backups, testing, and documentation",
  timeline: "2026",
  platform: "Two-node Proxmox VE 9.x cluster · Debian 13 guests · OPNsense 26.7 · TP-Link ER605 gateway",
  privacyNote:
    "This case study summarizes the architecture and delivery practices without publishing internal addresses, relay endpoints, credentials, or private hostnames.",
  highlight: {
    title: "Infrastructure as code with a real end-to-end proof",
    summary:
      "The finished estate is declarative and testable. Three independent OpenTofu roots manage Proxmox, OPNsense, and Cloudflare with separate blast radii and pinned providers; Ansible configures every guest from templated roles; SOPS + age keeps secrets encrypted at rest; and GitHub Actions runs CI plus a daily drift check. Before rollout, the full ten-phase plan was exercised against disposable containerized Proxmox and OPNsense replicas — not just planned on paper.",
    metrics: [
      { value: "10 / 10", label: "plan phases proven locally end-to-end" },
      { value: "16", label: "E2E harness steps · 39 PASS / 0 FAIL" },
      { value: "36 / 36", label: "closing verification assertions" },
      { value: "11 / 11", label: "OPNsense firewall behaviour checks" },
    ],
  },
  beforeAfter: [
    {
      area: "Network trust boundaries",
      before: "Flat LAN with guests sharing one broadcast domain; permissive Proxmox node rules and broken cluster rules.",
      after: "Five routed zones — LAN, MGMT, SVC, DMZ, WG-ADMIN — with OPNsense enforcing cross-zone policy and Proxmox guest firewalls covering intra-VLAN traffic.",
    },
    {
      area: "Container management",
      before: "Docker API exposed unauthenticated on TCP 2375; three overlapping Portainer instances.",
      after: "One central Portainer server in SVC speaks to TLS agents on Docker hosts over :9001; TCP 2375 is closed and SVC→DMZ access is narrowed to the agent port only.",
    },
    {
      area: "DNS & ad blocking",
      before: "Technitium DNS with ad-hoc records and a conditional forwarder.",
      after: "Rebuilt Debian 13 DNS server running BIND9 with Ansible-templated forward/reverse zones, an allowlist-first RPZ pipeline, signed feed refresh timer, and a forward-only internal zone.",
    },
    {
      area: "TLS & ingress",
      before: "Two Nginx Proxy Manager instances; per-service certificate handling.",
      after: "Zone-specific Caddy proxies — internal Caddy fronting every user-facing UI with a wildcard ACME cert, public Caddy terminating all public names with Proxy Protocol v2 for the relay path and Cloudflare Tunnel for the panel.",
    },
    {
      area: "Remote access",
      before: "Single-purpose Alpine WireGuard container with a narrow scope.",
      after: "Dedicated unprivileged WireGuard LXC running wg-easy with split-tunnel access to all zones and LAN, DNS through the BIND9 server, and the relay's WireGuard UDP port retargeted to the new guest.",
    },
    {
      area: "Backups",
      before: "No cluster backup jobs; full thin pool and game-host disks near capacity.",
      after: "Encrypted restic rest-server on a new ext4 LV carved from the 3 TB HDD, 7 daily / 5 weekly / 6 monthly retention, pre-backup dumps and live world copies, monthly check, quarterly restore drill, plus whole-guest vzdump backups.",
    },
    {
      area: "Operations",
      before: "Manual, undocumented guest changes and no drift detection.",
      after: "OpenTofu + Ansible + SOPS/age, CI validation, daily OpenTofu drift detection, Gatus health checks with external heartbeat, and runbooks for every phase.",
    },
  ] satisfies HomelabBeforeAfter[],
  zones: [
    {
      name: "LAN",
      tag: "native",
      role: "Gateway, DHCP, admin devices",
      tone: "lan",
      services: ["Gateway + DHCP", "Admin devices", "Route to segmented estate"],
    },
    {
      name: "MGMT",
      tag: "VLAN 10",
      role: "Hypervisors and edge firewall only",
      tone: "mgmt",
      services: ["Proxmox management", "OPNsense management", "No DMZ access"],
    },
    {
      name: "SVC",
      tag: "VLAN 20",
      role: "Internal services and management plane",
      tone: "svc",
      services: [
        "BIND9 DNS + RPZ",
        "Internal Caddy proxy",
        "WireGuard admin VPN",
        "Central Portainer server",
        "App hosts, dashboards, downloads, NAS",
      ],
    },
    {
      name: "DMZ",
      tag: "VLAN 30",
      role: "Internet-facing workloads, isolated from MGMT",
      tone: "dmz",
      services: ["Pterodactyl panel + Wings", "Public Caddy + relay client", "Jellyfin with QuickSync"],
    },
    {
      name: "WG-ADMIN",
      tag: "tunnel",
      role: "Administrative split-tunnel VPN",
      tone: "wg",
      services: ["wg-easy admin peers", "Reach all zones + LAN", "DNS through BIND9"],
    },
  ] satisfies HomelabZone[],
  pillars: [
    {
      title: "Zone-segmented network & firewall",
      summary:
        "OPNsense is the inter-zone policy boundary; the Proxmox guest firewall covers traffic OPNsense cannot see inside a VLAN.",
      points: [
        "VLAN-aware vmbr0 on both Proxmox nodes; ER605 handles LAN gateway/DHCP and a single static route for the routed estate.",
        "Role-grouped static addressing in every zone: infrastructure, proxies/management UIs, then application guests.",
        "DMZ cannot reach MGMT; WG-ADMIN reaches all zones and LAN; SVC→DMZ is limited to the Portainer agent port; DMZ→SVC is limited to DNS and Jellyfin NFS.",
        "OPNsense aliases and DMZ rules are managed by OpenTofu with a post-apply verification readback; DHCP, bootstrap, and interface assignment stay deliberately manual with encrypted config snapshots as rollback.",
      ],
    },
    {
      title: "OpenTofu, Ansible & secrets",
      summary:
        "The estate is reproducible from repositories instead of hand-edited guest state.",
      points: [
        "Three independent OpenTofu roots with pinned providers: bpg/proxmox 0.127.x for guests, browningluke/opnsense 0.28.0 for aliases/rules, cloudflare/cloudflare 5.30.x for public DNS.",
        "Ansible roles for BIND9 zones/RPZ, internal and public Caddy, frpc, wg-easy, Portainer server/agents, restic, Jellyfin, guest hardening, host baseline, and Gatus.",
        "Separate local state per root; encrypted state directory included in the restic schedule; SOPS + age for all tokens, passwords, and URLhaus key with a printed offline recovery copy.",
        "Line-by-line plan review before applies, post-apply verification readback, and explicit rollback steps for every one-way-door phase.",
      ],
    },
    {
      title: "DNS, TLS & public edge",
      summary:
        "CGNAT-friendly ingress with no inbound router port forwards, plus consistent internal TLS.",
      points: [
        "BIND9 on the DNS server is authoritative for the internal lab zone (user-facing names point only at the internal Caddy proxy) and reverse zones; a forward-only zone delegates private admin names to OPNsense DNS-only records.",
        "RPZ ad blocking uses an allowlist-first local zone, Hagezi Multi Pro / OISD-style feeds, validated systemd-timer refresh with atomic swap, and keep-last-good behaviour.",
        "Internal Caddy terminates TLS for every user-facing UI using a Cloudflare DNS-01 wildcard certificate built with the Caddy Cloudflare module; no certificates distributed to guests.",
        "Public Caddy in the DMZ terminates all public names: Jellyfin through Proxy Protocol v2 from the relay, and the panel/future hosts through a Cloudflare Tunnel origin. Game ports and WireGuard use the Oracle Cloud frps relay.",
      ],
    },
    {
      title: "Compute, services & remote access",
      summary:
        "A compact two-node cluster hosts game servers, media, downloads, dashboards, and the management plane with role-based placement.",
      points: [
        "Proxmox VE 9.x on the primary node (Dell Optiplex 3060 SFF, ~23 GiB RAM) and the QuickSync node (HP ProDesk 600 G5, i9-9900 QuickSync, ~63 GiB RAM, NVMe + 3 TB HDD).",
        "Workloads: Pterodactyl panel/Wings game hosting, Jellyfin with QuickSync passthrough and read-only NFS media, media automation downloads, Homepage, Homelab Diagram dashboard, CouchDB, Portainer, and supporting Docker guests.",
        "Central Portainer management via TLS agents on each Docker host, replacing duplicate servers and closing remote Docker API exposure.",
        "WireGuard admin access through wg-easy in an unprivileged LXC with nesting; split tunnel covers the whole routed estate and LAN, with DNS served by the BIND9 server.",
      ],
    },
    {
      title: "Backup, restore & continuity",
      summary:
        "Backups are encrypted, scheduled, application-aware, and periodically proven by restore — not just configured.",
      points: [
        "restic REST server on a new ext4 LV carved from the QuickSync node's 3 TB HDD, exposed as Proxmox directory storage with verified free extents before sizing.",
        "Scope is config + application data: Pterodactyl worlds prioritized, CouchDB and service data included, OpenTofu state included; OMV bulk data, Jellyfin media, and Docker images excluded.",
        "Daily backups with 7 daily / 5 weekly / 6 monthly retention; pre-backup mysqldump and CouchDB API dumps plus live world copies; no scheduled game-server pauses.",
        "Monthly `restic check` and quarterly test restore of one dataset; whole-guest vzdump backups with keep-last retention complement file-level restores.",
      ],
    },
    {
      title: "CI, drift detection & E2E validation",
      summary:
        "The IaC repository is guarded by CI and drift checks, and the whole plan was exercised against throwaway infrastructure before touching the production cluster.",
      points: [
        "Repository CI runs shell syntax checks, Python compilation, YAML parsing, `tofu fmt -check` + per-root init/validate, Ansible syntax checks, and a high-confidence secret scan.",
        "A daily GitHub Actions drift workflow runs `tofu plan` against Proxmox with a least-privilege token and exits non-zero when drift is detected.",
        "Local E2E harness: containerized Proxmox + throwaway OPNsense VM, all ten plan phases, 16 harness steps / 39 passing assertions, closing verification 36/36; OPNsense apply/readback/pf checks and 11 firewall behaviour tests passed.",
        "Gap-closure passes covered Cloudflare validation, Ansible idempotence, BIND9 internal-zone forwarding, Portainer deploy via agent, OPNsense drift/repair, destroy/re-apply, and a wipe → restic restore → checksum-identical game-world recovery test.",
      ],
    },
  ] satisfies HomelabPillar[],
  hardware: [
    { name: "Primary Proxmox node", specs: "Dell Optiplex 3060 SFF · ~23 GiB RAM · Proxmox VE 9.x" },
    { name: "QuickSync Proxmox node", specs: "HP ProDesk 600 G5 SFF · i9-9900 with QuickSync · ~63 GiB RAM · NVMe + 3 TB HDD" },
    { name: "Edge firewall VM", specs: "OPNsense 26.7 · inter-VLAN router and zone firewall" },
    { name: "Edge relay", specs: "Oracle Cloud frps relay for game ports and WireGuard UDP; Cloudflare Tunnel for the web panel" },
  ],
  stack: [
    "Proxmox VE",
    "OpenTofu",
    "Ansible",
    "OPNsense",
    "BIND9",
    "Caddy",
    "Cloudflare",
    "WireGuard",
    "wg-easy",
    "Portainer",
    "restic",
    "SOPS + age",
    "Debian 13",
    "Jellyfin",
    "Pterodactyl",
    "Gatus",
    "GitHub Actions",
  ],
} as const;
