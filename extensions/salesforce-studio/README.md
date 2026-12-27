# Salesforce Studio

**Open any Salesforce org in VS Code in one click, with the session you already have.** No `sf org login`, no connected app, no project to set up. Browse and edit Lightning Web Components, Aura, Apex, triggers and Visualforce, and press **Ctrl+S** to save straight to the org. With **Veyra AI** built in: free AI that knows your whole org.

![Veyra AI explaining a whole Salesforce org in VS Code](https://raw.githubusercontent.com/fcopensource/veyraeditor/main/extensions/salesforce-studio/media/readme/overview.png)

## Open an org in one click

1. Install **[Salesforce Studio](https://veyraeditor.com/salesforce-studio)** in your browser (Chrome, Edge, Firefox) and open it from any Salesforce tab.
2. Click **Open in VS Code**. VS Code asks once, then opens the same org with the same session.

You can also connect an org the **Salesforce CLI** is signed in to (*Salesforce Studio: Connect a Salesforce CLI Org*), or paste a session ID. Sessions are kept in VS Code's encrypted secret storage.

## Edit and save, like the Developer Console, but in VS Code

- **Org explorer**: Lightning Web Components, Aura, Apex classes and triggers, Visualforce pages and components, with counts, loaded in seconds with parallel Tooling API queries.
- **Ctrl+S saves to the org.** LWC, Aura and Visualforce save in place in about a second. Apex is deployed; in production Salesforce runs your tests, as it always does.
- **Errors on the right line**: compile errors and failing tests show as red squiggles and in the Problems panel.
- **Status bar** shows the connected org; production is highlighted so you never edit it by accident. Switch orgs in one click.

## Veyra AI that knows your whole org

Most AI assistants see one file. Veyra AI reads your **whole org** (or the Salesforce project you have open): every Apex class with its methods, every trigger with its object and events, every LWC with its `@api` properties and the Apex it calls. For each question it also reads the code that's actually related: the component you have open, what it uses and what uses it.

So you can ask things only a project-aware assistant can answer:

- *"Which components call `AccountService`?"*
- *"Give me an overview of this project's code"*
- *"Find governor-limit risks in my triggers"*
- *"Why does this LWC show an empty list?"*

## AI features

- **Veyra AI panel** in the Salesforce Studio sidebar, or press **Ctrl+Alt+V** (**⌘⌥V** on a Mac).
- **One click**: **Explain**, **Fix errors**, **Write test class** and **Improve** the open file.
- **Fix with Veyra AI** in the lightbulb on any error or warning in Apex and LWC files. The errors are sent with your code, so the fix targets them.
- **Right-click** code → **Veyra AI** → Explain, Fix, Write Apex Test Class, Improve.
- **Apply to file** opens VS Code's diff first: you see every change before it touches your file, and Undo takes it back.
- **Create file**: turn an AI-written Apex class, test class or trigger into a real one: created in the connected org, or as a file with its `-meta.xml` in your local project.
- **Insert** at the cursor or replace the selection; **Copy** any code block.
- **Whole project** switch: turn it off to send only the open file.

![Fixing a trigger handler that isn't bulk-safe](https://raw.githubusercontent.com/fcopensource/veyraeditor/main/extensions/salesforce-studio/media/readme/fix.png)

## Works with your setup

- Any SFDX project (`sfdx-project.json`, `force-app/main/default/...`) and older Metadata API layouts (`src/classes/...`).
- Works alongside the Salesforce Extension Pack: Veyra AI changes your local files, and you deploy them the way you already do (for example *SFDX: Deploy This Source to Org*).
- Unsaved changes in open editors are included.

## Privacy

Your Salesforce session is only ever sent to your own org's Salesforce address. Nothing is sent to Veyra until you ask a question. When you do, your question, the open file (with its selection and errors) and, with **Whole project** on, a one-line list of your components plus the related files are sent to Veyra's server at veyraeditor.com, which uses Anthropic's Claude to answer. Questions, code and answers are not stored. No telemetry. [Privacy policy](https://veyraeditor.com/salesforce-studio/privacy)

Veyra AI is free with fair-use limits per person per hour.

## Also from Veyra

**[Salesforce Studio for your browser](https://veyraeditor.com/salesforce-studio)**: the same editor and Veyra AI in Chrome, Edge and Firefox, one click from any Salesforce tab.

---

Made by [Veyra](https://veyraeditor.com) / Flight Coders. Salesforce, Apex and Lightning are trademarks of Salesforce, Inc. This extension is not affiliated with or endorsed by Salesforce.
