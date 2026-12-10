---
title: "Build: Proxmox, Docker and Immich on a Mini PC"
description: Moving phone photo backups onto my own hardware with Immich, a NAS and a reverse proxy.
tags:
  - build
  - proxmox
  - docker
  - immich
  - self-hosting
date: 2026-12-09
---

> [!todo] Draft
> This is a starter draft. The callouts marked **Fill in** are spots only I can answer. Delete each one once it's written.

I wanted my phone photo backups living on hardware I own instead of only in someone else's cloud. As a landscape photographer that's a lot of pictures, so the storage had to be the NAS, not the mini PC's SSD. This is how it came together.

## The pieces

- **Host:** a Beelink mini PC with an Intel N150, running Proxmox
- **VM:** a Debian VM that does nothing but run Docker
- **Stack management:** Dockge, so each app is a compose stack I can see and edit in a browser
- **App:** Immich, the self-hosted photo and video backup app
- **Storage:** a TerraMaster NAS, shared to the VM over SMB
- **Front door:** Nginx Proxy Manager with a wildcard Let's Encrypt certificate for my lab domain
- **Remote access:** ZeroTier on the MikroTik router, so the phone can back up from anywhere without opening any ports

## Why Proxmox and a Docker VM

The N150 already runs Home Assistant under Proxmox, and I wanted Home Assistant left alone while I tinker. Putting Docker in its own Debian VM means a bad container experiment can't take the house automations down with it, and I can snapshot the VM before I change anything big.

> [!todo] Fill in
> How much RAM and disk did the Debian VM get? Anything you'd size differently now?

## Storage: photos on the NAS

Immich's library lives on the NAS, mounted into the Debian VM over SMB, and the Immich container points at that mount. The mini PC only holds the app and its database. The photos themselves sit on the NAS drives.

> [!todo] Fill in
> How the share is mounted (fstab, a systemd mount, or a Docker volume), and any permission gotchas you hit along the way.

> [!warning] Lesson worth writing up
> If the share isn't mounted when Immich starts, the app can end up writing into an empty local folder instead of the NAS. Worth noting how you guard against that, if you do.

## The reverse proxy and certificate

Every service gets its own subdomain, and Nginx Proxy Manager sends each one to the right container. Instead of a certificate per service, I use a single **wildcard** certificate from Let's Encrypt, issued with a Cloudflare DNS challenge. Two nice side effects:

1. A new service gets HTTPS right away. Add the proxy host, pick the existing certificate, done.
2. Individual service names never show up in public certificate logs, because only the wildcard is ever issued.

## Remote backups without opening ports

Nothing here is exposed to the internet. The phone joins the ZeroTier network, so when I'm out shooting it can still reach Immich as if it were home, and backups keep running.

> [!todo] Fill in
> Which phone app settings you use for background backup, and how it behaves on cellular.

## What I'd do differently

> [!todo] Fill in
> The honest part. What took longest, what you'd skip, what's next on the list.

## Related

- [[lab-overview|The lab at a glance]]
