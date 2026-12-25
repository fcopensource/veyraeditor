---
title: "Salesforce Spring '27 for developers: release dates and the changes that matter"
description: The Salesforce Spring '27 release notes are out. Sandbox and production dates, RunRelevantTests, @AfterClass, Vue in Multi-Framework, connected apps in packages, and the Agentforce Cloud names going away.
date: 2026-12-25
category: Tech News
keywords: Salesforce Spring 27, Spring 27 release notes, Spring 27 release dates, RunRelevantTests, Apex AfterClass, Salesforce Multi-Framework Vue, external client apps, Agentforce Sales Cloud rename
---

**The Salesforce Spring '27 release notes are out,** published in mid-December 2026. Here are the dates to plan around and the changes developers should know about, from the [official release notes](https://help.salesforce.com/s/articleView?id=release-notes.salesforce_release_notes.htm&release=204&type=5) and coverage such as [Salesforce Ben](https://www.salesforceben.com/top-10-salesforce-spring-27-features-for-developers/).

## Release dates

| What | When |
|---|---|
| Sandbox preview | Around January 8–9, 2027 |
| Production upgrades | January 16, February 6 and February 20, 2027 |

Your org's date depends on its instance. Check [Salesforce Trust](https://status.salesforce.com/) for yours, and test in a preview sandbox before your production weekend.

## For Apex developers

**RunRelevantTests is generally available.** Instead of running every local test on deploy, Salesforce picks the tests related to what you're deploying and its dependencies. Deploys get faster, but test coverage still has to meet the usual rules. It's a good moment to make sure your tests really check behaviour: see [Apex test classes that actually test something](/blog/apex-test-classes-best-practices).

**Compile Only Invalid Apex** now marks classes and triggers as valid when they compile cleanly, which helps after big metadata changes.

**`@AfterClass` (developer preview)** lets integration tests run clean-up once after all the tests in a class.

**Platform events** can be processed in larger batches across several parallel queues, for orgs that publish a lot of events.

## For front-end developers

**Vue joins React and Angular** in Salesforce Multi-Framework, so teams that already use Vue can build with it on the platform.

## Packaging and integrations

- **New packages can no longer include connected apps.** To ship an integration, use an **external client app** instead.
- The **external object limit** rises from 200 to 500.
- In some editions, **managed packages can no longer run anonymous Apex**. If your package does, test it now.

## Names change back

**Agentforce Sales, Agentforce Service and Agentforce Revenue Management are Sales Cloud, Service Cloud and Revenue Cloud again.** Salesforce says it's a branding change only: features and licences don't change, but you may see the old names return in Setup and documentation.

## Also retiring

**Salesforce for Outlook retires on January 30, 2027.** If anyone in your org still uses it, move them to the Outlook integration before then.

## Your checklist

1. Find your org's upgrade date and book time to test in the preview sandbox.
2. Run all tests in the preview sandbox and fix any failures.
3. If you build packages, check for connected apps and anonymous Apex.
4. Read the **Release Updates** page in Setup for changes that will be enforced.

Need to make a quick fix to a component or class while you test? [Salesforce Studio](/salesforce-studio) opens your org's LWC and Apex in your browser.
