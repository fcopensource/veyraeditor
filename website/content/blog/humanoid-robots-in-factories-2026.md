---
title: Humanoid robots at work: what they really did in 2026
description: Humanoid robots now move totes, sort car parts and place metal for welding in real factories. The numbers from BMW, GXO, Hyundai and Schaeffler, and what still holds them back.
date: 2026-12-19
category: Robotics
keywords: humanoid robots 2026, humanoid robots in factories, boston dynamics atlas, agility digit, ai robots jobs
image: /blog/covers/humanoid-robots-in-factories-2026.jpg
imageAlt: 3D render of a line of white humanoid robots with glowing visors standing in a dark hall
---

Videos of humanoid robots show them dancing, boxing and doing backflips. Factories care about something duller: can it move the right part to the right place all day without someone rescuing it?

By the end of 2026 we finally have numbers to answer that. Most come from the companies themselves, so treat them as the best case.

## Four real projects

| Where | Robot | Job | Reported result |
|---|---|---|---|
| GXO warehouse, Georgia, US | Agility Digit | Moving totes onto conveyors | More than 100,000 totes moved |
| BMW Spartanburg, US (2025) | Figure 02 | Placing sheet metal for welding | 90,000+ parts in about 1,250 hours |
| Hyundai Metaplant, Georgia, US | Boston Dynamics Atlas | Sorting trim parts in build order | 98% of part sequences completed, with help |
| Schaeffler, Germany | Humanoid (wheeled) | Handling boxes | First phase runs December 2026 to June 2027 |

Two things stand out. The jobs are all versions of "pick this up and put it there". And the robots don't all walk: the Schaeffler machines roll on wheels, because factory floors are flat.

## The most honest report of the year

Boston Dynamics published a detailed account of a week with Atlas at Hyundai's plant in Georgia. It is worth reading because it includes the bad news.

Atlas worked in a test area built to copy factory conditions. It picked the right trim pieces from supplier carts and placed them in order, 10 to 20 at a time, in jobs lasting over 20 minutes.

- It completed 98% of part sequences from start to finish.
- A person had to step in about once every 20 minutes.
- Most of that help was spoken, such as telling Atlas it had dropped a part and should turn around and pick it up.
- It paused whenever someone came within two meters.

The company's own verdict is that Atlas is "still too slow for real production" and needs to be about twice as fast. It expects the robot to be ready for production in 2027.

Correcting a robot by talking to it may be the biggest change here. Older industrial robots needed a specialist and a programming panel.

## How AI made this possible

Walking robots have existed for decades. What changed is how they decide what to do. Boston Dynamics describes three layers running at different speeds:

1. **Balance**, 50 times a second. It keeps the robot upright whatever it is carrying, and is trained in simulation.
2. **Action**, 5 times a second. One model handles stepping, reaching, gripping and looking. It was tuned with about 400 hours of examples for this job.
3. **Reasoning**, about once every three seconds. It reads the factory order and a job description in plain language, then directs the other two.

Our article on [how AI teaches robots to use their hands](/blog/how-ai-helps-robots-vla-models) explains the middle layer in more detail.

## Why companies rent instead of buy

Both GXO and Schaeffler use a "robots as a service" deal. They pay for a working robot, including software, repairs and support, rather than buying a machine that may be outdated in two years.

It also shifts the risk. If the robot does not work, that is the supplier's problem. Agility plans to add Digit at two more GXO sites, in North Carolina and Tennessee, from early 2027.

Schaeffler has agreed to a four-digit number of robots by 2032. It is also supplying the joints that make them move, so it wins either way.

## What still holds them back

- **Speed.** A person is usually faster at the same task.
- **Safety rules.** A Schaeffler engineer said at an Agility event in October that the company still fences off every humanoid it runs until robots are certified.
- **Cost.** Agility put the parts for its next robot, Digit 5, at about $150,000 at launch. It wants to reach $30,000, but only when building 10,000 a year.
- **Rare failures.** The better a robot gets, the fewer mistakes it makes to learn from. Boston Dynamics calls this the success-starvation paradox.

## Do they have to look human?

Often, no. Boston Dynamics also makes Stretch, a wheeled base with one large arm that empties trucks. It has unloaded more than 50 million boxes and now handles about 800,000 a week.

That dwarfs every humanoid result above. A human shape helps when a robot must use spaces and tools designed for people. When the job is one job, a simpler machine usually wins.

## The bottom line

Humanoid robots in 2026 are trainees: useful, supervised and slow. The next year will show whether speed and safety improve enough to take the fences down. Watch for hours worked without help. That number tells you more than any backflip.

## Sources

- [Actions and agents for long-horizon work](https://bostondynamics.com/blog/actions-and-agents-for-long-horizon-work/) (Boston Dynamics)
- [GXO and Agility Robotics expand partnership](https://www.agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations) (Agility Robotics)
- [BMW Group to deploy humanoid robots in production in Germany](https://www.press.bmwgroup.com/global/article/detail/T0455864EN/bmw-group-to-deploy-humanoid-robots-in-production-in-germany-for-the-first-time?language=en) (BMW Group)
- [Humanoid secures deal with Schaeffler](https://thehumanoid.ai/humanoid-secures-landmark-deal-with-schaeffler-to-deploy-thousands-of-humanoid-robots/) (Humanoid)
- [Stretch robots have unloaded 50 million boxes](https://bostondynamics.com/news/boston-dynamics-stretch-robots-have-autonomously-unloaded-50-million-boxes/) (Boston Dynamics)
- [Agility's Investor Day](https://www.humanoidsdaily.com/news/agility-investor-day-digit-5-launch-costs-and-a-300m-order-that-unlocks-skill-by-skill) (Humanoids Daily)
