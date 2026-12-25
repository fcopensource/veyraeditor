---
title: "LWC: @wire or imperative Apex? How to choose"
description: Lightning web components can call Apex two ways. When to use @wire, when to call Apex imperatively, how refreshApex works, and the cacheable rules that trip people up.
date: 2026-12-25
category: Guides
readingTime: 7
keywords: LWC wire vs imperative, LWC call Apex, AuraEnabled cacheable true, refreshApex, LWC wire reactive parameters, imperative Apex LWC, Lightning web component Apex
---

A Lightning web component can get data from Apex in two ways: **wire** it, and the framework fetches it for you, or **call it imperatively** when your code decides to. Both are right in different places.

## The Apex side

Both start with an `@AuraEnabled` method:

```apex
public with sharing class ContactController {
    @AuraEnabled(cacheable=true)
    public static List<Contact> getContacts(Id accountId) {
        return [SELECT Id, Name, Email FROM Contact WHERE AccountId = :accountId WITH USER_MODE];
    }

    @AuraEnabled
    public static void markPrimary(Id contactId) {
        update new Contact(Id = contactId, Description = 'Primary contact');
    }
}
```

`cacheable=true` lets the browser cache the result. **A cacheable method must only read data:** it can't insert, update or delete anything.

## @wire: data the component always needs

```js
import { LightningElement, api, wire } from 'lwc';
import getContacts from '@salesforce/apex/ContactController.getContacts';

export default class ContactList extends LightningElement {
    @api recordId;

    @wire(getContacts, { accountId: '$recordId' })
    contacts;
}
```

```html
<template>
    <template lwc:if={contacts.data}>
        <template for:each={contacts.data} for:item="c">
            <p key={c.Id}>{c.Name}</p>
        </template>
    </template>
    <template lwc:if={contacts.error}>Couldn't load contacts.</template>
</template>
```

The `$` in `'$recordId'` makes the parameter **reactive**: when `recordId` changes, the component fetches again by itself.

Use `@wire` when:

- The data should load as soon as the component appears
- It depends on properties that can change
- It only reads data, and caching is welcome

Two rules to remember: the wired method **must** be `cacheable=true`, and the data you get back is **read-only**. Copy it before changing it: `this.rows = contacts.data.map(c => ({ ...c }))`.

## Imperative: when your code decides

```js
import { LightningElement } from 'lwc';
import markPrimary from '@salesforce/apex/ContactController.markPrimary';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PrimaryButton extends LightningElement {
    contactId;

    async handleClick() {
        try {
            await markPrimary({ contactId: this.contactId });
            this.dispatchEvent(new ShowToastEvent({ title: 'Saved', variant: 'success' }));
        } catch (error) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error', message: error.body?.message, variant: 'error'
            }));
        }
    }
}
```

Use imperative calls when:

- The method **changes data** (it can't be cacheable, so it can't be wired)
- It should run on a **click or other event**, not on load
- You need control over **when** it runs or in what order

You can also call a cacheable method imperatively, for example a search that runs when the user presses Enter.

## Refreshing wired data after a change

The wire cache doesn't know your imperative call changed something. Keep the whole wired result and pass it to `refreshApex`:

```js
import { refreshApex } from '@salesforce/apex';

wiredResult;

@wire(getContacts, { accountId: '$recordId' })
wired(result) {
    this.wiredResult = result;
    this.contacts = result.data;
}

async handleSave() {
    await markPrimary({ contactId: this.selectedId });
    await refreshApex(this.wiredResult);
}
```

Pass the object the wire gave you, not just its `data`, or the refresh does nothing.

## Quick decision

| Situation | Use |
|---|---|
| Show data when the component loads | `@wire` |
| Data depends on a property that changes | `@wire` with `'$property'` |
| Save, update or delete | Imperative |
| Run on a button click | Imperative |
| Reload wired data after saving | `refreshApex` |

And if you only need a single record's fields, you may not need Apex at all: `getRecord` from `lightning/uiRecordApi` is wired, cached and shares updates with the rest of the page.

New to components? Start with [Create your first LWC](/blog/create-your-first-lwc), and edit them right in your org with [Salesforce Studio](/salesforce-studio).
