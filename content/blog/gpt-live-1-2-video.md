---
title: GPT-Live-1.2 gives ChatGPT eyes: live video explained
description: OpenAI's new voice model listens, talks and watches at the same time. What GPT-Live-1.2 can do, who gets it, and how developers can add live video to their own apps.
date: 2026-12-19
category: Tech News
keywords: gpt-live-1.2, chatgpt live video, openai voice model, realtime ai api, full-duplex video
image: /blog/covers/gpt-live-1-2-video.jpg
imageAlt: 3D render of a large camera lens surrounded by a ring of glowing voice level bars
---

OpenAI released GPT-Live-1.2 on December 18, 2026. It is a voice model that can listen, speak and see at once. Point your phone at a half-built wardrobe and it can talk you through the next step while it watches you do it.

Voice assistants have usually taken turns: you talk, it thinks, it talks. This one is full-duplex, which means both sides can talk at the same time, like a phone call. Version 1.2 adds video to that.

## What you can do with it

OpenAI's examples are everyday ones:

- **Fix something.** Show it the dishwasher or the flat tire and follow along.
- **Read a foreign sign.** Aim the camera at a menu, street sign or museum label.
- **Share your phone screen.** Ask about a form or a setting while you both look at it.
- **Practice.** It can speak up at the moment something goes wrong, for example when your form slips in a yoga pose.

The camera is only on when you turn on live video. In ChatGPT, start a voice conversation and tap the video icon in the top right corner. To share your screen, open the **+** menu and choose **Share screen**.

## Who gets what

| Plan | Default voice model | Live video and screen sharing |
|---|---|---|
| Plus, Pro, Business, Enterprise | GPT-Live-1.2 | Yes, on iOS and Android |
| Free, Go | GPT-Live-1.2 Quip | Not listed in the announcement |

ChatGPT also gains 15 new voices, for a total of 41 across 11 languages. They include English voices from India, the UK, Australia and Ireland.

## For developers: video in the API

GPT-Live-1.2 is in the OpenAI API from day one. According to the changelog:

- Set `session.model` to `gpt-live-1.2` and include video in your WebRTC offer. Callers can then share their camera without restarting the call.
- Set `session.speech_eagerness` to `low` to give people more time to finish, or `high` for quicker replies. The default is `medium`.
- Choose from ten new API voices with `session.audio.output.voice`, including `aabha` for Indian English.

The eagerness setting looks small but matters. An assistant that interrupts someone reading out a long order number is worse than no assistant. Start with `low` for anything where people pause to look something up.

## How good is it?

OpenAI says the model scored higher than or tied every other model it evaluated on 4 of 5 video benchmarks, and beat them all on 4 of 5 voice benchmarks. Those are OpenAI's own results.

Early customers quoted in the announcement were more specific. HubSpot said the model correctly handed off 79 of 80 spoken requests to its assistant. Fin said answers were about 20% more reliable than with GPT-Live-1.1. These are small tests by partners, so run your own.

The most moving example comes from Be My Eyes, the app for people who are blind or have low vision. It has been testing the model for live help with surroundings and daily tasks.

## Before you ship a camera feature

Live video raises questions that voice does not:

1. **Other people are in the frame.** Tell users what is sent and when, and make the camera state obvious.
2. **Screens contain secrets.** A shared screen can show messages, passwords or bank details.
3. **Confident mistakes are easier to believe.** A spoken answer about wiring or medicine sounds certain. Add limits and warnings for risky topics.
4. **Connections drop.** Your app needs a sensible fallback to voice or text.

Google is working on the same idea. See our look at [Gemini 4 Live](/blog/gemini-4-live) for the other side of the race.

## Sources

- [Introducing GPT-Live-1.2 with full-duplex video](https://openai.com/index/introducing-gpt-live-1-2/) (OpenAI)
- [API changelog, December 18, 2026](https://developers.openai.com/api/docs/changelog) (OpenAI)
