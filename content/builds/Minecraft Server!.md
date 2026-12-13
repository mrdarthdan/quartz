---
title: Minecraft Server Setup
description: How I set up a Minecraft Server for the family on my homelab.
publish: "true"
draft: "false"
---
---

I don't know about you, but my oldest kid has begged for ages to get to play video games, especially Minecraft. It's hard to get a 7 year old to understand that you can't just set them loose on a video game. I want a controlled environment. That means my own server.

Luckily, I don't really have any hardware to go with my Home Assistant stack right now, so I chose to remove that from my Proxmox box and replace it with the server. 

The setup ran into a couple of hiccups, as always. The first issue was where I picked to download the software. We had attempted to have the yaml grab the file from Modrinth, but when deployed we got failures. We ended up downloading from GeyserMC instead, which ended up working.

Here's the yaml file I used to get my docker spun up for the server.

`services:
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
      - ./data:/data`

The next issue I had was regarding the client. Running Kubuntu, there should be a Minecraft client I could find to run natively. Took me three tries. Tried to download a .deb from Microsoft, tried a flatpak, and finally tried a snap, which worked.

Once logged in, I realized I had to download a previous version, 26.3, instead of current version 26.4. NBD, did that. But then, the server would not let me log in. 

After several tries, I decided to try a different launcher. I downloaded Prism Launcher. That worked without any hitches. 

Now I've got a minecraft server that I can get to from my Kubuntu desktop, as well as from my phone or iPad.