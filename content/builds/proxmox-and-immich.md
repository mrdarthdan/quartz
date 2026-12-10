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
- **Storage:** a TerraMaster NAS, shared over SMB
- **Front door:** Nginx Proxy Manager with a wildcard Let's Encrypt certificate for my lab domain
- **Remote access:** ZeroTier on the MikroTik router, so the phone can back up from anywhere without opening any ports

## Why Proxmox and a Docker VM

The N150 already runs Home Assistant under Proxmox, and I wanted Home Assistant left alone while I tinker. Putting Docker in its own Debian VM means a bad container experiment can't take the house automations down with it, and I can snapshot the VM before I change anything big.

I gave the Debian VM 8 GB of RAM. That's enough for the Docker stacks without hogging the box, because I plan to run several VMs at once and I like to spin up a new distro now and then just to try it out.

## Storage: photos on the NAS

Immich's photo library lives on the NAS. The mini PC only holds the app and its database. The photos themselves sit on the NAS drives.

I split it up this way because each box is good at one half of the job. The TerraMaster has plenty of storage but not much compute to handle workloads. The N150 has a decent amount of power but not much disk. Pair them up and I've got a great photo library solution, duct-taped together.

### Getting the share mounted

The share wasn't mounted anywhere when I started, so this took some working out.

**First plan: mount it on the VM.** The usual way is a line in the Debian VM's `/etc/fstab` so the share mounts at boot, then point Immich at that folder. The catch: I was doing everything from Dockge, and Dockge's console isn't a full shell on the VM, so editing `fstab` from there wasn't going to work.

**What I did instead: let Docker mount it.** Docker can mount a network share itself as a named volume. The whole thing then lives in one Dockge stack, with nothing to set up on the VM.

**NFS, then SMB.** I started down the NFS road, but the share I actually had was an SMB (Windows-style) share, the same one my desktop already mounts. Docker handles SMB too (it calls it `cifs`), so I switched.

The Immich server's upload folder points at a named volume instead of a local path:

```yaml
  immich-server:
    volumes:
      - immich-upload:/data
      - /etc/localtime:/etc/localtime:ro
```

At the bottom of the compose file, that volume is defined as the NAS share:

```yaml
volumes:
  model-cache:
  immich-upload:
    driver: local
    driver_opts:
      type: cifs
      device: "//NAS_IP/share/immich"
      o: "addr=NAS_IP,username=${NAS_USER},password=${NAS_PASS},vers=3.0,uid=0,gid=0,file_mode=0770,dir_mode=0770"
```

The NAS login goes in the stack's `.env` file, not the compose file, so it isn't sitting in plain sight:

```
NAS_USER=...
NAS_PASS=...
```

A few things that mattered:

- **The database stays local.** Immich's Postgres database lives on the VM's own disk (`DB_DATA_LOCATION=./postgres`). Immich doesn't support running its database on a network share, so only the photos go to the NAS.
- **The folder has to exist first.** Create the `immich` folder on the NAS share before deploying, or the mount fails.
- **Watch the password characters.** A `$`, `,` or `=` in the NAS password breaks the mount line.
- **A nice side effect.** If the NAS is unreachable, the container won't start. That's what I want: photos can't quietly land on the VM's disk while the NAS is down and end up split between two places.

## The reverse proxy and certificate

Every service gets its own subdomain, and Nginx Proxy Manager sends each one to the right container. Instead of a certificate per service, I use a single **wildcard** certificate from Let's Encrypt, issued with a Cloudflare DNS challenge. Two nice side effects:

1. A new service gets HTTPS right away. Add the proxy host, pick the existing certificate, done.
2. Individual service names never show up in public certificate logs, because only the wildcard is ever issued.

## Remote backups without opening ports

Nothing here is exposed to the internet. The phone joins the ZeroTier network, so when I'm out shooting it can still reach Immich as if it were home, and backups keep running.

My approach is simple: everything on the phone backs up to Immich, and I cull later. The first full sync takes a while, but once the library has caught up, backing up new photos as they show up is no big deal.

## Lessons learned

Honestly, I was intimidated by this project. I'd had a hard time with this kind of thing in the past. I've set up several NAS boxes, Plex servers and Pi-holes over the years, but configuring Docker containers was a hump I couldn't get over on my own.

What finally got me past it was working through it with Claude. I'm learning to configure containers as I go, working through each section of a config file until I understand what it does, instead of pasting something in and hoping. Each new stack makes the next one less scary. The share mount is a good example: the first plan didn't fit how I was working, and figuring out why taught me more than if it had just worked.

## Related

- [[lab-overview|The lab at a glance]]
