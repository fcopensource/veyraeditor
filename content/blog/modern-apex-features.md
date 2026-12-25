---
title: "Modern Apex: 7 features that make your code shorter and safer"
description: Safe navigation, the null coalescing operator, switch, user mode queries, queryWithBinds, the Assert class and Comparator. Apex has changed a lot; here's how to write it today.
date: 2026-12-25
category: Guides
readingTime: 6
keywords: modern Apex, Apex safe navigation operator, Apex null coalescing operator, WITH USER_MODE, Database.queryWithBinds, Apex switch statement, Apex Assert class, Apex Comparator
---

A lot of Apex still looks like it was written in 2015: long null checks, `if`/`else` ladders and hand-rolled security checks. The language has picked up features that make that code shorter and safer. Here are seven worth using every day.

## 1. Safe navigation: `?.`

Stop writing chains of null checks:

```apex
// Before
String city = null;
if (contact != null && contact.Account != null) {
    city = contact.Account.BillingCity;
}

// Now
String city = contact?.Account?.BillingCity;
```

If anything on the left is null, the whole expression is null instead of throwing a `NullPointerException`.

## 2. Null coalescing: `??`

Give a default when something is null:

```apex
Decimal amount = opp.Amount ?? 0;
String label = account?.Name ?? 'Unknown account';
```

Together with `?.`, it replaces most defensive `if` blocks.

## 3. `switch on`

Cleaner than a ladder of `if`/`else if`, and it works on strings, numbers, enums and even SObject types:

```apex
switch on opp.StageName {
    when 'Prospecting', 'Qualification' {
        priority = 'Low';
    }
    when 'Negotiation' {
        priority = 'High';
    }
    when else {
        priority = 'Normal';
    }
}
```

## 4. User mode queries

Instead of checking object and field permissions by hand, run the query as the current user:

```apex
List<Account> accounts = [
    SELECT Name, AnnualRevenue FROM Account WITH USER_MODE
];
```

Salesforce enforces sharing, object permissions and field-level security, and throws an error if the user can't see a field. DML works the same way:

```apex
Database.insert(records, AccessLevel.USER_MODE);
```

Use it for anything a user triggers from a component or page.

## 5. `Database.queryWithBinds`

Dynamic SOQL without gluing user input into strings:

```apex
Map<String, Object> binds = new Map<String, Object>{
    'industry' => selectedIndustry,
    'minRevenue' => 1000000
};

List<Account> rows = Database.queryWithBinds(
    'SELECT Name FROM Account WHERE Industry = :industry AND AnnualRevenue > :minRevenue',
    binds,
    AccessLevel.USER_MODE
);
```

The values are passed as binds, not text, so there's no SOQL injection. More in [SOQL vs SOSL](/blog/soql-vs-sosl).

## 6. The `Assert` class

Clearer than `System.assertEquals`, with names that say what they check:

```apex
Assert.areEqual(3, tasks.size(), 'Expected three follow-up tasks');
Assert.isTrue(result.isSuccess());
Assert.isNotNull(acct.Id);
Assert.fail('Should not get here');
```

See [Apex test classes that actually test something](/blog/apex-test-classes-best-practices) for how to use it well.

## 7. `Comparator` for sorting

Sort lists of objects without writing a wrapper class that implements `Comparable`:

```apex
public class ByAmount implements Comparator<Opportunity> {
    public Integer compare(Opportunity a, Opportunity b) {
        Decimal x = a.Amount ?? 0, y = b.Amount ?? 0;
        return x == y ? 0 : (x > y ? -1 : 1);
    }
}

opps.sort(new ByAmount());
```

You can keep several comparators and pick the order you need at run time.

## Check your API version

Newer features need a recent API version on the class. If the compiler doesn't recognise `??` or `Comparator`, open the class's metadata and raise its API version, then test it, since a few behaviours change between versions.

You can update a class's code right from your org with [Salesforce Studio](/salesforce-studio).
