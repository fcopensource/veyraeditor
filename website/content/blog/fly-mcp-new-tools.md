---
title: Fly.io's MCP server can now read logs, inspect deploys and scale your app
description: Fly.io added observability, deployment and scaling tools to its hosted MCP server, so AI agents can debug a failed deploy or add machines. What is new, how to connect and how to stay safe.
date: 2026-12-23
category: Tech News
keywords: Fly.io MCP, Fly MCP server, mcp.fly.io, MCP deployment tools, AI agent deploy, read logs with AI, Model Context Protocol hosting, flyctl MCP, Claude Code Fly.io
---

**Fly.io's hosted MCP server got a batch of new tools on December 18, 2026.** AI agents connected to it can now read your app's logs, check why a deploy failed and change how many machines it runs on.

MCP, the Model Context Protocol, is the standard way for AI tools like Claude Code, Codex or Copilot to call outside services. Fly.io hosts its MCP server at `mcp.fly.io`.

## What is new

The changelog groups the new tools into three areas.

### Observability

- Read recent application logs.
- See health check results.
- List the release history.

### Deployments

- List and inspect deployments.
- Read the logs of a deployment.
- Get failure diagnostics when a deploy goes wrong.

### Scaling

- Change the number of machines for a process group.
- Change machine size.
- Deploy staged secrets.

Fly says its goal is full parity with `flyctl`, its command-line tool, and that more tools are coming.

## Why it matters

Before this update, a November comparison of hosting MCP servers noted that Fly's had no deploy or log tools. That meant an agent could help write your code but couldn't see what happened when it shipped.

Now the loop is closed. You can ask your coding agent: *"The last deploy failed. Find out why and fix it."* The agent can read the failure diagnostics, read the logs, change the code and try again.

## How to connect

Add the server to your MCP client. In Claude Code, for example:

```bash
claude mcp add --transport http fly https://mcp.fly.io
```

The exact address and sign-in steps are on the [Fly MCP page](https://fly.io/mcp/). Your client will open a browser to sign in to Fly.io.

## Stay safe

These tools can change production. A few rules:

1. **Approve scaling and secrets by hand.** Keep your client asking for permission before any tool that changes machines or secrets.
2. **Start read-only.** Use the log and diagnostics tools first, and only allow changes once you trust the setup.
3. **Use a separate organisation or token for experiments**, so a confused agent can't scale your main app.
4. **Keep secrets out of chat.** Staged secrets are better than pasting keys into a prompt. Our guide on [keeping secrets out of AI](/blog/keeping-secrets-out-of-ai) covers the basics.

## Also from Fly.io this month

On December 16, Fly.io introduced a new Team plan and renamed Pay As You Go to Developer. Check the pricing page if you are on the old plan.

## Sources

- [New Fly MCP tools](https://community.fly.io/t/new-fly-mcp-tools/29377) (Fly.io community)
- [The Fly MCP](https://fly.io/mcp/) (Fly.io)
- [Fly.io: New Team plan, and Pay As You Go is now Developer](https://releases.fru.dev/releases/fly-io-2026-12-16-new-team-plan-and-pay-as-you-go-is-now-developer) (release tracker)
- [Hosting platforms with an MCP server that deploys, reads logs and rolls back](https://gregale.dev/articles/hosting-mcp-server-deploy-logs-rollback) (Gregale)
