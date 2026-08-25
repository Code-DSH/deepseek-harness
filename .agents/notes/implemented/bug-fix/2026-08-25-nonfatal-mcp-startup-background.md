# Agent Note: Non-fatal MCP startup runs in the background

Status: implemented

English | [中文](2026-08-25-nonfatal-mcp-startup-background.zh.md)

## Problem

`failOnStartupError: false` allowed an initial MCP failure but still awaited the complete connection and tool-discovery attempt before activating the plugin. A half-open remote transport or unresponsive tool-list cursor could therefore prevent an otherwise independent application, including the Web listener, from activating for an unbounded interval.

## Decision

A non-fatal MCP client instance starts the supervised connection, registers its disposer, and activates without awaiting `connection.ready`. Successful discovery publishes tools later through the same generation transaction, while operational failures remain owned and logged by the reconnect supervisor. The background readiness promise has a rejection handler only for unexpected implementation failures, so it cannot create an unhandled process rejection.

`failOnStartupError: true` retains strict startup ordering: activation waits for the initial connection and tool synchronization, publishes tools before returning, and rejects with the initial cause when that attempt fails.

## Verification

The apply lifecycle test holds the mocked initial connection open and proves that non-fatal activation settles with no premature tool registration, then observes the tool after the connection is released. The existing strict lifecycle and initial-failure tests continue to prove blocking publication and rollback. Package build and type checks cover the published entry.

## Alternatives considered

**Always await the first attempt but add a shorter timeout** — rejected because the default says an unavailable server is non-fatal, so any mandatory network wait on the containing application's activation path contradicts that choice. A future connection timeout remains useful for strict startup and teardown.

**Disable remote MCP rows in each application composition** — rejected as the general fix because every composition would need to remember the workaround, and local or fast servers would lose background discovery. Applications may still disable individual servers as a deployment choice.

**Start a second connection after activation** — rejected because the existing supervised connection already owns generations, reconnection, logging, and disposal. Duplicating that lifecycle would introduce races and orphan risk.

## Consequences

Default MCP tools can appear after the containing application is ready, so the first model request may not include tools from a server whose discovery is still pending. This trades immediate tool availability for bounded application startup; deployments that require the initial generation select strict mode explicitly. Disposal still waits for in-flight connection work to quiesce, and reconnect behavior is unchanged.
