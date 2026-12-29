---
title: "Build: A Meshtastic Base Station"
description: A Meshtastic node on the Pi 4 with a MeshMonitor dashboard, the settings the Phoenix mesh uses, and a fight with radio noise.
tags:
  - build
  - meshtastic
  - radio
  - docker
  - raspberry-pi
date: 2026-12-29
---

Meshtastic is text messaging over small, low-power radios that pass messages along for each other, with no cell towers and no internet. I wanted a backup way to communicate if the phones ever go down, and a way to see who else is on the air around here.

## The pieces

- **muzi works Base Duo** with its battery, on USB
- **Raspberry Pi 4,** the same one that runs Grafana
- **MeshMonitor** in Docker for the map, node list and messages

The Base Duo has no Wi-Fi, and MeshMonitor connects over the network. A small serial bridge container sits between them.

## The stack

```yaml
services:
  serial-bridge:
    image: ghcr.io/yeraze/meshtastic-serial-bridge:latest
    container_name: meshtastic-serial-bridge
    devices:
      - /dev/serial/by-id/YOUR_DEVICE:/dev/ttyACM0
    environment:
      - SERIAL_DEVICE=/dev/ttyACM0
      - BAUD_RATE=115200
      - TCP_PORT=4403
    restart: unless-stopped

  meshmonitor:
    image: ghcr.io/yeraze/meshmonitor:latest
    container_name: meshmonitor
    ports:
      - "8080:3001"
    volumes:
      - meshmonitor-data:/data
    environment:
      - TZ=America/Phoenix
      - NODE_ENV=production
      - MESHTASTIC_NODE_IP=serial-bridge
      - ALLOWED_ORIGINS=https://YOUR_HOSTNAME
      - COOKIE_SECURE=true
      - TRUST_PROXY=1
      - SESSION_SECRET=${SESSION_SECRET}
    depends_on:
      - serial-bridge
    restart: unless-stopped

volumes:
  meshmonitor-data:
```

Port 4403 isn't published on purpose. Anyone who can reach it can control the radio. `ALLOWED_ORIGINS`, `COOKIE_SECURE` and `TRUST_PROXY` are what it needed to work behind Nginx Proxy Manager. Change the default password the first time you log in.

## Settings for the Phoenix mesh

This was the big one. The default preset is Long Fast, and the Phoenix mesh doesn't use it. As of December 2026:

| Setting | Value |
| --- | --- |
| Region | US |
| Preset | Medium Range - Fast |
| Frequency slot | 18 |
| Hop limit | 5 |

On the wrong preset you won't hear anyone, and the radio gives you no hint why.

## The noise problem

My node hears the mesh well, but getting back out is marginal. The best relay I can reach hears me at around -10 dB, and this preset stops working at about -12.5.

To find out if it was the radio or the house, I took the node for a drive:

| Where | Noise floor |
| --- | --- |
| At home | -79 to -92 dBm |
| Away from home | -98 to -106 dBm |

Closer to zero is noisier, so something in or near the neighborhood is drowning out the weak signals. The USB connection only accounts for a few dB of it, and I've ruled out the Pi, the RTL-SDR and the smart speaker.

I also tried two longer whip antennas, sure that they'd help. Both did worse than the little stubby it came with, so the stubby is back on.

## Gotchas

- **Reconnecting:** after the radio restarts or gets unplugged, MeshMonitor needs a nudge: `docker compose up -d --force-recreate`
- **The clock:** the board forgets the time when it loses power, so check the dates after a restart.
- **One app at a time:** the phone app and MeshMonitor compete for the radio. Disconnect one before using the other.
- **The reset button:** one press wiped my radio settings and the node's name. Write your settings down.

## What's next

A second Base Duo for going mobile, and getting the base station up higher without mounting anything permanently.

## Related

- [[adsb-flight-tracker|Build: An indoor ADS-B flight tracker]]
- [[lab-overview|The lab at a glance]]
