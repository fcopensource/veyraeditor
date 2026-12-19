---
title: How robots practice millions of times before taking a real step
description: Robots learn to walk, balance and grip inside simulations first. How sim-to-real training works, which free tools you can use, and why the real world still surprises them.
date: 2026-12-19
category: Robotics
keywords: sim to real, robot simulation, newton physics engine, isaac lab, reinforcement learning robots
image: /blog/covers/robot-simulation-sim-to-real.jpg
imageAlt: 3D render of a four-legged robot shown half as a glowing wireframe and half as a solid machine
---

A toddler learns to walk by falling over, a lot. A robot could learn the same way, but each fall might break a motor that costs more than your laptop.

So robots fall over in software instead. They practice in a simulated world, where a crash costs nothing and thousands of copies can train at once. Then the lesson moves to the real machine. This is called sim-to-real.

## How it works

The method behind most of this is reinforcement learning, which is trial and error with a score:

1. Build a digital copy of the robot and its surroundings.
2. Let it try random movements.
3. Give points for what you want, such as staying upright, and take points away for what you don't.
4. Repeat millions of times, keeping what scores well.
5. Copy the result, called a policy, onto the real robot.

Nobody tells the robot how to balance. It finds out what works.

## A lovely example: Atlas on wheels

Engineers at Boston Dynamics recently swapped the feet of their Atlas humanoid for wheels. Each was an ordinary scooter rim, fixed to the ankle with one custom part.

They trained a controller in simulation and then let it drive. Atlas learned to roll, drift and spin. A 360-degree jump, copied from a recording of a person, worked on the first try.

It was not a product. The point was to push the motors to their limits and check that the simulation matched the hardware. As the engineer put it: "Give the policy wheels, and it figures out how to use them."

## The reality gap

A simulation is always a little bit wrong. Real floors are dusty, cables tug and motors heat up. If the simulated motors are too perfect, the robot learns moves that its real body can't do.

Worse, learning systems are excellent cheats. If the physics has a flaw, the policy may find it and exploit it.

Engineers close the gap in a few ways:

- **Measure the real robot** and tune the simulated motors to match it.
- **Randomize the world.** Change friction, weight and lighting in every run, so the robot can't rely on one exact setup.
- **Finish on real hardware** with a small amount of real data.

Boston Dynamics called much of this work "unglamorous but important". Most robotics is.

## Free tools you can use

You don't need a lab. Two open-source projects are good starting points.

**[Newton](https://github.com/newton-physics/newton)** is a physics engine that runs on the GPU. Disney Research, Google DeepMind and NVIDIA started it, and it is now a Linux Foundation project under the Apache 2.0 license. It can combine different kinds of physics in one scene, such as a rigid robot arm handling a soft cable.

**[Isaac Lab](https://github.com/isaac-sim/IsaacLab)** is a training framework built for robot learning. It offers more than 16 robot models and more than 30 ready-made environments, and works with popular reinforcement learning libraries. Its notebooks include one that trains a walking policy from start to finish.

You will want an NVIDIA GPU for serious training. To learn the ideas first, use a small example and fewer simulated robots.

## Where AI changes the picture

Building a good virtual world used to take weeks of manual work. Generative AI is now doing part of it.

- **World models** produce realistic scenes and predict what happens next. NVIDIA announced Cosmos 3 in March 2026 as a single model for generating worlds, understanding them and simulating actions.
- **Digital twins from a camera.** Google DeepMind says its Gemini 4 Argon model turns a real camera view into a digital copy, then creates thousands of practice runs with small differences.

Factories use the same idea at a larger scale. FANUC, ABB Robotics, YASKAWA and KUKA are adding NVIDIA's simulation tools to their planning software, so a production line can be tested before anyone bolts it to the floor.

## Why it matters

Simulation is how robot skills get cheaper. Practice runs faster than real time, on as many copies as you can afford, with nobody at risk.

It will not replace real testing. A policy that scores perfectly in software has only proved that it understands the software. The real floor always gets the last word.

Next, see how these skills are used in [real factories in 2026](/blog/humanoid-robots-in-factories-2026).

## Sources

- [Atlas On a Roll](https://bostondynamics.com/blog/atlas-on-a-roll/) (Boston Dynamics)
- [Newton on GitHub](https://github.com/newton-physics/newton) (Newton project)
- [Isaac Lab on GitHub](https://github.com/isaac-sim/IsaacLab) (Isaac Lab project)
- [NVIDIA and global robotics leaders take physical AI to the real world](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world) (NVIDIA)
- [Gemini Robotics 2.5](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/) (Google DeepMind)
