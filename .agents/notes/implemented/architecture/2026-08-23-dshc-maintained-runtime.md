# Agent Note: Code-DSH maintained runtime source

Status: implemented

English | [中文](2026-08-23-dshc-maintained-runtime.zh.md)

## Problem

DeepSeek Harness Code previously consumed the official `0.1.1-rc.2` npm packages and carried four generated-output patches in the desktop repository. The patches fixed Windows plugin argument quoting, gave persistent Bash a collision-resistant prompt, supplied four product preset labels, and reserved the macOS traffic-light inset. That split ownership made an official package upgrade unsafe: desktop behavior depended on patches that were neither represented nor tested in Harness source.

## Decision

Code-DSH maintains this repository as the complete Harness source consumed by DeepSeek Harness Code. The maintained family version is `0.1.1-rc.2.code.1`, based on upstream commit `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`. It retains the `@deepseek-ai/*` package names, exports, plugin CLI, profile protocol, and shared DSH home. DeepSeek Harness Code pins this repository as a Git submodule and uses the existing `build:official`, `release:pack --family dsh`, and `release:verify-packed-install` interfaces to build the entire package family locally; this version is not published as an official DeepSeek npm release.

The release process drives pnpm and npm through their JavaScript entry points on Windows. This keeps the existing release interface usable after Node's `.cmd` spawn hardening without enabling a command shell or losing argument boundaries.

The four desktop-owned behaviors now live at their source boundaries: the CLI quotes Windows shell arguments before invoking `pnpm`; terminal-bash uses `__DSH_PERSISTENT_BASH_PROMPT__`; ui-agent-preset provides the existing `anchored-standard`, `cordis-with-products`, `router-spec`, and `router-standard` product copy; ui-sidebar applies `46px` expanded and `58px` collapsed top padding only when the document declares the macOS desktop platform.

## Alternatives considered

- **Keep pnpm patches in the desktop repository** — rejected because generated output remains the behavioral source of truth and every official package update must manually rebase four independent patches.
- **Publish renamed `dsh-code` packages** — rejected because it creates a parallel package and protocol identity without solving source ownership.
- **Publish the maintained family to the official npm namespace** — rejected because Code-DSH is a community distribution and must not present its build as an official DeepSeek release.
- **Fork only the four affected packages** — rejected because workspace packages form one versioned release family and a mixed official/maintained runtime would make provenance and compatibility ambiguous.

## Consequences

- The desktop repository consumes one commit and one complete maintained package family; it no longer needs Harness patches or registry fallback for Harness packages.
- Upstream upgrades are explicit source merges into this repository. The four maintained behaviors and their source tests are reviewed and resolved during that merge.
- Package consumers still see the upstream names and protocols, while provenance is expressed by the `.code.1` version, the pinned Git commit, and the desktop runtime manifest.
- The four changes are intentionally product-specific. They remain small source deltas rather than new general-purpose extension APIs.
- Windows builds can pack and verify the family with the same release commands used on Unix hosts.
