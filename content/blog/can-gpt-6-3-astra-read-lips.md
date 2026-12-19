---
title: Can GPT-6.3 Astra read lips? What the tests really show
description: GPT-6.3 Astra can watch video, and viral clips show it reading lips, hidden handwriting and PINs. We compare the real test results, from 8% to 86%, and explain the gap.
date: 2026-12-20
category: Tech News
keywords: GPT-6.3 Astra lip reading, can ChatGPT read lips, GPT-6.3 Astra video understanding, AI lip reading accuracy, GPT-6.3 Astra handwriting, GPT-6.3 Astra PIN, OpenAI Astra privacy, lip reading AI
image: /blog/covers/can-gpt-6-3-astra-read-lips.jpg
imageAlt: 3D render of glossy red lips outlined by glowing tracking points, with a colorful sound wave coming out beside them
---

**GPT-6.3 Astra can sometimes read lips, but not reliably on its own.** In one blind test it got only 15 of 184 words right, or 8.2%. When it was allowed to run specialist lip-reading software, it reached 71.7% on the same clip. Its most convincing trick is a different one: working out handwriting from the movement of a pen.

Since OpenAI released the model on December 11, 2026, clips of it have spread fast. In them, it reads silent conversations, guesses phone PINs and rebuilds shredded paper. Some of that holds up. Some of it doesn't. Here is what has been tested, and by whom.

## The results at a glance

| Viral claim | What testers found | Our verdict |
|---|---|---|
| Reads lips by itself | 15 of 184 words right (8.2%) in a blind test | Weak |
| Reads lips with extra software | 71.7% in the same test, 86% in another | Promising, but not the model alone |
| Reads handwriting without seeing the page | Reproduced by The Verge, at high effort or above | Mostly holds up, on short text |
| Guesses a hidden phone PIN | 4 of 5 in one small test, failed in another | Unproven |
| Rebuilds shredded documents | Done once, after about 90 minutes of work by hand | Impressive, with a catch |

None of these is a large scientific study. Most are one person testing a few clips.

## What is new in GPT-6.3 Astra

Older OpenAI models could not really watch a video. They used tools to write out the speech or pull out still pictures, then worked from those.

Astra takes in motion and sound directly. OpenAI says it can notice movements "too subtle to notice in still frames" and tell how a sound lines up with the action on screen. It can also go back and look at a few seconds again at a higher frame rate.

OpenAI's own demo is a tennis rally filmed from one camera. Astra listened for each racket hit, followed the players and the ball, and drew the ball's path in 3D.

Lips, hands and pens are all motion. That is why people started testing it on them within days.

## Can it really read lips?

It depends on what you let it use.

### Test 1: the model alone

Alex Volkov, who hosts the ThursdAI podcast, gave Astra a 52-second clip of his own show with the sound removed. It was a fair test, because he knew exactly what had been said.

Astra got **15 of 184 words** right. It also misread a gesture. He held up two fingers for "two guests", and it wrote "two weeks until the end of the year".

### Test 2: the model with tools

Volkov then gave it tools and a cloud computer. Astra picked four open-source lip-reading models, ran them side by side and combined their answers. The score rose to **71.7%**. The best of those four models managed 60.9% alone.

### Test 3: a creator's own footage

Mike Russell of Creator Magic gave it 35 seconds of himself talking on mute. Astra found a lip-reading model, ran it and got **88 of 102 words** right, or 86%. Russell says he is an OpenAI Codex Ambassador and that his video was sponsored by Zapier, so this isn't a fully independent test.

### What the tests tell us

The skill here isn't really lip-reading. It's knowing which tool to fetch, running it and checking the results against each other. That is useful, but it's not the same as a model that sees a face and hears words.

Lighting, camera angle and how clearly someone speaks also matter. These clips came from people who make videos for a living. A stranger across a room is much harder.

## Why lip-reading is so hard

Say "pa", "ba" and "ma" in a mirror. Your lips look almost the same each time. Researchers call sounds like these **homophemes**: different sounds that look identical.

So a lip reader always has to guess from context. A language model is very good at that, and it's also the danger. When the picture is unclear, it can write a sentence that sounds perfect and is completely wrong.

Two famous clips show the problem:

- **The couple at the Indiana Pacers game.** Astra produced a believable conversation. But the couple had already told a magazine what they were discussing, so the model may have known the answer.
- **Shedeur Sanders' silent interview.** Astra "reconstructed" five answers. No public audio exists, so nobody can check them.

A believable transcript is not proof. Never use one to accuse someone of saying something.

## Handwriting: the trick that mostly works

Several people filmed only a hand and the top of a pen, with no paper in view. Astra worked out the words from the movement. One user wrote "Hello World", and it even got the capital letters right.

The Verge tried to reproduce the main viral claims. According to reports on its tests, handwriting worked, but only with the model's effort set to high or above. The same video at medium effort failed completely. Its lip-reading and passcode tests failed.

The clips so far show short phrases, written clearly. Nobody has published an accuracy rate for fast, messy notes.

## PINs and shredded paper

**PINs.** The team at DesignArena filmed people typing PINs with the screen hidden. In 4 of 5 videos, Astra had the right PIN within 10 tries. Five videos is a tiny sample, and many phones slow down or lock after several wrong attempts. In The Verge's test, Astra first refused for privacy reasons. It then gave guesses that it rated at about 5% confidence.

**Shredded paper.** Student Thijs Simonian said Astra rebuilt four shredded documents in 20 minutes. He also told The Verge that laying out and scanning the pieces took about an hour and a half by hand.

That is a pattern worth remembering. Ask what happened before the clip started.

## How worried should you be?

A little more careful, not afraid. Filming someone's PIN still means being close to them and then taking the phone. A security expert quoted by TechRadar says phishing and reused passwords are far bigger threats.

A few habits are worth having anyway:

1. **Use your fingerprint or face** to unlock your phone in public, not a PIN.
2. **Use passkeys or a password manager** so you rarely type a password where a camera could see it.
3. **Cover your hand** at cash machines and card readers, not only the screen.
4. **Think before you post a video** of yourself writing or typing something private.
5. **Muting a video doesn't make it private.** Blur the mouth if the words matter.

OpenAI's own safety report adds a reason for care. On video tests about personal data, Astra's answers followed the rules 79.2% of the time. The older Advanced Voice Mode scored 82.4%. It was the only one of six areas where the score fell.

If you build software, the same thinking applies to your files. See [how to keep secrets out of AI tools](/blog/keeping-secrets-out-of-ai).

## The good side of a model that can watch

The scary clips get the views, but the everyday uses are better:

- **Captions for silent or noisy clips**, checked by the person who was speaking.
- **Helping people who have lost their voice.** Lip-reading researchers list this as one of the main uses of the technology.
- **Finding a moment in a long recording**, such as what changed on screen just before an alarm.
- **Sports and training.** Following a ball, a swing or a lift from one camera.
- **Checking dubbed video**, to see whether the lips and the voice match.

Motion matters for machines too. In our companion post, we look at [what GPT-6.3 Astra could do for robots](/blog/gpt-6-3-astra-robotics-future).

## How to try it yourself

In ChatGPT Work or Codex, choose GPT-6.3 Astra and upload a video. Video analysis is for eligible Plus, Pro, Business and Enterprise users, and access can vary by account.

Use a clip of yourself, or of someone who has agreed. Record it with sound, keep that copy, then remove the sound and test the silent one. That way you can score the answer. A fair prompt looks like this:

```
This is a silent clip of me talking. Write down what you think I said.
Mark each word as sure, unsure or guess. If you can't tell, leave a gap.
Tell me which tools you used.
```

Developers can send video through OpenAI's Responses API. Upload the file first, then ask about it:

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-6.3-astra",
    tools=[{"type": "video_read", "execution": "server"}],
    input=[{
        "role": "user",
        "content": [
            {
                "type": "input_video_reference",
                "execution": "server",
                "file_id": "file-abc123",  # the ID of your uploaded video
            },
            {
                "type": "input_text",
                "text": "What changed on screen just before the alarm? Give the timestamp.",
            },
        ],
    }],
)
print(response.output_text)
```

You pay for the frames and audio the model reads. Our [GPT-6.3 Astra pricing guide](/blog/gpt-6-3-astra-pricing-cost-guide) explains how that adds up.

## Frequently asked questions

### Can ChatGPT read lips?

With GPT-6.3 Astra it can try. Results range from 8.2% of words without extra tools to 71.7% and 86% with lip-reading software. OpenAI says video analysis "can be incomplete or inaccurate".

### Did OpenAI say GPT-6.3 Astra can read lips?

We found no lip-reading score in OpenAI's launch post or safety report. The claims come from users. The closest mention is a customer quote in the launch post that praises its analysis of lip sync.

### Can it read someone's handwriting from a video?

Short, clear phrases, yes, in several demos and in The Verge's test at high effort. There is no published accuracy rate for normal handwriting.

### Is it legal to lip-read someone with AI?

That depends on where you live and how you use it. Recording or analyzing people without their consent can break privacy laws. Ask first.

## The bottom line

GPT-6.3 Astra is a real step forward in how AI understands motion. It isn't a magic lip reader. The best results came when it used other tools, on clear footage, with someone checking the answer.

So enjoy the viral clips, and ask three questions of each one: who checked it, what tools did it use, and what did a person do before the clip began?

For everything else the model can do, read our [GPT-6.3 Astra launch report](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex).

## Sources

- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) (OpenAI)
- [GPT-6.3 Astra System Card](https://deploymentsafety.openai.com/gpt-6-3-astra) (OpenAI)
- [Video understanding](https://developers.openai.com/api/docs/guides/tools-video-understanding) (OpenAI API docs)
- [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) (OpenAI)
- [GPT-6.3 Astra hits 8.2% accuracy in blind lip-reading test](https://www.tokenpost.com/news/technology/76517) (TokenPost)
- [GPT-6.3 Astra read my lips: 12 video and audio tests](https://creatormagic.ai/blog/gpt-6-3-astra-video-audio-tests/) (Creator Magic)
- [Viral surveillance clips mostly hype](https://aiweekly.co/alerts/openais-gpt-63-astra-viral-surveillance-clips-mostly-hype) (AI Weekly, reporting on The Verge's tests)
- [From reading lips to guessing PINs](https://tech.yahoo.com/ai/chatgpt/articles/reading-lips-guessing-pins-gpt-221502422.html) (Decrypt, via Yahoo)
- [OpenAI's new GPT-6.3 Astra can guess your phone PIN](https://www.techradar.com/ai-platforms-assistants/openais-new-gpt-6-3-astra-can-guess-your-phone-pin-just-by-watching-you-type-and-its-becoming-a-privacy-nightmare) (TechRadar)
- [Sub-word level lip reading with visual attention](https://arxiv.org/abs/2110.07603) (research paper)
