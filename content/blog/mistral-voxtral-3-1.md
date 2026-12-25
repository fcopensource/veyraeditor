---
title: "Mistral Voxtral 3.1: four new transcription and voice models"
description: Mistral released Voxtral 3.1 on December 21, 2026, a family of four speech-to-text and text-to-speech models in public preview. The models, the prices and what's missing.
date: 2026-12-25
category: Tech News
keywords: Voxtral 3.1, Mistral Voxtral, Mistral speech to text, Mistral text to speech, Voxtral Mini Transcribe Realtime, transcription API price, ElevenLabs Scribe alternative
---

**Mistral has released Voxtral 3.1,** a family of four audio models for turning speech into text and text into speech. They arrived on December 21, 2026, in public preview on Mistral's API and AI Studio ([release notes](https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family)).

It's a point release on top of Voxtral 3, which came out on October 20.

## The four models

| Model | What it does |
|---|---|
| Voxtral Small Transcribe 3.1 | The most accurate speech-to-text model |
| Voxtral Mini Transcribe 3.1 | Cheaper, faster transcription |
| Voxtral Mini Transcribe Realtime 3.1 | Live transcription as people speak |
| Voxtral Mini TTS 3.1 | Text to speech |

## How good is it?

Mistral says its top transcription model makes **37% fewer errors than ElevenLabs Scribe v3**. That figure comes from Mistral's own release materials; there's no independent evaluation yet, so test it on your own audio, especially with accents, background noise or technical vocabulary.

## Prices

Prices are the same as the previous generation:

- **Transcription:** roughly $0.0035 to $0.008 per minute of audio, depending on the model
- **Text to speech:** $13 per million characters

At those prices, transcribing an hour-long meeting costs well under a dollar.

## What's missing

Earlier Voxtral releases came with open weights you could run on your own GPUs. **The 3.1 release notes don't announce any.** If you need to run speech models on your own hardware, for privacy or cost, keep an eye on whether weights follow later.

The models are also still a **public preview**, so names, limits and behaviour can change before they're generally available.

## Who it's for

- Apps that add **meeting notes, captions or voice input**
- **Call centres and support tools** that transcribe and summarise calls
- Developers who want **text to speech** without a separate voice vendor

For other recent speech models, see our look at [Gemini Transcribe 1 and MAI Transcribe 2.5](/blog/gemini-transcribe-1-mai-transcribe-2-5).
