---
title: Give a robot eyes: a developer's guide to Gemini Robotics ER 2
description: Gemini Robotics ER 2 looks at a picture and tells your code where things are. A working Python example, how to convert the coordinates, current prices and the safety rules.
date: 2026-12-19
category: Robotics
keywords: gemini robotics er 2, robot vision api, robotics api python, object pointing, embodied reasoning
image: /blog/covers/gemini-robotics-er-2-api-guide.jpg
imageAlt: 3D render of a friendly robot head looking at fruit marked with glowing target rings
---

Before a robot can pick up a banana, it has to answer a simple question: where is the banana? Until recently you needed a trained detector for each object. Now you can send a photo to an API and ask.

Gemini Robotics ER 2 is Google's model for this. ER stands for embodied reasoning. It does not move motors. It looks, thinks and tells your code what is where and what to do next.

You don't need a robot to try it. A photo of your desk is enough.

## What it can do

- **Point** at objects and draw bounding boxes
- **Track** objects through a video and plan a path for an arm
- **Zoom in** by writing and running its own code on the image
- **Plan** a long task by calling functions that you define
- **Judge progress** in a video, such as whether the lid is on yet

There are two versions. `gemini-robotics-er-2-preview` is the standard one. `gemini-robotics-er-2-streaming-preview` works with the Live API for real-time audio and video. Both are in preview, so names and behavior can change.

## Your first request

Install the SDK with `pip install google-genai`, then create an API key in Google AI Studio and save it as the `GEMINI_API_KEY` environment variable. Restrict the key as well: Google says unrestricted keys are rejected with a 403 error.

This follows the example in Google's documentation:

```python
from google import genai

PROMPT = """
Point to no more than 10 items in the image. The label returned
should be an identifying name for the object detected.
The answer should follow the json format: [{"point": <point>,
"label": <label1>}, ...]. The points are in [y, x] format
normalized to 0-1000.
"""

client = genai.Client()
photo = client.files.upload(file="my-image.png")

response = client.interactions.create(
    model="gemini-robotics-er-2-preview",
    input=[
        {"type": "image", "uri": photo.uri, "mime_type": photo.mime_type},
        {"type": "text", "text": PROMPT},
    ],
    generation_config={"thinking_level": "high"},
)

print(response.output_text)
```

The reply looks like this:

```json
[{"point": [376, 508], "label": "small banana"}]
```

## Turn the answer into pixels

Two details catch almost everyone. The order is **y first, then x**, and the values run from **0 to 1000** whatever the size of your image.

```python
import json

def to_pixels(text, width, height):
    """Turn the model's 0-1000 [y, x] points into pixel positions."""
    text = text.strip().removeprefix("```json").removesuffix("```")
    found = []
    for item in json.loads(text):
        y, x = item["point"]
        found.append((item["label"], round(x / 1000 * width), round(y / 1000 * height)))
    return found

print(to_pixels('[{"point": [376, 508], "label": "small banana"}]', 1280, 720))
# [('small banana', 650, 271)]
```

Models sometimes wrap JSON in a code fence, so the function removes one if it finds it.

A pixel is still not a place in the room. To move an arm there, you need a depth camera or a camera calibrated to the robot. That step is ordinary geometry, and it is where many first projects get stuck.

## What it costs

Prices are per 1 million tokens, and they double in the new year.

| | Until December 31, 2026 | From January 1, 2027 |
|---|---|---|
| Input | $1.00 | $2.00 |
| Output | $5.00 | $10.00 |
| Batch input | $0.50 | $1.00 |
| Batch output | $2.50 | $5.00 |

There is also a free tier for experiments.

## Getting better answers

Google's advice, in short:

- **Crop small objects.** A screw fills more of a cropped image than of the whole bench.
- **Split the work.** Ask "what is on the table?" before "which one should I pick up first?"
- **Ask more than once** when precision matters, and average the points.
- **Lower the thinking level** if speed matters. Google suggests `medium` as a balance.

## Safety comes first

The model can be wrong, and a robot arm can hurt someone. Google says plainly that keeping a safe environment around the robot is your responsibility.

Put the limits in your own code, not in the prompt:

1. Reject any point outside the area the arm is allowed to reach.
2. Cap speed and force.
3. Keep a physical stop button within reach.
4. Never let a model's answer be the only thing that protects a person.

Cameras also record people. Google's documentation asks you to tell anyone who may be identified, and to collect as little as you can, for example by blurring faces.

## Where this fits

Boston Dynamics used a fine-tuned Gemini ER model as the reasoning layer when it tested Atlas at a Hyundai plant. We wrote about that in [what humanoid robots really did in 2026](/blog/humanoid-robots-in-factories-2026).

Your first project can be much smaller. Point a webcam at your desk, ask where the pen is, and draw a circle on it. That is the same first step.

## Sources

- [Gemini Robotics ER documentation](https://aistudio.google.com/docs/robotics-overview) (Google AI Studio)
- [Gemini Developer API pricing](https://aistudio.google.com/docs/pricing) (Google AI Studio)
- [Actions and agents for long-horizon work](https://bostondynamics.com/blog/actions-and-agents-for-long-horizon-work/) (Boston Dynamics)
