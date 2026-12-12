---
title: Google releases Nano Banana 3 with layers, SVG output and transparent images
description: Nano Banana 3 is Google's new image model, with object-level edits, layer splitting, SVG and transparent output, and 1K to 8K API pricing.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Nano Banana 3, gemini-nano-banana-3, Nano Banana 3 API, Nano Banana 3 pricing, Google image model December 2026, Gemini image generation SVG, transparent background AI image, Google AI Studio image generation
---

Google has released Nano Banana 3, the latest version of its Gemini image model, which it calls "our best and most precise image model yet." The focus is on control rather than raw image quality: you can edit a single object without touching the rest of the scene, split a flat image into layers, and get transparent PNGs or editable SVGs back from the API. For developers building design tools, ad pipelines or asset generators, these features remove a lot of manual post-processing.

## What's new

Google's announcement, published December 8, lists these capabilities:

- **Object isolation.** You select an object by tapping it, drawing on it or describing it in text. The model then edits only that object and leaves the rest of the image alone.
- **Layer splitting.** A single flat image can be separated into background, object and text layers. The model fills in the parts of each layer that were hidden behind something else.
- **Precise color and font control.** You can recolor an object using a specific hex code, or restyle text by naming a font.
- **Transparent backgrounds.** Useful for stickers, icons and UI assets, or for cutting a subject out of an existing image.
- **SVG output.** In the API and in Google Flow, the model can produce SVGs with live, editable text and effects such as shadows and reflections that follow the scene.
- **Consistency.** Better multi-turn editing, subject consistency across scenes, and brand or style consistency when you supply several reference images.
- **Text and translation.** Improved text rendering and the ability to translate text that already appears in an image.
- **Grounding.** The model can use Gemini's knowledge and web search to render specific real-world subjects more accurately.

Native output is 1K or 2K, with upscaling to 4K and 8K.

Every image created or edited with Nano Banana 3 carries an invisible SynthID watermark and C2PA Content Credentials.

## Where it's available

For developers, Nano Banana 3 is in the Gemini API on the paid tier as `gemini-nano-banana-3`, in Google AI Studio with a paid API key or an AI Pro or Ultra subscription, and in Google Antigravity. The Gemini API changelog marks it as generally available, with no free tier.

On the consumer side it is in the Gemini app, Google Search and Gemini Notebook. AI Pro and Ultra subscribers also get it in Google Pics and in Docs, Slides and Drive. Google also lists integrations with Adobe, Comfy, Figma Weave and Unreal Engine, and business availability through Gemini for business, Workspace and Google Ads.

## Pricing

Google's pricing page lists Nano Banana 3 at $1.50 per million input tokens (text, image or video) and $30.00 per million image output tokens on the Standard tier. Text and thinking output is $7.50 per million. In practice, it is easier to think per image:

| Resolution | Standard | Batch |
|---|---|---|
| 1K | $0.0336 | $0.0168 |
| 2K | $0.0504 | $0.0252 |
| 4K | $0.113 | $0.0567 |
| 8K | $0.3402 | $0.1701 |

Batch is half price. If you use search grounding, the first 5,000 grounded requests each month are free, then $14 per 1,000.

## How to try it

Google's image generation docs show the model through the Interactions API in Google's Python SDK:

```python
from google import genai
import base64

client = genai.Client()

interaction = client.interactions.create(
    model="gemini-nano-banana-3",
    input="Create a picture of a nano banana dish in a fancy restaurant with a Gemini theme",
)

with open("generated_image.png", "wb") as f:
    f.write(base64.b64decode(interaction.output_image.data))
```

A few options from the docs are worth knowing:

- **Resolution:** set `response_format.image_size` to `"1K"`, `"2K"`, `"4K"` or `"8K"`.
- **Transparent background:** on the `v1beta` API, set `response_format.background` to `"transparent"`. The output defaults to PNG.
- **Layered SVG:** on `v1beta`, set `generation_config.image_config.task` to `"svg_layering"`. The response is an SVG with `<text>` elements and `<g>` groups, plus a flattened PNG preview.
- **Reference images:** you can combine up to 14 reference images in one request.
- **Aspect ratios:** new extreme ratios such as `"1:8"` and `"8:1"` are supported in addition to common ones like `"16:9"` and `"1:1"`.

## What it means for developers

**Generated images become editable assets.** The biggest practical change is SVG and layer output. Until now, a generated image was a finished bitmap: if a heading had a typo or the logo was the wrong color, you regenerated and hoped. Editable `<text>` elements and separate layers mean a designer, or your own code, can fix the details afterward. For apps that generate banners, social cards or slides, this could replace a separate background-removal or vectorization step.

**Price by resolution, not tokens.** At about 3 cents for a 1K image and 34 cents for 8K, resolution is the main cost lever. Generate drafts at 1K, and only upscale the images a user actually picks. For bulk jobs like product catalogs, Batch halves the cost.

**Plan for no free tier.** Because the model is paid-only in the API, test suites and CI jobs that call it will cost money. Mock the image call in unit tests and keep live calls for a small integration suite.

**Provenance is built in.** SynthID and C2PA metadata are added to every image. If your product strips metadata on upload or resizes images server-side, check whether you are removing Content Credentials that your users or their platforms may expect to see. People can also check an image's origin in the Gemini app, Google Search, Gemini in Chrome or the SynthID Detector.

**Precision edits need good UI.** Object isolation works from a tap, a doodle or a text description. To use it well in your own product, you need a way for users to point at things, not just a prompt box. That's a front-end problem more than a model problem, and it's where most of the integration work will go.

For other Gemini API changes this month, including new pricing for Gemini 4 Carbon and caching, see our [December Gemini API roundup](/blog/gemini-api-december-2026-changes).

## Sources

- [Nano Banana 3](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) (Google)
- [Gemini API changelog](https://aistudio.google.com/docs/changelog) (Google)
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) (Google)
- [Image generation](https://aistudio.google.com/docs/image-generation) (Google AI Studio docs)
