---
title: The Lab at a Glance
description: What hardware is in CrowderLab and what each box does.
tags:
  - lab
  - hardware
date: 2026-12-09
---

A quick map of the lab as it stands. This page gets updated when things move around.

## Compute

| Box | Runs |
| --- | --- |
| Beelink mini PC (Intel N150) | Proxmox: Home Assistant, a Debian VM for Docker, and a ReactOS VM for fun |
| Beelink mini PC (Intel N100) | Plex and Open WebUI for a local LLM |
| Raspberry Pi 4 Model B | Network monitoring with Grafana |
| Raspberry Pi 3 Model B (x3) | AdGuard, a backup AdGuard, and a future indoor ADS-B flight tracker |

## Storage

- TerraMaster NAS: photo storage for Immich, plus general file storage

## Network and access

- MikroTik router
- ZeroTier for getting back into the home network when I'm away
- Nginx Proxy Manager in front of the self-hosted services, with a wildcard Let's Encrypt certificate
- JetKVM for hands-on access to machines without a monitor

## Write-ups

- [[proxmox-and-immich]]

> [!note] What isn't on this page
> Internal addresses, hostnames and network names stay in my private notes. This page is the public version.
