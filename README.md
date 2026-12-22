<!--
  This is a GitHub *profile* README. It only renders on the profile page while it lives in a
  public repository named exactly after the account:  github.com/ischyr/ischyr  ->  README.md

  The header is generated. To change its text, edit TEXT in assets/build-header.mjs and run it.
-->

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/header-light.gif">
  <img src="assets/header-dark.gif" width="100%" alt="ischyr. Senior penetration tester. Adversary simulation, red team operations and exploit development. OSCE3, OSEP, OSWE, OSED, OSCP, CRTO, CRTP, PNPT.">
</picture>
</p>

<p align="center">
  <a href="#research">Research</a> &nbsp;·&nbsp;
  <a href="#tools">Tools</a> &nbsp;·&nbsp;
  <a href="https://blog.disruption-academy.com">Blog</a>
</p>

I break into networks and applications for clients who asked for it, then write down how. Most of what is public here is the second half: vulnerability research, notes on Windows internals, and the tools that came out of doing the work.

> Signed scope, or nothing runs.<br>
> Every tool in here assumes authorisation and a client who asked for it.<br>
> Out of scope is not a suggestion.

## Research

**Found and disclosed**

| CVE | Target | Issue |
|:--|:--|:--|
| [`CVE-2025-57254`](https://github.com/ischyr/research-and-development/tree/main/CVE-2025-57254) | Hospital Management System 1.0 | Unauthenticated SQL injection |
| [`CVE-2025-52203`](https://github.com/ischyr/research-and-development/tree/main/CVE-2025-52203) | DevaslanPHP project-management 1.2.4 | Stored XSS through the ticket name |

**Taken apart** &nbsp;<sub>public CVEs, each with an analysis and a proof of concept</sub>

| CVE | Target | Issue |
|:--|:--|:--|
| [`CVE-2026-85706`](https://github.com/ischyr/research-and-development/tree/main/CVE-2026-85706) | GitLab CE/EE | Unauthenticated arbitrary file read |
| [`CVE-2026-48842`](https://github.com/ischyr/research-and-development/tree/main/CVE-2026-48842) | Roundcube Webmail | Pre-auth SQL injection in `virtuser_query` |
| [`CVE-2026-27886`](https://github.com/ischyr/research-and-development/tree/main/CVE-2026-27886) | Strapi Content API | Sanitiser bypass, through to admin takeover |
| [`CVE-2026-22599`](https://github.com/ischyr/research-and-development/tree/main/CVE-2026-22599) | Strapi Content-Type Builder | SQL injection through `column.defaultTo` |

## Tools

**[Engy Report](https://github.com/ischyr/engy-report)** is a pentest reporting platform that fills your own Word template. You write the findings, it writes the document: a reusable finding library, CVSS 3.1 and 4.0 scoring, and several people on one engagement. Self-hosted. There is a [tour](https://ischyr.github.io/engy-report-presentation/).

<p align="center">
  <img src="assets/tools/engy-findings.png" width="32.5%" alt="Engy Report: the findings of an engagement, ordered by CVSS score">
  <img src="assets/tools/engy-cvss.png" width="32.5%" alt="Engy Report: the CVSS calculator inside a finding">
  <img src="assets/tools/engy-template.png" width="32.5%" alt="Engy Report: every placeholder in a Word template and whether it resolved">
</p>

**[Belchy](https://github.com/ischyr/belchy-suite-proxy)** is an intercepting HTTP(S) proxy for web application testing: a Rust engine in a desktop app that stays responsive at 100k requests. History, Repeater, Intruder, macros and native Nuclei templates, with small JavaScript actions for the steps you repeat.

<p align="center">
  <img src="assets/tools/belchy-dashboard.png" width="32.5%" alt="Belchy: the dashboard, with traffic, findings and testing coverage">
  <img src="assets/tools/belchy-history.png" width="32.5%" alt="Belchy: HTTP history with a request, its response and the inspector">
  <img src="assets/tools/belchy-repeater.png" width="32.5%" alt="Belchy: Repeater with the custom actions panel">
</p>

## Day 94

<p>
  <img src="assets/red-team-dropbox-banner.jpg" width="100%" alt="A small black box in a server rack, connected by a red cable. Its label reads: do not unplug, IT dept. The caption reads: Adversary emulation, day 94. Nobody has unplugged it.">
</p>

On day 1, a small black box appeared in the rack below SW-02, with a red cable and a handwritten label.

On day 12, somebody dusted it. On day 40 the whole rack was recabled, carefully, around it. On day 71 a new starter asked what it did. Nobody knew, but it said not to unplug it.

On day 94 it was in the report, with a photo. The first question in the debrief was whether it was safe to unplug.

<sub>A work of fiction.</sub>
