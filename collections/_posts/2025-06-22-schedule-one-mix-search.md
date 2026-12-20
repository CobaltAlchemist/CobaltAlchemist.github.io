---
layout: post
title: "Schedule One Mix Search"
date: 2025-06-22
excerpt: "A fast, cache-friendly BFS optimizer for Schedule One mix recipes, built because the online calculators were too slow to iterate with."
---

Schedule One is a tongue-in-cheek drug-empire sim on Steam. The part I got hooked on is that its mixing system is secretly a combinatorial search problem: every ingredient you add can create, transform, or wipe out effects, and the order matters. It looks simple until you start stacking synergies and anti-synergies.

The online calculators I tried were slow enough that I thought to myself "well this would be so much easier if I just wrote my own." So I did: a small C++ optimizer that searches recipe combinations and returns the most profitable mix. I wanted reruns to feel instant while I was iterating (around 7ms at depth 4 on my 7950X3D), and I was curious how far a plain search could go. Could it reach recipes with 12 ingredients?

### How it works
You pick a base, pick a search depth, and let it go. The optimizer runs a breadth-first search over ingredient sequences, scoring each recipe as it goes and keeping the best one it has seen. Scoring is profit by default, but it's a separate layer, so other objectives can be swapped in without touching the search.

```bash
# Build
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release

# Search
./build/bin/schedule_one_mixing --base "GRANDDADDY_PURPLE" --depth 8
```

```
Schedule One Mixing - Optimization System
Running optimization...
Optimization completed in 1193ms
SearchOutput(evaluatedStates=636348, maxDepthReached=8, searchTime=1006ms, statesPerSecond=632553, terminationReason=2, terminationMessage='Search completed successfully', hasBestState=1)
```

### Making it fast
BFS itself is the easy part. Almost all the work went into keeping the hot path cheap:

- **One cache line per state.** The core `RecipeState` is exactly 64 bytes and 64-byte aligned, with the ingredients stored inline and the active effects packed into a bitmask. Copying and hashing a state is about as cheap as it gets.
- **Skipping duplicate states.** Different ingredient orders often land on the same set of effects. A visited set keyed on the effect mask lets the search skip states it has effectively already seen.
- **Parallel frontier expansion.** The search is parallelized with OpenMP. Each thread expands its slice of the current frontier into a local buffer, then periodically merges into the shared next frontier and updates the shared best-so-far.
- **No data loading at runtime.** Ingredients, effects, and the transformation table are compiled into the binary as `constexpr` tables, so every lookup on the hot path is just array indexing.

### Results

| Depth | Total time | States evaluated | Throughput |
|---:|---:|---:|---:|
| 4  | 7 ms     | 946       | ~135k states/s |
| 8  | 1,193 ms | 636,348   | ~533k states/s |
| 10 | 17,621 ms | ~6.8M    | ~385k states/s |

Measured on a Ryzen 9 7950X3D with a release build. Times include setup. Counting only the search itself, the depth-8 run hit about 632k states/s.

Throughput isn't flat, and the shape is interesting. At depth 4 there's so little work that thread startup and setup dominate. Depth 8 is the sweet spot, with every core busy. By depth 10 it drops again, and I think the visited set is to blame: with millions of entries it no longer fits anywhere near cache, so the lookup meant to save work turns into the expensive part. I ran into a smaller version of this earlier, where checking the cache sometimes cost more than just re-evaluating the state. Getting past depth 10 toward that 12-ingredient goal would probably take smarter pruning rather than more raw speed.

### What was hard
Speed was the main fight, but data was a close second. The game doesn't expose ingredient and effect values in any machine-readable form, so getting reliable numbers took a while. The search itself is done, but the tables will need updating whenever the game changes its mixing rules.

### Links
- [Schedule One Mixer on GitHub](https://github.com/CobaltAlchemist/Schedule-One-Mixer)
