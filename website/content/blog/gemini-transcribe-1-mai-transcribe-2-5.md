---
title: Google and Microsoft ship new speech-to-text models, Gemini Transcribe 1 and MAI-Transcribe-2.5
description: Google and Microsoft both shipped new transcription models this month. We compare accuracy claims, limits, pricing and how to get access.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Gemini Transcribe 1, gemini-transcribe-1, Gemini Transcribe Live 1, MAI-Transcribe-2.5, Microsoft Foundry speech to text, speech-to-text API pricing, best transcription model 2026, speaker diarization API
---

Two of the largest AI labs released new speech-to-text models a week apart. Microsoft put MAI-Transcribe-2.5 into public preview on December 3, and Google launched Gemini Transcribe 1 and Gemini Transcribe Live 1 on December 10. Both claim top accuracy on public benchmarks, both cut prices, and both target the same developers: people building meeting tools, contact center software, captioning and voice agents.

## Gemini Transcribe 1 and Transcribe Live 1

Google split its new transcription line into two models. They are the first Gemini audio models under Google's new naming scheme.

**Gemini Transcribe 1** (`gemini-transcribe-1`) is for recorded audio. It is a drop-in upgrade from `gemini-3.5-transcribe` on both the Interactions API and `generateContent`. According to Google's announcement and changelog, it:

- handles a single recording of up to 8 hours
- returns word-level timestamps
- separates up to 8 speakers on recordings under 15 minutes
- supports 93 languages and detects the spoken language automatically
- accepts up to 1,000 custom vocabulary terms per request
- processes recorded audio about 30% faster than Gemini 3.5 Transcribe

Google reports a 2.2% non-streaming word error rate (WER) on Artificial Analysis, down from 2.6% for its previous model.

**Gemini Transcribe Live 1** (`gemini-transcribe-live-1`) is the streaming model, a drop-in upgrade from `gemini-3.5-transcribe-live` on the Live API. Google built it for cascaded voice agents, where speech-to-text feeds a separate language model, and for live phone calls at 8 kHz. It supports 88 languages, has lower turn-taking latency, and handles short, noisy replies and strings of letters and numbers better. Google reports a 2.6% streaming WER on Artificial Analysis and says it ranks first for streaming on Voice Arena for both WER and entity accuracy. Pipecat, Agora, LiveKit and Stream are integrating it.

**Pricing.** Google's changelog lists Transcribe 1 at $1.25 per million audio input tokens and $7.50 per million text output tokens, which it puts at about $0.0032 per minute and 37% below Gemini 3.5 Transcribe. That works out to roughly 19 cents per hour of audio. There is also a free tier, where Google may use your content to improve its products. The changelog does not give a price for Transcribe Live 1.

Both models are available today in the Gemini API and Google AI Studio, and Google says they are generally available for enterprises through Gemini for business.

## MAI-Transcribe-2.5

Microsoft's model runs in Azure Speech in Microsoft Foundry. It is also available on OpenRouter and Vercel. Microsoft calls it "our most accurate and fastest transcription model to date."

Microsoft's claims:

- **Accuracy.** A 4.5% average WER on FLEURS across 64 languages, which Microsoft says ranks first, ahead of ElevenLabs Scribe v3, Gemini-3.5-Transcribe, GPT-Transcribe and Whisper v3 Large. It also reports first place on the DavidAI multilingual leaderboard, which uses unscripted conversations between native speakers.
- **Speed.** Twice as fast as MAI-Transcribe-2, with an hour of audio transcribed in under 6 seconds. Citing Artificial Analysis, Microsoft says it is nearly 9 times faster than GPT-Transcribe.
- **Diarization.** A 66% reduction in word diarization error rate compared with MAI-Transcribe-2 in complex meetings. On the DavidAI diarization leaderboard it ranks third.
- **Languages and vocabulary.** 65 supported languages and up to 10,000 bias keywords for product names, drug names, ticker symbols and similar terms.

**Pricing** is $0.10 per hour of audio. The model is in public preview, so expect changes before general availability, and check region and quota limits in Foundry before you build on it.

## Comparing the two

The headline numbers are not directly comparable. Google's 2.2% WER comes from Artificial Analysis, while Microsoft's 4.5% is an average across 64 languages on FLEURS, a different test set with different audio. Each company also picked the benchmarks where it ranks well.

What you can compare directly:

| | Gemini Transcribe 1 | MAI-Transcribe-2.5 |
|---|---|---|
| Status | Generally available | Public preview |
| Approximate price | About $0.19 per hour | $0.10 per hour |
| Languages | 93 | 65 |
| Custom vocabulary | Up to 1,000 terms | Up to 10,000 keywords |
| Speaker separation | Up to 8 speakers, recordings under 15 minutes | Supported; limits not stated in the announcement |
| Streaming companion | Gemini Transcribe Live 1 | Not described in the announcement |

Microsoft is cheaper per hour and allows a much larger keyword list. Google covers more languages, has a long-recording limit of 8 hours, offers a separate streaming model, and is already out of preview.

## What it means for developers

**Speech-to-text has become a price race.** Both labs cut prices and raised accuracy in the same week. At 10 to 20 cents per hour, transcribing an entire meeting archive or call history is now a minor line item. The cost of storage, search and the LLM calls you run on the transcript is likely to be larger.

**Test on your own audio.** WER on clean benchmark sets tells you little about a noisy call center line, a strong regional accent or a recording full of jargon. Collect an hour or two of representative audio, write reference transcripts, and measure both models. Pay particular attention to names, numbers and domain terms, because those are what users notice. Custom vocabulary and keyword biasing exist to fix exactly that.

**Diarization limits matter for meetings.** Google's speaker separation applies to recordings under 15 minutes, so long meetings need chunking or a separate diarization step. Microsoft emphasizes meeting diarization, but check the Foundry model card for its exact limits before you rely on it.

**Cascaded voice agents are still alive.** Speech-to-speech models get the attention, but Google built Transcribe Live 1 specifically for pipelines where transcription feeds a text LLM. That design lets you pick any language model, keep a text log of every turn, and apply the same guardrails you use for chat. If you are building one, the turn-taking latency and telephony accuracy of the transcription layer decide how responsive the agent feels.

**Migration is mostly a model string.** For existing Gemini users, both new models are drop-in upgrades, so switching is a matter of changing `gemini-3.5-transcribe` to `gemini-transcribe-1` and re-running your tests. Other Gemini API changes this month are in our [December Gemini API roundup](/blog/gemini-api-december-2026-changes).

## Sources

- [Accurate, robust transcription for real-world audio](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/) (Google)
- [Gemini API changelog](https://aistudio.google.com/docs/changelog) (Google)
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) (Google)
- [MAI-Transcribe-2.5: #1 on multilingual accuracy and speed, at $0.10 per hour of audio](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/mai-transcribe-2-5-1-on-multilingual-accuracy-and-speed-at-0-10-per-hour-of-audi/4578746) (Microsoft Foundry Blog)
