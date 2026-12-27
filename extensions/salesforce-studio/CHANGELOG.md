# Changelog

## 1.0.0

First release.

**Open any org with the session you already have**
- "Open in VS Code" in Salesforce Studio in the browser opens the same org here, with the same session: no login, no connected app. VS Code asks before connecting.
- Or connect an org the Salesforce CLI is signed in to, or paste a session ID. Sessions are kept in VS Code's secret storage.

**Edit and save**
- Org explorer for Lightning Web Components, Aura, Apex classes and triggers, Visualforce pages and components, with counts.
- Ctrl+S saves to the org: LWC, Aura and Visualforce in place; Apex deployed (tests run in production).
- Compile errors and test failures as red squiggles on the right line.
- The connected org in the status bar, with production highlighted.

**Veyra AI**
- An AI panel that knows your whole org (or local Salesforce project): a map of every component plus the related code for each question.
- One-click Explain, Fix errors, Write test class and Improve; Fix with Veyra AI in the lightbulb.
- Apply to file through VS Code's diff; Create file makes an Apex class or trigger in the org or in your project.
