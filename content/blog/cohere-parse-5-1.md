---
title: Cohere Parse 5.1 turns PDFs and scans into Markdown in 80 languages, for less
description: Cohere's Parse 5.1 document parser covers 80 languages, runs nearly four times faster and costs $1 per 1,000 pages. What it does, the benchmark claims and how to use it in a RAG pipeline.
date: 2026-12-23
category: Tech News
keywords: Cohere Parse 5.1, document parsing model, PDF to Markdown, OCR for RAG, parse-v5.1, Cohere API, document AI, table extraction, multilingual OCR
---

**Cohere Parse 5.1 is an upgraded model that reads document pages and turns them into clean Markdown.** It was released on December 16, 2026. It now covers 80 languages instead of 9, runs nearly four times faster and costs a third less than Parse 5.0.

## What a parsing model does

Before an AI system can answer questions about your contracts, invoices or reports, it needs their text in a form it can read. PDFs and scans are hard: text is in columns, tables span pages and photos of paper are crooked.

A parsing model looks at each page image and writes out its content in reading order, as Markdown: headings, lists, tables, form fields, image captions and page breaks. That Markdown is what you feed into search, retrieval-augmented generation (RAG) or an agent.

## What changed in 5.1

| | Parse 5.0 | Parse 5.1 |
|---|---|---|
| Languages | 9 | 80 |
| Speed (one H100 GPU) | about 2.2 pages/s | 8.7 pages/s |
| Price (Cohere API) | $1.50 per 1,000 pages | $1.00 per 1,000 pages |
| Average over 12 benchmarks | about 69.5 | 78.5 |

Cohere calls 5.1 a drop-in replacement for 5.0, so existing code only needs a new model name.

## The accuracy claims

Cohere reports:

- An average of **78.5 across 12 benchmarks**, about nine points better than Parse 5.0.
- **88.1 on ParseBench 2**, across the four areas Cohere tested.
- Results on MDPBench that **match Claude Opus 5.5** and beat every cloud provider's document service.

These are Cohere's own tests. They are promising, but run your own documents through it before switching, especially if you have unusual layouts.

## How to use it

On the Cohere API, set the model to `parse-v5.1`. It is also available through Cohere's Model Vault, Microsoft Foundry and Amazon SageMaker, and as a private deployment for companies that can't send documents outside their own network.

A typical RAG pipeline looks like this:

1. **Parse** each document to Markdown with Parse 5.1.
2. **Split** the Markdown into chunks at headings, so tables stay whole.
3. **Embed** the chunks and store them in a vector database.
4. **Retrieve** the best chunks for each question and pass them to your chat model.

Good parsing makes every later step better. A table that is read as a jumble of numbers can't be found or answered correctly, however good your chat model is.

## Is the price good?

At $1 per 1,000 pages, a 300-page annual report costs about 30 cents to parse. For most teams the bigger cost is the chat model that answers questions afterwards. See our guide on [measuring AI cost per task](/blog/ai-model-cost-per-task-explained).

Some write-ups point out that Cohere hasn't said whether Parse is one vision model end to end or a pipeline of OCR, layout analysis and clean-up steps. For users that matters less than the output quality, but it may explain differences on unusual documents.

## Sources

- [Parse 5.1: Accurate Document Parsing for Enterprise](https://cohere.com/blog/parse-5-1) (Cohere)
- [Announcing Cohere Parse 5.1](https://docs.cohere.com/changelog/parse-v5-1) (Cohere docs)
- [Cohere's Parse 5.1 Slashes Document Parsing Costs and Adds 71 Languages](https://alphasignal.ai/news/cohere-s-parse-5-1-slashes-document-parsing-costs-and-adds-71-languages) (AlphaSignal)
