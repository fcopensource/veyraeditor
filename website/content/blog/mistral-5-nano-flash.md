---
title: Mistral 5 Nano and Flash: big-model results from open weights
description: Mistral released two open-weight previews built with NVIDIA. Nano runs on a single GPU and Flash takes on much larger models. Prices, sizes, benchmarks and the license catch.
date: 2026-12-19
category: Tech News
keywords: mistral 5, mistral 5 nano, mistral 5 flash, open weight models, nemochonk
image: /blog/covers/mistral-5-nano-flash.jpg
imageAlt: 3D render of a small glossy orange kettlebell beside a much larger one
---

Mistral released previews of Mistral 5 Nano and Mistral 5 Flash on December 17, 2026. Both are open-weight models made with NVIDIA, and Mistral has officially nicknamed them the NemoChonks. The slogan is "worth the weight".

The joke carries a serious claim: that a model you can host yourself now gets close to models many times its size.

## Two sizes, one idea

| | Mistral 5 Nano | Mistral 5 Flash |
|---|---|---|
| Total parameters | 95B | 422B |
| Active per token | 7B | 24B |
| Input price | $0.105 / 1M tokens | $0.21 / 1M tokens |
| Cached input | $0.0125 / 1M tokens | $0.025 / 1M tokens |
| Output price | $0.30 / 1M tokens | $0.60 / 1M tokens |
| API name | `mistral-5-nano` | `mistral-5-flash` |

Both are mixture-of-experts models. Think of a hospital with hundreds of specialists where each patient sees only a few. The whole staff is the total parameter count, which decides how much memory you need. The few who treat each patient are the active parameters, which decide how much work each token takes.

That is how Nano can hold 95 billion parameters and use only 7 billion at a time. Mistral says it runs on a single NVIDIA Hopper GPU.

## What the benchmarks say

All of these were published by Mistral, so read them as the maker's case:

- **Artificial Analysis Intelligence Index:** Flash scores 40.4. Mistral says the pair take two of the top five places among open-weight models.
- **Mistral's own pull requests:** on 200 merged changes kept out of training, Flash solved 77%. Mistral Large 4 solved 60% in October.
- **Blind coding comparisons by Surge AI:** Flash was ranked above Kimi K3.1 in 68% of cases and above DeepSeek V4.1 Flash 1214 in 64%.
- **Cyber defense:** Mistral says Nano ties Kimi K3.1 on the Artificial Analysis Cyber Index, and that both models refuse more malicious requests than other leading open models.

The pull request test is the most interesting one. Public benchmarks leak into training data over time. A private set from your own repository does not, and any team can build one.

## Read the license before you build

The weights are free to download, but this is not a plain MIT license. Mistral calls it the Mistral Ecosystem Open-Weight 5 license, a modified MIT license, and sums it up as free to use "unless you are making a lot of money from them (model hosters or big companies)".

For a side project, a small company or an internal test, that probably changes nothing. If you work at a large company or plan to resell access to the model, have someone read the full text first.

## Who should try it

- **Teams that can't send code outside.** Nano on one GPU is a realistic way to keep everything in-house.
- **Apps with lots of small requests.** At $0.30 per million output tokens, Nano suits sorting, extraction and simple agents.
- **Anyone building front ends.** Mistral says Flash is particularly strong at websites, dashboards and 3D scenes.

Wait if you need something stable. Both are previews, and Mistral says more improvements are coming, so behavior may change between versions.

## What it means for developers

A year ago, "run it yourself" usually meant accepting a much weaker model. That gap is shrinking quickly. [Qwen4-35B-A3B](/blog/qwen4-35b-a3b-open-weights) and [MiniMax M4](/blog/minimax-m4) arrived this month too.

The practical lesson is to keep your app easy to switch. Put the model name in configuration, keep a small set of your own test prompts, and you can try each new release in an afternoon.

## Sources

- [Mistral 5. Nano and Flash](https://mistral.ai/news/mistral-5/) (Mistral AI)
