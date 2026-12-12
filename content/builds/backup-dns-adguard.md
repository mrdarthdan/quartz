---
title: "Build: A Backup DNS Server with AdGuard Home"
description: Adding a second AdGuard Home Pi so ad blocking and local DNS keep working when one goes down, and keeping the two in sync.
tags:
  - build
  - dns
  - adguard
  - raspberry-pi
  - docker
date: 2026-12-11
---

All the DNS in the house ran through one Raspberry Pi running AdGuard Home. That's fine until the Pi reboots, the SD card gets cranky or the power blips, and then nothing in the house can look up a website. It also handles the local names for my self-hosted services, so when DNS goes down, the lab effectively goes down with it.

I had spare Pi 3s, so the fix was obvious: a second AdGuard box, set up identically, handed out alongside the first one.

## The pieces

- **adguard1:** the original Raspberry Pi 3 Model B running AdGuard Home
- **adguard2:** a second Pi 3 Model B, same OS, same AdGuard install
- **Router:** the MikroTik hands out both Pis as DNS servers over DHCP
- **Sync:** adguardhome-sync, running as a Dockge stack on the Debian Docker VM, copies adguard1's settings to adguard2
- **Monitoring:** Uptime Kuma on the Pi 4 runs a real DNS lookup against each Pi

## How it went together

### 1. A clean Pi

Raspberry Pi OS Lite (64-bit), flashed with Raspberry Pi Imager with the hostname, user and SSH set ahead of time. It's wired to Ethernet instead of Wi-Fi, because a DNS server should be the most boring, reliable thing on the network. On the MikroTik, I made its DHCP lease static so its address never changes.

### 2. AdGuard Home, then adguard1's config

I installed AdGuard Home with the official install script, which puts it in `/opt/AdGuardHome`, the same as on adguard1. I skipped the setup wizard, because I didn't want to rebuild my settings by hand. Instead I copied adguard1's whole config across:

```bash
# on adguard1
sudo tar czf ~/agh-config.tgz -C /opt/AdGuardHome AdGuardHome.yaml userfilters
scp ~/agh-config.tgz admin@ADGUARD2_IP:~

# on adguard2
sudo /opt/AdGuardHome/AdGuardHome -s stop
sudo tar xzf ~/agh-config.tgz -C /opt/AdGuardHome
sudo /opt/AdGuardHome/AdGuardHome -s start
```

That brought over the blocklists, my small custom allowlist, and the DNS rewrites that point my lab subdomains at the reverse proxy.

Before starting it, I checked the config for adguard1's own IP:

```bash
sudo grep -n "192.168" /opt/AdGuardHome/AdGuardHome.yaml
```

If adguard1's address shows up under `bind_hosts`, adguard2 won't start, because it would be trying to listen on an address it doesn't have. Mine only showed the rewrite answers, which is what you want.

### 3. Testing it directly

Before letting the house use it, I asked adguard2 directly:

```bash
nslookup google.com ADGUARD2_IP           # normal lookup
nslookup photos.<lab-domain> ADGUARD2_IP  # should hit my local rewrite
nslookup notes.<lab-domain> ADGUARD2_IP   # should go to Cloudflare, not the lab
```

All three came back right, so the rewrites and their exceptions had made the trip.

### 4. Handing out both servers

On the MikroTik, under **IP → DHCP Server → Networks**, the DNS Servers field now lists both Pis. Devices pick up the change when their lease renews. On my Kubuntu desktop I forced it by bringing the connection back up and then checked:

```bash
nmcli connection up "Wired connection 2"
resolvectl status | grep "DNS Servers"
```

One thing worth knowing: clients don't treat the first server as primary and the second as a spare. Most spread their queries across both. That's fine, since both filter the same way, but each Pi's query log only shows part of the traffic.

### 5. Keeping them in sync

Copying the config was a one-time snapshot. Any blocklist, allowlist entry or rewrite I added to adguard1 afterward wouldn't reach adguard2. [adguardhome-sync](https://github.com/bakito/adguardhome-sync) fixes that. It runs as one more Dockge stack on the Debian VM:

```yaml
services:
  adguardhome-sync:
    image: ghcr.io/bakito/adguardhome-sync:latest
    command: run
    restart: unless-stopped
    ports:
      - "8085:8080"
    environment:
      ORIGIN_URL: http://ADGUARD1_IP
      ORIGIN_USERNAME: ${AGH_USER}
      ORIGIN_PASSWORD: ${AGH_PASS}
      REPLICA1_URL: http://ADGUARD2_IP
      REPLICA1_USERNAME: ${AGH_USER}
      REPLICA1_PASSWORD: ${AGH_PASS}
      CRON: "*/10 * * * *"
      RUN_ON_START: "true"
      API_PORT: 8080
      API_USERNAME: ${SYNC_UI_USER}
      API_PASSWORD: ${SYNC_UI_PASS}
      FEATURES_DHCP_SERVER_CONFIG: "false"
      FEATURES_DHCP_STATIC_LEASES: "false"
```

The logins go in the stack's `.env` file, the same as the Immich NAS credentials. DHCP syncing is off because the MikroTik does DHCP, not AdGuard. Every 10 minutes it pushes adguard1's settings to adguard2, and it has a small status dashboard of its own.

To test it, I added a throwaway rewrite on adguard1, watched it show up on adguard2, then deleted it and watched that sync too.

The rule from here on: **all changes happen on adguard1.** Anything changed directly on adguard2 gets overwritten at the next sync.

## Gotchas

**Power was the real problem.** adguard2 was flaky at first, and it wasn't AdGuard's fault. A Pi 3 on a weak phone charger will quietly throttle itself and act strangely. The Pi can tell you if this is happening:

```bash
vcgencmd get_throttled
```

`throttled=0x0` means it's never been short on power since boot. Anything else means the supply isn't keeping up. Both Pis got proper power supplies, and adguard2 has read `0x0` ever since. Check it again after the Pi has been running a while, not just right after boot.

**Watch what you name your connection.** `nmcli connection up` wants the connection's *name*, not the device. My desktop has two Ethernet ports, and the active connection turned out to be "Wired connection 2." `nmcli -t -f NAME,DEVICE connection show --active` sorts that out.

## Monitoring

Uptime Kuma on the Pi 4 has a DNS monitor for each AdGuard Pi that runs a real lookup, not just a ping. It caught adguard2's power problem before I'd put a finger on it, and it's how I'll know the new supplies are holding up.

## What I'd do differently

Buy decent power supplies on day one. A spare phone charger feels fine until a Pi is doing a real job around the clock. I'd also set up the sync from the start, instead of treating the backup as a copy I'd have to remember to update.

## Related

- [[lab-overview|The lab at a glance]]
- [[proxmox-and-immich|Build: Proxmox, Docker and Immich]]
