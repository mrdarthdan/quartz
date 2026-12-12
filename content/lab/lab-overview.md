---
title: The Lab at a Glance
description: What hardware is in CrowderLab and what each box does.
tags:
  - lab
  - hardware
date: 2026-12-11
---

A quick map of the lab as it stands. This page gets updated when things move around.

## Compute

| Box | Runs |
| --- | --- |
| Beelink mini PC (Intel N150) | Proxmox: Home Assistant, a Debian VM for Docker, and a ReactOS VM for fun |
| Beelink mini PC (Intel N100) | Plex and Open WebUI for a local LLM |
| Raspberry Pi 4 Model B | Network monitoring with Grafana and Prometheus, plus Uptime Kuma for service checks |
| Raspberry Pi 3 Model B (x2) | A pair of AdGuard Home DNS servers, kept in sync |
| Raspberry Pi 3 Model B | Future indoor ADS-B flight tracker |

## What runs in Docker

The Debian VM on the N150 runs everything as Dockge stacks:

- **Immich** for phone photo backups, with the library on the NAS
- **Nginx Proxy Manager** as the front door for every service
- **Homepage** as a dashboard for the lab
- **Kiwix** serving an offline copy of Wikipedia, with the archive file on the NAS
- **adguardhome-sync** keeping the backup AdGuard matched to the primary

## Storage

- TerraMaster NAS: photo storage for Immich, the Kiwix archive, plus general file storage

## Network and access

- MikroTik router, handing out both AdGuard Pis as DNS servers
- ZeroTier for getting back into the home network when I'm away
- Nginx Proxy Manager in front of the self-hosted services, with a wildcard Let's Encrypt certificate
- JetKVM for hands-on access to machines without a monitor

## Write-ups

- [[proxmox-and-immich]]
- [[backup-dns-adguard]]
