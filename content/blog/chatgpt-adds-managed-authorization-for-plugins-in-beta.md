---
title: ChatGPT adds Managed Authorization for plugins in beta
description: OpenAI's beta lets Business and Enterprise admins pre-authorize ChatGPT plugins such as Slack and Notion, so members skip the separate sign-in.
date: 2026-12-23
category: Tech News
readingTime: 4
keywords: ChatGPT plugins, ChatGPT managed authorization, ChatGPT Business plugins, ChatGPT Enterprise admin, ChatGPT Slack integration, ChatGPT Notion plugin, Okta Cross App Access, ChatGPT workspace settings
---

OpenAI has added Managed Authorization for ChatGPT plugins in beta. Workspace owners and admins can set up automatic sign-in for each plugin and install it by default, so members can call work tools from their first chat. The change was posted to the [OpenAI release notes](https://openai.com/products/release-notes/) on December 17, 2026. For developers in larger organizations, it removes a common friction point: every teammate having to authorize each connector before an AI assistant can read from it.

## What changed

Before this beta, each user generally had to connect a plugin themselves. With Managed Authorization, an admin configures sign-in once per plugin. The release notes say that when both automatic sign-in and default installation are enabled, members can ask ChatGPT to summarize a Slack thread or find a project brief in Notion without a separate sign-in step.

Access is not widened by the feature. Members still need an active work account with the connected service and access to the plugin and its app in ChatGPT. According to the release notes, they keep the permissions they already have inside that service. If a developer cannot open a Notion page today, the plugin will not expose it tomorrow.

Automatic sign-in is off by default. Admins have to turn it on for each plugin they want to manage.

## Availability and limits

The release notes say Managed Authorization is available in beta for ChatGPT Business and Enterprise workspaces worldwide. The page does not list prices or plan-specific costs for the feature, so check your current plan terms before rolling it out.

The rules differ by plan:

- **Business:** When an admin turns on automatic sign-in for a plugin, it applies to everyone who has access to that plugin.
- **Enterprise:** Admins can start with specific roles, such as Engineering, or enable it for everyone with plugin access.

Some limits apply in the beta:

- It covers one of 21 supported plugins.
- It excludes custom plugins that the workspace owns.
- Identity options depend on the plugin. The release notes list OpenAI-issued identity without single sign-on, and Okta Cross App Access for eligible Okta SAML SSO setups.
- Microsoft Entra Agent ID support is described as coming soon, so teams on Entra will need to wait for it.

## How to try it

The release notes give the setup path. An admin opens Workspace settings, goes to Plugins, picks one of the supported plugins, and selects Set up under Managed Authorization. The page advises configuring the service and testing the connection before turning on automatic sign-in. That order matters. If the connection is wrong, every member who gets the plugin by default will see the same failure on their first chat.

Test with a non-admin account that belongs to the target group. Confirm that the plugin appears, that a query returns only the content that account can already see in the external service, and that the flow works in a new chat with no prior connection setup.

## What it means for developers

For engineering teams, the main benefit is onboarding. New hires and contractors can use Slack or Notion context in ChatGPT from the start, without a checklist of OAuth steps. Teams that already run a central identity provider, especially Okta with SAML SSO, get the most out of the option because they can manage access through their existing setup.

The trade-off is control versus convenience. Default installation and automatic sign-in mean that a plugin's reach is set by an admin, not by each user. That is good for consistency and offboarding, since access follows the group. It also means a misconfigured group, or a plugin that is granted too broadly, can expose data to many people at once. The statement that members keep their existing permissions helps, but it does not replace a review of who is in each role or group.

Who should care most? Admins of ChatGPT Business and Enterprise workspaces that use the supported plugins. Developers who depend on custom plugins should note the exclusion. Those tools still need the regular per-user path, and the beta does not change that.

Practical next steps:

1. Check which of the 21 supported plugins your team already uses.
2. Decide which groups should receive each plugin by default. Start with a small role such as one engineering team.
3. Configure the service and run the connection test before enabling automatic sign-in.
4. Review the access model with your security team, especially if you use Okta or are waiting on Entra Agent ID support.
5. Track the beta. Feature details such as pricing or plan changes may appear in later release notes.

## Sources

- [Release Notes](https://openai.com/products/release-notes/) (OpenAI)
