---
title: Gemini 4 Live brings faster voice agents, thinking levels and proactive video
description: Google's gemini-4-live cuts time to first audio to 0.39 seconds, adds adjustable thinking and proactive video, and ships with Gemini 4 Live Translate for 70+ languages.
date: 2026-12-13
category: Tech News
readingTime: 5
keywords: Gemini 4 Live, gemini-4-live, Gemini 4 Live Translate, gemini-4-live-translate, Gemini Live API, voice agent API, proactive video Gemini, Gemini Live pricing, real-time audio model
---

On December 2, Google released two new real-time audio models: Gemini 4 Live, for spoken conversations and voice agents, and Gemini 4 Live Translate, for speech-to-speech translation. Both replace older models (Gemini 3.8 Live and Gemini 3.5 Live Translate) and are available to developers through the Gemini Live API and Google AI Studio. If you build voice assistants, phone agents or anything that talks back in real time, this is the update to look at this month.

## What Gemini 4 Live changes

Google's announcement focuses on three things: speed, reasoning and video.

**Latency.** Google says Gemini 4 Live produces its first audio in 0.39 seconds, compared with over one second for Gemini 3.8 Live, a cut of more than 3x. In a voice conversation, that gap is the difference between a natural reply and an awkward pause.

**Adjustable thinking.** The model supports thinking levels, with an optional high setting for multi-step reasoning. Google reports a 79.6% score on the Tau Voice v2 benchmark with high thinking, up from 65.1% for Gemini 3.8 Live. More thinking normally means more latency, so this is a setting to tune per use case rather than switch on everywhere.

**Parallel tool calls.** When a request needs several tool calls, the model acknowledges the user right away and finishes the work in the background, instead of going silent while it calls your APIs.

**Proactive video.** The model can watch a live camera or screen feed and speak up when something changes, without waiting to be asked. It is a toggle in Google AI Studio and in preview in the Gemini Live API. Google says Aira is testing it with trusted testers in its app for people who are blind or have low vision.

Developers also get more than 2,000 preset voices, and custom voice replication is available to Tier 3 projects in the Gemini API, with verbal consent verification. Every audio stream carries an imperceptible SynthID watermark.

## Gemini 4 Live Translate

The translation model supports more than 70 languages. Google says it cuts the time before translation starts from over three seconds to under two, and reports higher accuracy, including for English-Hindi. It also adds automatic echo reduction for speakers and wearables. For developers it is available through the Live API and AI Studio as `gemini-4-live-translate`, and it also powers speech translation in the Google Translate app and in Google Meet for eligible subscribers.

## Model details

The `gemini-4-live` model page lists:

- **Inputs:** text, images, audio and video
- **Outputs:** text and audio
- **Limits:** 131,072 input tokens and 65,536 output tokens
- **Supported:** audio generation, function calling, Grounding with Google Search, the Live API and configurable thinking
- **Not supported:** code execution, context caching, structured outputs, URL context, file search and the Batch API, among others

The lack of structured outputs and context caching is worth noting if you planned to reuse a text pipeline. Live sessions are a different API surface, so design for streaming from the start.

## Pricing

Paid-tier prices per million tokens from the model page:

| | Text | Audio | Image/video |
|---|---|---|---|
| Input | $0.75 | $3.00 ($0.005/min) | $1.00 ($0.002/min) |
| Output (incl. thinking) | $4.50 | $12.00 ($0.018/min) | n/a |

There is a free tier as well. Google Search grounding includes 5,000 free requests a month, shared across Gemini 3 and newer models, then costs $14 per 1,000 requests. Note that output pricing includes thinking tokens, so high thinking settings will cost more per turn.

## How to try it

The quickest route is Google AI Studio: pick Gemini 4 Live, allow microphone access and talk to it, with the proactive video toggle available there too. For your own app, use the Gemini Live API with the model ID `gemini-4-live` (or `gemini-4-live-translate`). Google names LiveKit, Agora and Stream as platforms for connecting Live API agents to phone lines, web apps and video streams, which saves you building the WebRTC and telephony layer yourself.

Google says Gemini 4 Live is also available in Antigravity, in both the desktop app and the CLI, so you can try it there without writing any code.

## What it means for developers

**Voice agents get closer to human turn-taking.** Sub-half-second first audio and immediate acknowledgements during tool calls address the two most common complaints about voice bots: lag and silence.

**Reasoning is now a dial.** Being able to trade latency for reasoning per session lets one model handle both quick small talk and harder multi-step requests. Measure both latency and cost when you pick a level.

**Proactive video needs careful design.** A model that speaks without being asked can be very helpful or very annoying. Start with narrow scenarios and clear user controls, and remember that you are streaming camera or screen content to a cloud API.

For other changes to the Gemini API this month, including pricing and model retirements, see our [Gemini API December 2026 roundup](/blog/gemini-api-december-2026-changes).

## Sources

- [Gemini 4 Live and Gemini 4 Live Translate](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/) (Google)
- [Gemini 4 Live model page](https://aistudio.google.com/docs/models/gemini-4-live) (Google AI Studio docs)
