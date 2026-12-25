---
title: "SOQL vs SOSL: which one to use, with examples"
description: SOQL queries records from one object and its relationships; SOSL searches text across many objects at once. When to use each, with Apex examples, limits and the mistakes to avoid.
date: 2026-12-25
category: Guides
readingTime: 6
keywords: SOQL vs SOSL, SOSL example, SOQL example, Salesforce search Apex, FIND IN ALL FIELDS RETURNING, SOQL relationship query, Salesforce query language
---

Salesforce has two query languages. **SOQL** reads records when you know where they are. **SOSL** searches for text when you don't. Picking the right one makes your code simpler and faster.

## SOQL: when you know the object

SOQL looks like SQL. You pick one object, the fields you want and the conditions:

```apex
List<Contact> contacts = [
    SELECT Id, FirstName, LastName, Email, Account.Name
    FROM Contact
    WHERE Account.Industry = 'Technology'
    AND CreatedDate = LAST_N_DAYS:30
    ORDER BY LastName
    LIMIT 100
];
```

It can follow relationships: up to a parent (`Account.Name`) and down to children with a subquery:

```apex
List<Account> accounts = [
    SELECT Name, (SELECT LastName FROM Contacts)
    FROM Account
    WHERE Id IN :accountIds
];
```

Use SOQL when:

- You know which object the data is in
- You filter by exact values, dates, numbers or IDs
- You need related records, counts or totals (`COUNT()`, `SUM()`, `GROUP BY`)
- You need results right after the data changed

## SOSL: when you're searching

SOSL searches the text of many objects at once, using Salesforce's search index:

```apex
List<List<SObject>> results = [
    FIND 'Acme*' IN ALL FIELDS
    RETURNING
        Account(Id, Name),
        Contact(Id, FirstName, LastName, Email),
        Opportunity(Id, Name, StageName)
    LIMIT 20
];

List<Account> accounts = (List<Account>) results[0];
List<Contact> contacts = (List<Contact>) results[1];
```

You get one list per object, in the order you listed them in `RETURNING`.

Use SOSL when:

- The user types a word and you don't know which object or field it's in
- You're building a search box or a "find duplicates" check
- You're searching **long text fields**, where SOQL's `LIKE` is slow or can't be used

`IN` can narrow the fields: `IN NAME FIELDS`, `IN EMAIL FIELDS`, `IN PHONE FIELDS` or `IN ALL FIELDS`.

## Side by side

| | SOQL | SOSL |
|---|---|---|
| Searches | One object (plus relationships) | Many objects at once |
| Best for | Exact filters, related records, totals | Free text a user typed |
| Results appear | Immediately after a change | After the search index updates, usually seconds |
| Queries per transaction | 100 (200 async) | 20 |
| Rows returned | 50,000 | 2,000 |
| Wildcards | `LIKE 'Ac%'` | `Acme*`, `Ac?e` |

## Mistakes to avoid

**Using SOSL right after inserting.** Newly saved records may not be in the search index yet. In tests, use `Test.setFixedSearchResults()` to tell SOSL which records to return.

**Searching for one or two letters.** SOSL needs at least two characters, and very short terms return noisy results.

**Building queries from user input as strings.** If you must use dynamic SOQL or SOSL, use bind variables or `String.escapeSingleQuotes()`, and run it in user mode:

```apex
List<Account> rows = Database.queryWithBinds(
    'SELECT Id, Name FROM Account WHERE Name LIKE :term',
    new Map<String, Object>{ 'term' => searchTerm + '%' },
    AccessLevel.USER_MODE
);
```

**`LIKE '%word%'` on big objects.** A leading wildcard can't use an index, so on large tables it's slow. That's a sign you want SOSL.

## The short version

Know the object and the filter? **SOQL.** A user typed something and it could be anywhere? **SOSL.** Mind the limits in loops: see [Apex governor limits explained](/blog/apex-governor-limits-explained).
