---
title: How AI is teaching robots to use their hands
description: Robots used to repeat fixed moves. Vision-language-action models let them see, understand an instruction and act. How they work, what they can do today and where they still fail.
date: 2026-12-19
category: Robotics
keywords: ai in robotics, vision language action model, vla model, gemini robotics 2.5, how ai helps robots
image: /blog/covers/how-ai-helps-robots-vla-models.jpg
imageAlt: 3D render of a white robot arm holding a small glowing orange sphere in its gripper
---

A traditional factory robot is strong, fast and completely blind to surprises. It moves to the same point thousands of times a day. Shift the part by a few centimeters and it closes its gripper on air.

AI changes that. A new kind of model lets a robot look at a scene, read an instruction in plain words and work out how to move. It is called a vision-language-action model, or VLA.

## What a VLA model does

The name describes the three things it connects:

- **Vision:** what the robot's cameras see right now.
- **Language:** what you asked for, such as "put the blue cup on the tray".
- **Action:** the arm and hand movements that do it.

A chatbot predicts the next word. A VLA predicts the next movement, many times, checking the cameras as it goes. If the cup slides, the next prediction starts from where the cup is now.

That is the real difference from older automation. Nobody writes code for every position of the cup. The robot learns from examples, then applies what it learned to positions it has not seen.

## What robots can do with it today

In November 2026, Google DeepMind introduced Gemini Robotics 2.5 and tested it on over 200 different tasks. They include serving food with tongs, tying a bow on a gift box and moving liquid with a pipette.

Those are hard for a machine. A ribbon changes shape every time you touch it, and a pipette needs a light, steady grip.

Google DeepMind reports that, against its earlier baselines, the model:

- succeeds 30% to 100% more often, depending on the type of task
- finishes tasks 20% to 30% faster
- works on different bodies, from two-arm platforms to Apptronik's Apollo 2 humanoid

In a trial on Mercedes-Benz production lines in Hungary and Germany, Apollo 2 used it to sort car parts into trays in the order each vehicle needed. The reported success rate was 96%.

## Two brains: one plans, one moves

Many of these robots split the work between two models, because thinking and moving happen at different speeds.

1. **The planner** reads the job, breaks it into steps and notices when something went wrong. It can take a second or more.
2. **The mover** turns each step into motion, several times a second.

The Mercedes-Benz trial worked this way. A reasoning model called Gemini Robotics ER kept track of the workflow, while Gemini Robotics 2.5 controlled the arms and hands.

People work like this too. You decide to make tea once. Your hands then make hundreds of small corrections without asking you.

## How AI speeds up the training

Language models learned from the internet. There is no internet of robot movements, so data is the hard part. AI now helps to create it.

DeepMind says its Gemini 4 Argon model can take a real camera scene, build a digital copy and generate thousands of varied practice runs. It also watches videos of failed attempts and suggests why they failed. We cover this in [how robots practice in simulation](/blog/robot-simulation-sim-to-real).

## Where robots still fail

The progress is real, and so are the limits:

- **96% is not enough for every job.** At that rate, a robot handling 1,000 parts makes about 40 mistakes. Someone has to catch them.
- **New places are hard.** A skill learned in one kitchen can break in another with different light or a different drawer handle.
- **Strong machines can hurt people.** Gemini Robotics 2.5 adds guidance to steer around hazards. DeepMind says it raised safe task completion near people by 43%. That is an improvement, not a guarantee.
- **Access is limited.** The model is rolling out to Google's robotics partners, not to everyone.

## What it means for you

Near-term robots will not be butlers. They will do narrow, repetitive work in places built for it, with a person nearby: sorting parts, packing boxes, loading machines.

For developers, the door is open wider than you might think. You can [train a small robot arm at home](/blog/train-robot-arm-lerobot-beginners) with open-source tools, or [give a robot eyes through an API](/blog/gemini-robotics-er-2-api-guide) without owning a robot at all. For what may come next, see [GPT-6.3 Astra and robots](/blog/gpt-6-3-astra-robotics-future).

## Sources

- [Gemini Robotics 2.5 accelerates real-world general dexterity](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/) (Google DeepMind)
- [Gemini Robotics](https://deepmind.google/models/gemini-robotics/) (Google DeepMind)
