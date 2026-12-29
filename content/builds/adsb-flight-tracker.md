---
title: "Build: An Indoor ADS-B Flight Tracker"
description: Tracking planes over the Valley with an RTL-SDR and an indoor antenna, and feeding FlightRadar24 and FlightAware.
tags:
  - build
  - adsb
  - sdr
  - docker
  - radio
date: 2026-12-29
---

Most aircraft broadcast their position, altitude and speed on 1090 MHz, and a cheap USB radio can pick it up. I wanted my own live map of what's flying over the house, and I wanted to share the data with the big tracking sites.

## The pieces

- **RTL-SDR** USB receiver
- **A dual-band 978/1090 MHz antenna,** mounted indoors
- **The Debian Docker VM** on the N150, with the RTL-SDR passed through from Proxmox

The plan was to give this job to a spare Raspberry Pi 3. That Pi died, so it became one more Dockge stack instead.

## The stack

**ultrafeeder** runs the radio, decodes the signals and draws the map. Each feeder is a small container that reads from it.

```yaml
services:
  ultrafeeder:
    image: ghcr.io/sdr-enthusiasts/docker-adsb-ultrafeeder:latest
    container_name: ultrafeeder
    restart: unless-stopped
    device_cgroup_rules:
      - 'c 189:* rwm'
    ports:
      - 8090:80
    environment:
      - TZ=America/Phoenix
      - READSB_DEVICE_TYPE=rtlsdr
      - READSB_LAT=YOUR_LATITUDE
      - READSB_LON=YOUR_LONGITUDE
      - READSB_ALT=YOUR_ALTITUDE
      - READSB_GAIN=autogain
      - READSB_STATS_RANGE=true
      - UPDATE_TAR1090=true
    volumes:
      - /opt/adsb/ultrafeeder/globe_history:/var/globe_history
      - /opt/adsb/ultrafeeder/graphs1090:/var/lib/collectd
      - /dev/bus/usb:/dev/bus/usb
    tmpfs:
      - /run:exec,size=256M
      - /tmp:size=128M
      - /var/log:size=32M

  fr24feed:
    image: ghcr.io/sdr-enthusiasts/docker-flightradar24:latest
    container_name: fr24feed
    restart: unless-stopped
    ports:
      - 8754:8754
    environment:
      - BEASTHOST=ultrafeeder
      - FR24KEY=YOUR_SHARING_KEY
```

FlightAware works the same way with the `docker-piaware` container. Feeding both sites also gets you an upgraded account on each, which is a nice trade for a radio I'd be running anyway.

## Moving the antenna

I rent, so nothing gets bolted to the roof. The antenna started on a windowsill, which mostly saw planes on that side of the house. Moving it up to the ceiling got me more aircraft and coverage all the way around. The farthest planes were about as far away as before, but now they show up in every direction.

## Gotchas

**Paste your real key.** I pasted a placeholder in where the sharing key goes. Twice. The real one shows up at the very end of the FlightRadar24 signup wizard, so don't quit out of it early.

**A VM isn't great for timing.** FlightAware can locate planes that don't send a position by comparing arrival times between stations (MLAT). It flags mine for unreliable timing, most likely because the USB radio goes through a virtual machine. The map and the regular feeds work fine without it.

## What's next

I have a few ESP32 boards on the bench, and the plan is a tiny desk radar that shows planes from this tracker.

## Related

- [[proxmox-and-immich|Build: Proxmox, Docker and Immich]]
- [[lab-overview|The lab at a glance]]
