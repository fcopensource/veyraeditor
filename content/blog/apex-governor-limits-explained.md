---
title: "Apex governor limits explained, with the fixes for each one"
description: The Apex governor limits you'll actually hit (SOQL queries, DML, CPU time, heap) with the numbers for synchronous and asynchronous code, and the patterns that keep you under them.
date: 2026-12-25
category: Guides
readingTime: 8
keywords: Apex governor limits, too many SOQL queries 101, Apex CPU time limit exceeded, Salesforce limits, bulkify Apex, Apex heap size, DML limit 150, Limits class Apex
---

Salesforce runs everyone's code on shared servers, so each transaction gets a budget. Go over it and Salesforce stops your code with an error the user sees, and nothing in the transaction is saved. These are the limits you'll actually meet, and how to stay under them.

## The limits that matter

| Limit | Synchronous | Asynchronous |
|---|---|---|
| SOQL queries | 100 | 200 |
| Records returned by SOQL | 50,000 | 50,000 |
| DML statements | 150 | 150 |
| Records changed by DML | 10,000 | 10,000 |
| CPU time | 10 seconds | 60 seconds |
| Heap size | 6 MB | 12 MB |
| Callouts | 100 | 100 |
| SOSL searches | 20 | 20 |

Asynchronous means future methods, Queueable, Batch Apex and scheduled Apex. Moving heavy work there is often the easiest fix.

## "Too many SOQL queries: 101"

The most common limit error. It nearly always means a query inside a loop:

```apex
// Bad: one query per contact
for (Contact c : contacts) {
    Account a = [SELECT Name FROM Account WHERE Id = :c.AccountId];
}
```

Query once, outside the loop, and look things up in a map:

```apex
Set<Id> accountIds = new Set<Id>();
for (Contact c : contacts) accountIds.add(c.AccountId);

Map<Id, Account> accounts = new Map<Id, Account>(
    [SELECT Name FROM Account WHERE Id IN :accountIds]
);

for (Contact c : contacts) {
    Account a = accounts.get(c.AccountId);
}
```

Remember that a trigger can receive 200 records at once, and that other triggers, flows and processes in the same save share the same 100 queries.

## "Too many DML statements: 151"

Same cause, same fix: don't `insert` or `update` inside a loop. Collect the records in a list and save them once.

```apex
List<Task> tasks = new List<Task>();
for (Opportunity o : opps) {
    tasks.add(new Task(WhatId = o.Id, Subject = 'Follow up'));
}
insert tasks;
```

## "Apex CPU time limit exceeded"

CPU time counts your code, not time spent waiting on the database. Common causes:

- **Loops inside loops** over large lists. Replace the inner loop with a map lookup.
- **Doing the same work twice**, often because a trigger runs again after a workflow or flow updates the record. Use a static flag or a handler that tracks what it has processed.
- **Too much automation on one object.** Flows and triggers all share the budget.

If the work is genuinely heavy, move it to Queueable or Batch Apex.

## "Apex heap size too large"

You're holding too much in memory: large query results, big strings or JSON. Query only the fields you need, process records in a SOQL `for` loop (it fetches them in chunks of 200), and clear large variables when you're done with them.

```apex
for (List<Account> batch : [SELECT Id, Name FROM Account WHERE Industry = 'Tech']) {
    // 200 records at a time
}
```

## See how close you are

The `Limits` class tells you what you've used so far:

```apex
System.debug(Limits.getQueries() + ' of ' + Limits.getLimitQueries() + ' queries');
System.debug(Limits.getCpuTime() + ' ms of ' + Limits.getLimitCpuTime() + ' ms CPU');
```

The debug log also prints a summary of every limit at the end of each transaction.

## Test with 200 records

Most limit bugs only appear with bulk data. Every trigger test should insert at least 200 records in one statement. Wrap the code you're testing in `Test.startTest()` and `Test.stopTest()`: it gets a fresh set of limits, so the numbers reflect your code, not your test data setup. More in [Apex triggers: before vs after](/blog/apex-triggers-before-vs-after).

You can open and fix the offending class straight from your org with [Salesforce Studio](/salesforce-studio).
