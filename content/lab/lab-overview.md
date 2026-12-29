---
title: The Lab at a Glance
description: What hardware is in CrowderLab and what each box does.
tags:
  - lab
  - hardware
date: 2026-12-29
---

A quick map of the lab as it stands. This page gets updated when things move around.

## Compute

| Box | Runs |
| --- | --- |
| Beelink mini PC (Intel N150) | Proxmox, with a Debian VM for Docker. Home Assistant is parked for now. |
| Beelink mini PC (Intel N100) | Plex and Open WebUI for a local LLM |
| Raspberry Pi 4 Model B | Grafana, Prometheus and Uptime Kuma, plus the Meshtastic base station and MeshMonitor |
| Raspberry Pi 3 Model B | Primary AdGuard Home DNS server |
| Raspberry Pi 3 Model B | Backup AdGuard Home DNS server and the lab's GPS time server |

## What runs in Docker

The Debian VM on the N150 runs everything as Dockge stacks:

- **Immich** for phone photo backups, with the library on the NAS
- **Nginx Proxy Manager** as the front door for every service
- **Homepage** as a dashboard for the lab
- **Kiwix** serving an offline copy of Wikipedia, with the archive file on the NAS
- **adguardhome-sync** keeping the backup AdGuard matched to the primary
- **ADS-B flight tracker** feeding FlightRadar24 and FlightAware
- **Minecraft** for the family
- **crowder-sniffer,** a small packet sniffer of my own that turns router traffic into Grafana graphs
- **CL Vault,** my own part numbering and drawing control app for the things I build

## Storage

- TerraMaster NAS: photo storage for Immich, the Kiwix archive, plus general file storage
- QNAP NAS: two mirrored drives, backed up offsite

## Network and access

- MikroTik router, handing out both AdGuard Pis as DNS servers
- ZeroTier for getting back into the home network when I'm away
- Nginx Proxy Manager in front of the self-hosted services, with a wildcard Let's Encrypt certificate
- JetKVM for hands-on access to machines without a monitor

## Time

The lab runs on GPS time. The backup DNS Pi gets it from the satellites, the router follows the Pi, and the rest of the lab follows the router. Internet time servers are there as a backup.

## Radio

- GPS receiver for the time server
- RTL-SDR for the flight tracker
- Meshtastic node on the Phoenix mesh

## Workshop

- Flashforge Adventurer 5M 3D printer, which made the time server's case

## Write-ups

- [[gps-time-server]]
- [[adsb-flight-tracker]]
- [[meshtastic-node]]
- [[minecraft-server]]
- [[backup-dns-adguard]]
- [[proxmox-and-immich]]
