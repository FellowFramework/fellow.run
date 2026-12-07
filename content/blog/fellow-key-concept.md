---
title: "Fellow Key: Why AI Coding Agents Need a Physical Companion"
description: "An open hardware concept from Fellow Framework: a 10 Gbps USB-C developer vault and hardware Ed25519 approval key shaped as The Explorer and The Builder."
shortAnswer: "Fellow Key is an R&D hardware concept for AI-first software engineering: a pocket-sized USB-C 10 Gbps SSD and Ed25519 Secure Element shaped as Fellow's two companions, keeping API keys, project context and physical human approvals off untrusted host disks and usable from both laptops and USB-C smartphones."
publishedAt: "2026-12-05"
author: "Fellow Framework"
status: "concept"
tags: ["hardware-concept", "security", "ai-agents", "usb-c", "ed25519", "termux"]
image: "/assets/img/blog/fellow-key-duo.webp"
imageAlt: "Fellow Key industrial concept showing the matte Ocean Cyan Explorer and Amber Builder keychains docked face-to-face over a hidden USB-C connector and separated to reveal the USB-C plug."
faq:
  - q: "Is Fellow Key available to buy today?"
    a: "No. Fellow Key is an early R&D hardware concept shared openly to gather engineering feedback before Fellow 1.0. Any software protocol we design around it will first work with off-the-shelf USB-C SSDs and standard FIDO2 security keys."
  - q: "Why not store API keys and .env files on the laptop or phone?"
    a: "Plaintext .env files and long-lived tokens sitting on a workstation or phone can be read by any misbehaving script, compromised dependency or overly broad agent shell command. Keeping secrets encrypted on a removable device and injecting them only into process memory limits exposure strictly to when the key is physically connected."
  - q: "How does a physical key strengthen fellow approve?"
    a: "In software alone, fellow approve is a process guard blocked from MCP, not a cryptographic barrier against an agent with full shell access. Signing the exact content digest with a non-exportable Ed25519 key inside a Secure Element that requires a physical finger touch turns human approval into a verifiable hardware boundary."
  - q: "Why does USB-C flash speed matter for AI coding agents?"
    a: "Cheap USB flash drives deliver only 2–10 MB/s of 4K random I/O, which stalls git status, SQLite, bun install and type checking. Using a native single-chip USB 3.2 Gen 2 UFD-SSD controller (such as Silicon Motion SM2320) with 3D TLC NAND delivers ~1,000 MB/s sequential throughput and high random IOPS under a smartphone-safe power budget."
  - q: "How can one USB-C drive work across Linux, macOS, Windows, Android (Termux) and iOS?"
    a: "By using a single universal exFAT partition for portable data (encrypted vaults, context packs, bare Git repositories and offline binaries) paired with mountable POSIX disk images on desktops and lightweight bare-repo sync into Termux's internal POSIX storage on non-rooted Android phones."
---

Software engineering with AI coding agents has a blind spot: **everything lives in software, on the same disk, under the same shell permissions as the agent itself.**

In [Fellow Framework](/docs), we draw a hard line between what an agent can propose and what a person must approve. Commands like `fellow approve` never run over MCP or `--json`, and destructive migrations require a human signature bound to the exact file hash ([Agent-native engineering](/docs/agents)). Yet our own documentation is blunt about the limit of a software-only boundary: *a local terminal check is a process control, not a cryptographic barrier against something that already has shell access.*

**Fellow Key** is an early R&D hardware concept exploring what happens when Fellow's tagline — *Never build alone* — becomes a physical object on your keyring.

## Two companions, one physical handshake

Fellow's visual identity is built around two sculptural companions: **The Explorer** (Ocean Cyan) and **The Builder** (Amber), separated by a clean curved channel of negative space.

In the Fellow Key concept, those two companions are a pair of matte velvety-elastomer keychains that dock face-to-face around a **USB-C connector**:

- **The Builder (Amber)** is the active USB-C device: a compact **10 Gbps UFD-SSD** paired with a **hardware Secure Element (Ed25519)** and a hidden capacitive touch pad beneath the matte shell.
- **The Explorer (Ocean Cyan)** is the magnetic protective companion cap — shielding the USB-C plug inside your pocket while preserving the signature curved gap between the two silhouettes, with room for a battery-free **NFC chip** in a future split-trust edition.

When docked, the connector is protected and both characters stand together on your keyring. Pull them apart, plug the Builder into a laptop or smartphone, and your portable engineering environment comes online.

## Closing the software-only approval gap

When an AI coding agent operates your codebase — running migrations, rotating secrets, packing signed modules or triggering production deploys — three security questions matter more than raw generation speed:

| Security surface | Software-only workflow | With Fellow Key (hardware concept) |
|---|---|---|
| **Human approvals (`fellow approve`)** | Process control blocked from MCP, stored locally in `.fellow/approvals.json` | **Hardware-signed Ed25519 attestation** bound to the exact SHA-256 digest, released only on physical touch |
| **API keys & `.env` credentials** | Plaintext files on laptop or phone storage | Encrypted vault on the key, **injected only into child process RAM** while plugged in — zero secrets left on disk |
| **Module publisher keys** | `.pem` private key on disk (`.fellow/keys/`) | Non-exportable Ed25519 key inside silicon (`fellow module:pack` never touches the raw private key) |
| **Context & rules portability** | Scattered `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` and skills per machine | One portable **context vault** carrying instruction files, skills, offline docs and a local module registry |

Because the private key never leaves the Secure Element, **no agent — even one with full shell access — can forge a human approval without a physical finger touching the Builder.** And with an NFC-enabled Explorer companion, a team could even require **2-of-2 presence** (two co-founders or maintainer + operator) for production releases.

## From a smartphone in your pocket to an air-gapped workstation

![Fellow Key Builder plugged into the bottom USB-C port of a matte-black smartphone running Fellow CLI while the Ocean Cyan Explorer rests beside it](/assets/img/blog/fellow-key-smartphone.webp)

A pocketable USB-C vault changes how and where developers work with coding agents:

1. **Zero-footprint workstation:** Plug into any trusted laptop, unlock the encrypted vault in memory, run Claude Code, Gemini CLI, Codex or `fellow dev`, and unplug with nothing left behind on the host disk.
2. **Offline-ready Fellow kit:** Carry Bun binaries, the Fellow CLI, the full offline documentation (`llms-full.txt`), signed module packages in a static registry ([Publishing modules](/docs/publishing)) and even lightweight quantized local models — allowing completely air-gapped work when privacy demands it.
3. **Mobile commits and deploys via USB-C + Termux:** Plug the Builder directly into an Android phone running Termux (or a USB-C iPhone/iPad for review and approvals) to inspect diffs, verify an Evidence Report, sync Git branches and sign a production approval from anywhere.

## The two real engineering challenges (no hand-waving)

Turning a cute keychain into serious developer hardware hits two hard engineering walls. Any honest concept has to solve both upfront.

### 1. Random I/O speed and smartphone power limits

Ordinary promotional USB flash drives are unusable for software development. Even when they advertise "150 MB/s read," their **4K random write throughput often drops to 2–10 MB/s** — stalling `git status`, `bun install`, SQLite and type checking, which breaks the fast iteration loop coding agents depend on.

To avoid bottlenecking agents *and* stay compatible with smartphone USB-C OTG ports:

- **Controller:** A single-chip native USB 3.2 Gen 2 UFD-SSD controller (such as the **Silicon Motion SM2320**) removes the power-hungry NVMe-to-USB bridge chip, fits inside a ~50 mm keychain silhouette, and reaches **~1,000 MB/s sequential throughput** with SSD-class random IOPS.
- **Flash & thermals:** 3D TLC NAND (never low-end QLC) mounted against an internal CNC-milled aluminum thermal core beneath the matte elastomer skin.
- **Power budget:** Peak draw held **below 900 mA at 5V** so modern Android and iOS USB-C ports power the drive reliably without brownouts.

### 2. One filesystem across Linux, macOS, Windows, Android and iOS

No single filesystem is both natively writable across all five operating systems **and** fully POSIX-compliant with symlinks and executable bits:

- **`exFAT`** works natively everywhere (Android, iOS/iPadOS, Windows, macOS, Linux), but lacks POSIX symlinks and `chmod +x` — which breaks `node_modules` and direct execution on non-rooted Android.
- **`ext4` / `APFS` / `NTFS`** handle POSIX or native workloads cleanly, but require drivers or fail completely on mobile OSes.

The practical solution is a **single universal `exFAT` partition organized in three clean layers**:

| Layer on `exFAT` | Stored contents | Works everywhere? |
|---|---|---|
| **Portable vault & bootstrap** | Encrypted `secrets.vault`, `CLAUDE.md` / `AGENTS.md` / skills, offline docs, static module registry, optional quantized models | Yes — Linux, macOS, Windows, Android, iOS |
| **Bare Git repositories (`repos/*.git`)** | Full commit history, branches and mirrors without working-tree symlink issues | Yes — standard Git over `exFAT` on every OS, including non-rooted Android Termux |
| **POSIX execution layer** | On desktops: a mountable sparse `ext4` / `APFS` disk image on the drive. On Android Termux: lightweight checkout into internal POSIX storage synced back via bare repos (`git push` / vault sync) | Full symlink + `bun check` speed with zero root required |

## Software first, hardware second

Fellow Key is **just a concept right now** — we are not taking pre-orders and we will not build custom hardware before the software protocol proves itself in daily use.

If the community finds this direction compelling, the build order is straightforward:

1. **Open software protocol first:** Ship an encrypted vault, RAM-only secret injection and hardware-signed `fellow approve` (Ed25519 / FIDO2) that works on **any** off-the-shelf USB-C SSD and security key.
2. **Validate the mobile + offline workflow:** Prove the Termux + bare-repo + context-vault loop end to end.
3. **Industrial prototype:** Use Fellow's existing orthographic character blueprints to build a small Founders Edition hardware run alongside or after Fellow 1.0.

**What do you think?** Would you carry a physical hardware companion for your coding agents — or is a software-only workflow enough for your team? Sign in with **Google or GitHub** below (built directly with `@fellowframework/core/edge` and `<fellow-comments>`, zero third-party widgets) and tell us what would make it genuinely indispensable — or why you think it is overkill.
