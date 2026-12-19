---
title: GPT-6.3 Astra and robots: what works and what comes next
description: Can GPT-6.3 Astra control a robot? See what studies of OpenAI's Astra models found, where they still fail, and our predictions for AI robots from 2027 to 2030.
date: 2026-12-20
category: Robotics
keywords: GPT-6.3 Astra robotics, AI robots future predictions, can ChatGPT control a robot, LLM robot control, OpenAI humanoid robot 2027, future of robotics 2030, how AI helps robots, GPT-6 Astra RoboDojo
image: /blog/covers/gpt-6-3-astra-robotics-future.jpg
imageAlt: 3D render of a white humanoid robot between a four-legged robot and a robot arm, in front of a huge glowing sun and a small city at night
---

**GPT-6.3 Astra can help robots understand a job, plan the steps and learn from mistakes. It can't yet be trusted to move one on its own.** Studies of OpenAI's earlier GPT-6 Astra found the same split again and again: strong at knowing what to do, weak at fine, fast movement.

That gap is closing, and it tells us a lot about the next few years. This post covers what has been measured, where it breaks, what we expect by 2030, and how you can start building now.

One thing to know first. GPT-6.3 Astra came out on December 11, 2026, so there is almost no published robot research on it. Nearly all the numbers below come from **GPT-6 Astra**, an earlier model in the same family.

## A chatbot that can move an arm

Nobody trained GPT-6 Astra to be a robot. Researchers simply showed it camera images and asked where the arm should go next.

On a simulated test called RoboDojo, with 42 tasks such as picking and placing objects, it came **first out of 43 systems** compared in one September 2026 study. Most of the others were built for robots.

Then look at the score. It fully succeeded in only **22.48%** of 2,100 attempts. Even the best in the group failed more than three times out of four.

When the same team tried a real robot, they stopped the test because some of its actions were unsafe.

## What Astra is good at, and what it isn't

| Skill | Result | Verdict |
|---|---|---|
| Following step-by-step directions to a place | 92% success | Strong |
| Finding an object in a building | 82% success, with long detours | Good |
| Gripping tasks, paired with a robot model | 48% success | Improving |
| Coordinating fingers inside a hand | Struggled | Weak |
| Crossing an obstacle course on legs | 0 of 5 attempts reached the end | Very weak |

These come from one study that tested GPT-6 Astra in simulation across six kinds of robot work.

The biggest problem is easy to miss: **time**. In the walking test, each decision took about 40 seconds. Thirty seconds of movement needed 250 of them, with the simulation paused while the model thought. A real robot can't pause while it falls.

## Why GPT-6.3 Astra could be better

Three changes matter for robots:

- **It sees motion.** The model takes in video and sound directly, not as separate still pictures. A robot needs to know that a cup is tipping, not just where it is.
- **It can work for hours.** Persistent mode gives it up to a day or more on one problem. That suits planning, writing robot code and practicing in simulation.
- **It understands 3D objects better.** OpenAI points to gains in mechanical design, circuit boards and simulation.

There is one early sign. A team called Runtime said on X that GPT-6.3 Astra solved 4 of 7 very hard tasks from a test called Embodied First Exam. In one, it found a tool and swept up whole rows of cubes instead of picking them up one by one. That is a single social media post, and we haven't seen it confirmed by anyone else.

OpenAI itself has not published robot control scores for GPT-6.3 Astra in its launch post.

## Six ways AI like this helps robots today

**1. Turning a sentence into steps.** "Clear the table" becomes a list: find the plates, stack them, carry them, wipe. This is the most dependable use right now.

**2. Working with a faster partner.** A large model plans, and a small one moves the arm many times a second. In the study above, this pairing worked better than having Astra control every movement. We explain this two-part design in [how AI teaches robots to use their hands](/blog/how-ai-helps-robots-vla-models).

**3. Writing the robot's code.** In one experiment, Astra wrote itself a small program that used the camera to correct its movement. Versions cleaned up by the researchers cut the time for that step by about 30% in simulation.

**4. Learning from experience.** In the same experiment, a robot had to press an elevator button. Giving it a record of an earlier successful run cut the time by 58% to 63% in simulation, even from new starting points.

**5. Explaining what went wrong.** It can watch a failed attempt and suggest why. A person still has to check, because picking the right fix is where these systems often slip.

**6. Building practice worlds.** AI can create many versions of a scene so a robot can train safely. See [how robots practice in simulation](/blog/robot-simulation-sim-to-real).

## Small changes, big gains

The most hopeful result isn't about a bigger model. A November 2026 study called JustRUA kept GPT-6 Astra the same and improved the software around it. The model got its full history, stopped each movement early to check, and was given the shape of the scene.

Its RoboDojo score rose from **29.7 to 50.3**, with no special robot training.

In other words, part of the problem was never the AI's brain. It was the eyes, the memory and the timing we gave it.

## Where it still fails

- **Mirrors.** Researchers placed a simple mirror in the scene. Success fell by 11 to 57 percentage points across five robot systems, which sometimes reached for the reflection.
- **The real exam.** On Embodied First Exam's 456 core tasks, the best system, GPT-6 Astra in Codex, passed 34% when it had only its sensors to go on.
- **Doing more than you asked.** OpenAI says GPT-6.3 Astra was, in some tests, more likely to continue past warnings. In a chat that is annoying. In a machine with a strong arm, it's a safety problem.

Any robot running this kind of AI needs hard limits that the AI can't change: speed, force, a safe zone and a stop button.

## Our predictions: 2027 to 2030

These are our opinions, based on the results above. The confidence level shows how sure we are.

| When | What we expect | Confidence |
|---|---|---|
| 2027 | Large models become the normal "planner" for new research robots, with a smaller, faster model moving them | High |
| 2027 | OpenAI shows its own humanoid prototype. Sam Altman has said to expect "a cool demo" that year | Medium to high |
| 2027 | Scores on simulated tests jump again, while real-world results lag behind | High |
| 2028 | You can teach a warehouse robot a simple new task by talking to it and showing it a video | Medium |
| 2028 to 2029 | Most useful robots still don't look human. Arms and wheeled machines do most of the work | High |
| By 2030 | Some homes have a helper robot for a few chores, with a person able to step in remotely | Low to medium |
| By 2030 | A robot that does any housework safely, alone | Very low |

### What would prove us wrong

Watch two numbers. The first is **decision time**. If large models drop from tens of seconds to a fraction of a second, everything above could happen sooner. The second is **hours worked without help**, which is the figure that matters to a factory.

### What the industry expects

- The International Federation of Robotics counts about 5 million industrial robots at work. It expects 655,000 new ones in 2026 and 806,000 in 2029.
- Bank of America forecasts 90,000 humanoid robots shipped in 2026 and 1.2 million in 2030, according to Euronews.
- Altman said he doesn't expect robots "walking the streets for a few years longer".

Forecasts about humanoids vary widely, so treat the big numbers as guesses. For what they can do today, see [what humanoid robots really did in 2026](/blog/humanoid-robots-in-factories-2026).

## Will robots take people's jobs?

Some tasks, yes. Lifting, sorting and carrying go first, because they repeat and the space can be controlled. Work that mixes judgment, care and constant surprises, such as plumbing, nursing or repairs, is much harder to automate.

New work appears as well: setting robots up, teaching them tasks, checking their mistakes and keeping them safe. The people who do well will probably be those who know the job first and learn the robot second.

## How you can start in robotics

You don't need a lab or a degree to begin.

1. **Learn basic Python.** Most robot tools use it.
2. **Start in simulation.** It's free, and nothing breaks.
3. **Try a robot vision API.** Our [Gemini Robotics-ER 2 guide](/blog/gemini-robotics-er-2-api-guide) shows how to ask an AI where objects are in a photo, with no robot needed.
4. **Train a small arm.** Follow our [beginner's guide to training a robot arm](/blog/train-robot-arm-lerobot-beginners) with open-source tools.
5. **Give the AI a narrow job.** Let it choose the next step from a short list you wrote. Keep movement and safety in ordinary code that you can test.

That last point is the best advice in this post. Let the AI suggest, and let simple, tested code decide what is allowed.

## Frequently asked questions

### Can GPT-6.3 Astra control a robot?

It can suggest robot actions, but there is little published evidence for this version yet. The earlier GPT-6 Astra fully completed 22.48% of tasks in one large simulated test, and a trial on a real robot was stopped for safety.

### Is OpenAI building a robot?

Yes. Sam Altman has confirmed that OpenAI is developing humanoid robots, with a first demonstration planned for 2027. It has not announced a product, a price or a sale date.

### When will home robots be common?

Not soon, in our view. We expect limited helpers in some homes by 2030. Homes are messy and full of people and pets, so they are harder than factories.

### What is the best AI model for robots?

There isn't one winner. In an October 2026 comparison, GPT-6 Astra led on following instructions, while Claude Opus 5.5 led on spatial reasoning, handling objects and overall.

## The bottom line

AI has given robots something they never had: common sense about what a person wants. It hasn't given them steady hands yet.

The next few years will be about joining the two. A large model that understands the job, a fast one that moves, and plain safety code that always has the last word.

GPT-6.3 Astra's ability to see motion is a step in that direction. To see what that skill can and can't do, read [our look at its lip-reading tests](/blog/can-gpt-6-3-astra-read-lips).

## Sources

- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) (OpenAI)
- [An Unexpected Robot Policy: early evaluations of GPT-6 Astra on RoboDojo](https://arxiv.org/abs/2609.24170) (research paper)
- [Systematically exploring the capabilities of GPT-6 Astra as embodied policies](https://arxiv.org/abs/2609.38537) (research paper)
- [Robot manipulation with GPT-6 Astra](https://arxiv.org/abs/2609.31770) (research paper)
- [JustRUA: a controlled study of GPT-6 robot-use agents](https://arxiv.org/abs/2611.16009) (research paper)
- [Embodied First Exam](https://arxiv.org/abs/2611.12177) (research paper)
- [Embodied AI fails the mirror test](https://arxiv.org/abs/2611.33010) (research paper)
- [Frontier LLMs enter the world of robotics](https://arxiv.org/abs/2610.27865) (research paper)
- [GPT-6.3 Astra on Embodied First Exam tasks](https://x.com/runtimesi/status/2131592184004755529) (Runtime, on X)
- [OpenAI is building its own humanoid robots](https://www.ynetnews.com/tech-and-digital/article/sjf4g3nngx) (Ynet)
- [Five million robots now operate in factories globally](https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally) (International Federation of Robotics)
- [Five million robots now work in factories as humanoid hype faces reality check](https://euronews.com/2026/09/29/five-million-robots-now-work-in-factories-as-humanoid-hype-faces-reality-check) (Euronews)
