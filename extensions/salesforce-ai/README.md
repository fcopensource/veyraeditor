# Veyra AI for Salesforce

**Free AI for Salesforce developers that knows your whole project.** Explain, fix and write Apex, triggers, Lightning Web Components, Aura, Visualforce and SOQL, right in VS Code. No API key, no account.

![Veyra AI explaining a whole Salesforce project in VS Code](https://raw.githubusercontent.com/fcopensource/veyraeditor/main/extensions/salesforce-ai/media/readme/overview.png)

## Why Veyra AI

Most AI assistants see one file. Veyra AI reads your **whole Salesforce project**: every Apex class with its methods, every trigger with its object and events, every LWC with its `@api` properties and the Apex it calls. For each question it also reads the code that's actually related: the component you have open, what it uses and what uses it.

So you can ask things only a project-aware assistant can answer:

- *"Which components call `AccountService`?"*
- *"Give me an overview of this project's code"*
- *"Find governor-limit risks in my triggers"*
- *"Why does this LWC show an empty list?"*

## Features

- **Veyra AI panel**: click the ✦ icon in the Activity Bar, the status bar item, or press **Ctrl+Alt+V** (**⌘⌥V** on a Mac).
- **One click**: **Explain**, **Fix errors**, **Write test class** and **Improve** the open file.
- **Fix with Veyra AI** in the lightbulb on any error or warning in Apex and LWC files. The errors are sent with your code, so the fix targets them.
- **Right-click** code → **Veyra AI** → Explain, Fix, Write Apex Test Class, Improve.
- **Apply to file** opens VS Code's diff first: you see every change before it touches your file, and Undo takes it back.
- **Create file**: turn an AI-written Apex class, test class or trigger into a real file, with its `-meta.xml` at your project's API version, next to your other classes.
- **Insert** at the cursor or replace the selection; **Copy** any code block.
- **Whole project** switch: turn it off to send only the open file.

![Fixing a trigger handler that isn't bulk-safe](https://raw.githubusercontent.com/fcopensource/veyraeditor/main/extensions/salesforce-ai/media/readme/fix.png)

## Works with your setup

- Any SFDX project (`sfdx-project.json`, `force-app/main/default/...`) and older Metadata API layouts (`src/classes/...`).
- Works alongside the Salesforce Extension Pack: Veyra AI changes your local files, and you deploy them the way you already do (for example *SFDX: Deploy This Source to Org*).
- Unsaved changes in open editors are included.

## Privacy

Nothing is sent until you ask a question. When you do, your question, the open file (with its selection and errors) and, with **Whole project** on, a one-line list of your components plus the related files are sent to Veyra's server at veyraeditor.com, which uses Anthropic's Claude to answer. Questions, code and answers are not stored. No telemetry. [Privacy policy](https://veyraeditor.com/salesforce-studio/privacy)

Veyra AI is free with fair-use limits per person per hour.

## Also from Veyra

**[Salesforce Studio](https://veyraeditor.com/salesforce-studio)**: the same Veyra AI in your browser. Edit your org's LWC, Apex, Aura and Visualforce from any Salesforce tab and save with Ctrl+S. For Chrome, Edge and Firefox.

---

Made by [Veyra](https://veyraeditor.com) / Flight Coders. Salesforce, Apex and Lightning are trademarks of Salesforce, Inc. This extension is not affiliated with or endorsed by Salesforce.
