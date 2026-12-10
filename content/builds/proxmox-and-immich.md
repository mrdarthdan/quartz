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

I gave the Debian VM 8 GB of RAM. That's enough for the Docker stacks without hogging the box, because I plan to run several VMs at once and I like to spin up a new distro now and then just to try it out.

## Storage: photos on the NAS

Immich's library lives on the NAS, mounted into the Debian VM over SMB, and the Immich container points at that mount. The mini PC only holds the app and its database. The photos themselves sit on the NAS drives.

I split it up this way because each box is good at one half of the job. The TerraMaster has plenty of storage but not much compute to handle workloads. The N150 has a decent amount of power but not much disk. Pair them up and I've got a great photo library solution, duct-taped together.

## The reverse proxy and certificate

Every service gets its own subdomain, and Nginx Proxy Manager sends each one to the right container. Instead of a certificate per service, I use a single **wildcard** certificate from Let's Encrypt, issued with a Cloudflare DNS challenge. Two nice side effects:

1. A new service gets HTTPS right away. Add the proxy host, pick the existing certificate, done.
2. Individual service names never show up in public certificate logs, because only the wildcard is ever issued.

## Remote backups without opening ports

Nothing here is exposed to the internet. The phone joins the ZeroTier network, so when I'm out shooting it can still reach Immich as if it were home, and backups keep running.

My approach is simple: everything on the phone backs up to Immich, and I cull later. The first full sync takes a while, but once the library has caught up, backing up new photos as they show up is no big deal.

## Lessons learned

Honestly, I was intimidated by this project. I'd had a hard time with this kind of thing in the past. I've set up several NAS boxes, Plex servers and Pi-holes over the years, but configuring Docker containers was a hump I couldn't get over on my own.

What finally got me past it was working through it with Claude. I'm learning to configure containers as I go, working through each section of a config file until I understand what it does, instead of pasting something in and hoping. Each new stack makes the next one less scary.

## Related

- [[lab-overview|The lab at a glance]]
