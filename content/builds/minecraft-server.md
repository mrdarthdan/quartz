---
title: Minecraft Server Setup
description: How I set up a Minecraft server for the family on my homelab.
publish: true
draft: false
tags:
  - minecraft
  - homelab
  - docker
---

I don't know about you, but my oldest kid has begged for ages to play video games, especially Minecraft. It's hard to get a 7-year-old to understand that you can't just set them loose on a video game. I want a controlled environment. That means my own server.

## The hardware

Luckily, I don't really have any hardware to go with my Home Assistant stack right now, so I chose to remove that from my Proxmox box and replace it with the server.

## The Docker Compose file

The setup ran into a couple of hiccups, as always. The first issue was where I picked to download the software. We had attempted to have the YAML grab the file from Modrinth, but when deployed we got failures. We ended up downloading from GeyserMC instead, which worked.

Here's the YAML file I used to get my Docker container spun up for the server:

```yaml
services:
  minecraft:
    image: itzg/minecraft-server:latest
    container_name: minecraft
    restart: unless-stopped
    tty: true
    stdin_open: true
    ports:
      - 25565:25565
      - 19132:19132/udp
    environment:
      EULA: "TRUE"
      TYPE: PAPER
      VERSION: LATEST
      MEMORY: 3G
      MOTD: CrowderLab Minecraft
      DIFFICULTY: normal
      VIEW_DISTANCE: 8
      ENABLE_WHITELIST: "true"
      WHITELIST: Minecraft USERNAME
      PLUGINS: >
        https://download.geysermc.org/v2/projects/geyser/versions/latest/builds/latest/downloads/spigot

        https://download.geysermc.org/v2/projects/floodgate/versions/latest/builds/latest/downloads/spigot
      TZ: YOUR TIMEZONE
    volumes:
      - ./data:/data
```

## Getting a client running on Kubuntu

The next issue I had was the client. Running Kubuntu, there should be a Minecraft client I could run natively. It took me three tries:

1. A `.deb` from Microsoft
2. A Flatpak
3. A Snap, which worked

Once logged in, I realized I had to download a previous version, 26.3, instead of the current version, 26.4. NBD, did that. But then the server would not let me log in.

After several tries, I decided to try a different launcher. I downloaded Prism Launcher, and that worked without any hitches.

## Where it ended up

Now I've got a Minecraft server that I can get to from my Kubuntu desktop, as well as from my phone or iPad.
