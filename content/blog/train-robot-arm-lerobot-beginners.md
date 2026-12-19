---
title: Train your first AI robot arm at home with LeRobot
description: A beginner's guide to teaching a small robot arm by showing it what to do. The parts, the four steps, the real commands and the mistakes that waste a weekend.
date: 2026-12-19
category: Robotics
keywords: lerobot tutorial, so-101 robot arm, train robot arm, robotics for beginners, imitation learning
image: /blog/covers/train-robot-arm-lerobot-beginners.jpg
imageAlt: 3D render of a small orange desktop robot arm reaching for a colored cube on a wooden desk
---

You can teach a robot arm to pick up a cube without writing any movement code. You guide it through the task about 50 times, train a model on those recordings, and let it try alone.

The free tool for this is LeRobot, an open-source Python library from Hugging Face. This guide explains the whole path, with commands taken from the official documentation. We have not run them on an arm ourselves, so follow the linked docs if your version differs.

## What you need

- **A robot arm.** LeRobot calls the SO-101 its flagship low-cost arm. You normally use two: a **leader** that you move by hand and a **follower** that copies it.
- **One or two USB cameras.** A fixed one above the desk and one near the gripper work well.
- **A computer with Python 3.12 or newer.**
- **A GPU for training.** An NVIDIA card or Apple silicon works, or you can rent one by the second.

No arm yet? You can still train and test in simulated benchmarks such as LIBERO, and browse real recordings in the LeRobot Dataset Visualizer without installing anything.

## The idea: show, don't program

This method is called imitation learning. The model sees what the cameras saw and what your hand did at that moment. After enough examples, it predicts what your hand would do next.

Think of teaching a child to tie shoelaces. You don't describe the angles. You show them, again and again.

## Step 1: Drive the arm yourself

Assemble and calibrate both arms first, following the [SO-101 instructions](https://huggingface.co/docs/lerobot/so101). Then check that the follower copies the leader:

```bash
lerobot-teleoperate \
  --robot.type=so101_follower \
  --robot.port=/dev/ttyACM0 \
  --robot.id=my_follower_arm \
  --teleop.type=so101_leader \
  --teleop.port=/dev/ttyACM1 \
  --teleop.id=my_leader_arm
```

Your port names will differ. Keep the same `id` values every time, because calibration is saved under them.

## Step 2: Record your examples

Log in with `hf auth login` and set `HF_USER` to your Hugging Face username. Then record:

```bash
lerobot-record \
  --robot.type=so101_follower \
  --robot.port=/dev/ttyACM0 \
  --robot.id=my_follower_arm \
  --robot.cameras="{ wrist: {type: opencv, index_or_path: 0, width: 640, height: 480, fps: 30}, top: {type: opencv, index_or_path: 1, width: 640, height: 480, fps: 30}}" \
  --teleop.type=so101_leader \
  --teleop.port=/dev/ttyACM1 \
  --teleop.id=my_leader_arm \
  --dataset.repo_id=${HF_USER}/pick-cube \
  --dataset.num_episodes=50 \
  --dataset.single_task="Grab the black cube"
```

Press the right arrow to finish an example early, the left arrow to redo a bad one, and Escape to stop. LeRobot adds the date and time to the dataset name, so copy the full name for the next step.

The recording is uploaded to your Hugging Face account. Check what is visible behind the arm before you start.

## Step 3: Train

Begin with ACT, the policy LeRobot recommends for a first project:

```bash
lerobot-train \
  --dataset.repo_id=${HF_USER}/pick-cube_YYYYMMDD_HHMMSS \
  --policy.type=act \
  --output_dir=outputs/train/act_pick_cube \
  --job_name=act_pick_cube \
  --policy.device=cuda \
  --policy.repo_id=${HF_USER}/my_policy
```

Use `--policy.device=mps` on a Mac. Expect it to take several hours. The default is 100,000 steps, which the docs say is usually more than a small dataset needs.

No GPU? Add `--job.target=a10g-small` to run on Hugging Face's paid hardware.

## Step 4: Let it try

```bash
lerobot-rollout \
  --strategy.type=base \
  --policy.path=${HF_USER}/my_policy \
  --robot.type=so101_follower \
  --robot.port=/dev/ttyACM0 \
  --robot.id=my_follower_arm \
  --robot.cameras="{ wrist: {type: opencv, index_or_path: 0, width: 640, height: 480, fps: 30}, top: {type: opencv, index_or_path: 1, width: 640, height: 480, fps: 30}}" \
  --task="Grab the black cube" \
  --duration=60
```

Keep your hands clear and be ready to cut the power. A policy that has learned badly can move suddenly.

## Mistakes that waste a weekend

- **Too few examples.** Hugging Face tried one task with 25 recordings and got poor results. With 50, ten at each of five positions, it worked much better.
- **Moving the cameras.** If one shifts between recording and testing, the robot sees a different world. Clamp them down.
- **Changing everything at once.** Get one cube in five positions working first. Add new objects later.
- **Bad lighting.** The docs say lighting matters more than resolution.
- **An impossible view.** Try the task yourself by looking only at the camera images. If you can't do it, the robot can't either.

## What to try next

Once ACT works, move on to SmolVLA. It is a 450M-parameter model that also understands written instructions. Hugging Face says fine-tuning takes about four hours on one A100 GPU.

It belongs to the same family as the models in [how AI is teaching robots to use their hands](/blog/how-ai-helps-robots-vla-models). The big labs use far more data, but the steps are the ones you just followed.

## Sources

- [LeRobot documentation](https://huggingface.co/docs/lerobot/index) (Hugging Face)
- [Imitation learning on real robots](https://huggingface.co/docs/lerobot/il_robots) (Hugging Face)
- [LeRobot installation](https://huggingface.co/docs/lerobot/installation) (Hugging Face)
- [SmolVLA](https://huggingface.co/docs/lerobot/smolvla) (Hugging Face)
