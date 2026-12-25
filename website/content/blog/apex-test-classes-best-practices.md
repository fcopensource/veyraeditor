---
title: "Apex test classes that actually test something"
description: 75% coverage gets you deployed; it doesn't prove your code works. How to write Apex tests with real assertions, test data, bulk and negative cases, mocks for callouts, and the Assert class.
date: 2026-12-25
category: Guides
readingTime: 8
keywords: Apex test class, Apex unit test best practices, Salesforce code coverage 75, Assert class Apex, TestSetup Apex, Test.startTest stopTest, HttpCalloutMock, Apex test data factory
---

Salesforce won't let you deploy Apex to production unless your tests cover at least 75% of it, and every trigger has some coverage. It's easy to hit that number with tests that run code and check nothing. Those tests pass forever, including after someone breaks the code. Here's how to write tests that catch problems.

## The shape of a good test

```apex
@IsTest
private class OpportunityServiceTest {

    @TestSetup
    static void makeData() {
        Account acct = new Account(Name = 'Test Co');
        insert acct;
        insert new Opportunity(
            Name = 'Big deal', AccountId = acct.Id,
            StageName = 'Prospecting', CloseDate = Date.today().addDays(30), Amount = 50000
        );
    }

    @IsTest
    static void closingWonCreatesFollowUpTask() {
        Opportunity opp = [SELECT Id FROM Opportunity LIMIT 1];

        Test.startTest();
        opp.StageName = 'Closed Won';
        update opp;
        Test.stopTest();

        List<Task> tasks = [SELECT Subject FROM Task WHERE WhatId = :opp.Id];
        Assert.areEqual(1, tasks.size(), 'Closing won should create one follow-up task');
        Assert.areEqual('Send welcome pack', tasks[0].Subject);
    }
}
```

Three parts, every time: **set up** the data, **do** one thing, **check** the result.

## 1. Assert the outcome, not just "no error"

A test without an assertion only proves the code didn't crash. Check what the code is supposed to *do*: the field it set, the record it created, the error it threw.

Use the `Assert` class: its names read clearly and its failures are easy to understand.

```apex
Assert.areEqual(expected, actual, 'message');
Assert.isTrue(condition, 'message');
Assert.isNull(value);
Assert.fail('Should have thrown');
```

Always add the message. When a test fails months later, it tells the next person what was supposed to happen.

## 2. Make your own data

Tests can't see your org's real records unless you use `SeeAllData=true`, and you shouldn't. Real data changes, so tests that depend on it break for no reason.

- Create records in `@TestSetup`: it runs once and each test gets a fresh copy.
- Put record creation in a **test data factory** class, so a new required field means one change, not fifty.

## 3. Test 200 records, not one

Triggers receive up to 200 records at a time, and limit errors only show up in bulk:

```apex
@IsTest
static void handlesBulkInsert() {
    List<Lead> leads = new List<Lead>();
    for (Integer i = 0; i < 200; i++) {
        leads.add(new Lead(LastName = 'Lead ' + i, Company = 'Co ' + i));
    }

    Test.startTest();
    insert leads;
    Test.stopTest();

    Assert.areEqual(200, [SELECT COUNT() FROM Lead WHERE Rating = 'Warm']);
}
```

`Test.startTest()` gives the code a fresh set of governor limits, and `Test.stopTest()` runs any queued async work (future, Queueable, Batch) before your assertions. More on limits in [Apex governor limits explained](/blog/apex-governor-limits-explained).

## 4. Test what should fail

Good code rejects bad input. Prove it:

```apex
@IsTest
static void rejectsNegativeAmount() {
    Opportunity opp = [SELECT Id FROM Opportunity LIMIT 1];
    opp.Amount = -10;
    try {
        update opp;
        Assert.fail('A negative amount should be rejected');
    } catch (DmlException e) {
        Assert.isTrue(e.getMessage().contains('Amount must be positive'));
    }
}
```

## 5. Test as the right user

Code that works for an admin can fail for a sales rep. `System.runAs()` runs part of a test as another user, so you can check sharing and permissions.

## 6. Mock callouts

Tests can't call real web services. Implement `HttpCalloutMock` and register it:

```apex
private class WeatherMock implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest req) {
        HttpResponse res = new HttpResponse();
        res.setStatusCode(200);
        res.setBody('{"temp": 21}');
        return res;
    }
}

// In the test:
Test.setMock(HttpCalloutMock.class, new WeatherMock());
```

Mock an error response too, and check your code handles it.

## Is it testing anything?

A quick check: break the code on purpose (change a `>` to `<`, or delete the line that sets a field) and run the tests. If they still pass, they weren't really checking that code. This is mutation testing done by hand, and it matters even more when an AI wrote the tests: see [How to test code an AI wrote](/blog/how-to-test-ai-written-code).

With **RunRelevantTests** generally available in [Spring '27](/blog/salesforce-spring-27-developer-features), Salesforce picks which tests run on deploy, so each test needs to check real behaviour rather than just add coverage.
