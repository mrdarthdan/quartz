---
title: "Build: A GPS Time Server on a Raspberry Pi"
description: Turning the backup AdGuard Pi into a stratum 1 time server with a GPS HAT, then finding the best way to point an indoor antenna.
tags:
  - build
  - gps
  - ntp
  - raspberry-pi
  - grafana
  - 3d-printing
date: 2026-12-29
---

Every machine in the lab used to get its time from the internet. That works, but it's a chain of other people's servers, and it's only good to a few milliseconds. GPS satellites carry very accurate clocks and broadcast the time for free. So now the lab gets its time from them, through a Raspberry Pi that was already sitting there running backup DNS.

```
GPS satellites → Pi (stratum 1) → router (stratum 2) → everything else (stratum 3)
```

![The finished time server in its blue printed case, with the power and antenna cables plugged in](gps-time-server-case.jpg)

*The finished time server, running. Cable management not included.*

## The pieces

- **Raspberry Pi 3 Model B:** adguard2, from [[backup-dns-adguard|the backup DNS build]]. It does both jobs without complaint.
- **Uputronics GPS/RTC HAT:** a u-blox M8 receiver with a pulse-per-second output. It plugs onto the header with no soldering.
- **An active GPS antenna** on a 5 m cable, so the antenna can sit in a window while the Pi stays put.
- **A 3D printed case**
- **chrony and gpsd** for the software side

## Why the pulse matters

The GPS sends the time as text over a serial port, but that text arrives late, and by a slightly different amount each time. Mine runs about 45 to 70 ms behind. The receiver also sends an electrical pulse at the exact start of every second (PPS). The text says *which* second it is, and the pulse says exactly *when* it started.

## How it went together

### 1. Free up the good serial port

On a Pi 3, Bluetooth uses the better of the two serial ports. The GPS needs it more, so Bluetooth is off. These lines go at the end of `/boot/firmware/config.txt`:

```ini
[all]
dtoverlay=disable-bt
dtoverlay=pps-gpio,gpiopin=18
```

The second one tells the Pi the pulse arrives on GPIO 18, which is where this HAT puts it. The serial console also has to be off, and the serial port and I2C on (`raspi-config` does all three).

### 2. gpsd

```bash
sudo apt install -y gpsd gpsd-clients pps-tools chrony i2c-tools
```

In `/etc/default/gpsd`:

```bash
DEVICES="/dev/ttyAMA0 /dev/pps0"
GPSD_OPTIONS="-n"
USBAUTO="false"
```

After a reboot, `cgps` should show a 3D fix, and `sudo ppstest /dev/pps0` should print one line per second.

### 3. chrony

In `/etc/chrony/conf.d/gps.conf`:

```
refclock SHM 0 refid NMEA noselect
refclock PPS /dev/pps0 refid PPS poll 4 prefer
allow LAN_SUBNET
```

`noselect` means chrony watches the text time but never sets the clock from it. The regular internet servers stay in the list. They tell chrony which second each pulse belongs to, and they take over if GPS drops out.

It's working when `chronyc sources` shows `#* PPS` and `chronyc tracking` says `Stratum : 1`. Mine usually sits within a microsecond or two.

### 4. Move the lab over

The router was already the time server for everything else, so only the router had to change. The GPS Pi goes first, with internet servers as backups:

```
/system ntp client set servers=GPS_PI_IP,time.cloudflare.com,0.pool.ntp.org,1.pool.ntp.org
```

Before doing that, take the router **out** of the Pi's own sources. Otherwise each one is following the other.

## Watching it in Grafana

[gpsd-prometheus-exporter](https://github.com/brendanbank/gpsd-prometheus-exporter) publishes satellites, signal strength and clock offset for Prometheus, and it comes with a dashboard. Three things to fix after installing it:

- **The sample settings belong to someone else.** The reference location is the White House, and there's a 3 ms PPS correction for the author's hardware. Change both.
- **The PPS panels stay empty** until gpsd has `/dev/pps0` in its device list.
- **It publishes your exact location.** Keep that dashboard on your own network, and crop your screenshots.

The receiver also reports noise and jamming levels, which the exporter doesn't pick up. A small script on a one-minute systemd timer asks for them and hands them to node_exporter:

```bash
ubxtool -p MON-HW -P 18 -v 2 localhost:2947:/dev/ttyAMA0
```

The numbers to graph are `noisePerMS`, `agcCnt` and `jamInd`. That last one runs from 0 to 255, and mine idles around 16 to 20.

## Which way should the antenna point?

I can't put an antenna outside, so it lives on a windowsill. At first it was on its side with the dome facing south. I recorded every satellite it heard for a day, laid it flat with the dome up, and recorded again. This compares the same 19 hours of sky:

| Direction | On its side | Flat, dome up | Gain |
| --- | --- | --- | --- |
| Overhead | 24.6 | 28.2 | +3.6 |
| North | 20.5 | 26.1 | +5.6 |
| East | 23.1 | 26.8 | +3.7 |
| South | 23.0 | 25.1 | +2.1 |
| West | 19.0 | 23.4 | +4.4 |

*Average signal in dBHz, for satellites at least 15° above the horizon.*

It got better in every direction, including the one it used to point at. For scale, 3 dB is about double the signal power.

Two things I learned about measuring it:

- **Compare the same hours.** GPS satellites repeat nearly the same paths each day, about four minutes earlier each time.
- **Leave out the WAAS satellites.** They hang in one spot in the southern sky and were often too weak to read. Before I removed them, they made south look like my worst direction.

## Download the case

![Exploded view of the two-part case](gps-case-v2.png)

A base and a screw-down lid for a **Raspberry Pi 3 Model B with the Uputronics GPS/RTC HAT**, about 95 × 77 × 37 mm.

I had Google's Antigravity design the original, then worked out the fit problems on the real thing and had Claude fix the model. Use it, change it, share it.

- [Both parts, laid out for printing (3MF)](gps-case-v2.3mf)
- [Base only (STL)](gps-case-v2-base.stl)
- [Lid only (STL)](gps-case-v2-lid.stl)

**How I printed it:** PETG on a Flashforge Adventurer 5M, 0.4 mm nozzle, 0.2 mm layers, 4 walls, 15% infill, no supports. The 3MF holds only the shapes, so use your own printer's settings.

**Hardware:** every screw hole is sized for M2.5.

| Where | What |
| --- | --- |
| Up through the floor and the Pi, into the HAT's standoffs | 4 × M2.5 × 10 mm screws |
| Lid to base | 4 × M2.5 × 12 mm screws and 4 × M2.5 nuts, which slide into the slots in the corner posts |
| Top of the HAT | The short M2.5 screws and 11 mm standoffs that come with it |

There are four shallow round recesses underneath for stick-on rubber feet, up to 8 mm across.

The power plug and the antenna both fit this version without any trimming. The 10 mm length comes from measuring the model, so check it against your own parts. Take the microSD card out before you lower the Pi in, and don't force the lid if a cable is in the way.

## Gotchas

**The case took two tries.** The first print didn't leave enough room for the power plug or the antenna connector, so I opened it up by hand. The second version has one tall opening for both, and everything plugs in without cutting.

**Check your screws.** The case, the Pi and the HAT's standoffs are all M2.5. I bought M2 without looking closely, and they're just small enough to be useless.

**Laggy is fine, loopy isn't.** It's normal for the text time to be tens of milliseconds off. Two servers following each other is not.

## Still to do

- Set the correction for the serial delay, so the Pi can find the right second without the internet
- Turn on the HAT's clock chip, so the Pi starts up with roughly the right time

## Related

- [[backup-dns-adguard|Build: A backup DNS server with AdGuard Home]]
- [[lab-overview|The lab at a glance]]
