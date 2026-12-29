---
title: CrowderLab Notes
description: Build notes and write-ups from a small home lab in Mesa, Arizona.
---

Welcome to the notes for **CrowderLab**, the home lab I run out of the house in Mesa, Arizona. This is where I write down how things are built, what broke, and what I'd do differently, mostly so future me doesn't have to figure it out twice.

If you're after photos instead of servers, those live over at [dancrowder.blog](https://dancrowder.blog).

## Start here

- [[lab-overview|The lab at a glance]]: what hardware runs what

## Radio and timing

- [[gps-time-server|Build: A GPS time server]]: the whole lab now runs on satellite time
- [[adsb-flight-tracker|Build: An indoor ADS-B flight tracker]]: tracking planes over the Valley from inside the house
- [[meshtastic-node|Build: A Meshtastic base station]]: off-grid messaging, and a fight with radio noise

## Servers and services

- [[proxmox-and-immich|Build: Proxmox, Docker and Immich]]: self-hosted photo backups on a mini PC
- [[backup-dns-adguard|Build: A backup DNS server with AdGuard Home]]: a second Pi so DNS survives one going down
- [[minecraft-server|Minecraft server setup]]: a controlled place for the kids to play

## How these notes are organized

- **builds/**: write-ups of a finished (or finished enough) build
- **lab/**: reference pages that change as the lab changes

Everything here is written in Obsidian and published with [Quartz](https://quartz.jzhao.xyz).
