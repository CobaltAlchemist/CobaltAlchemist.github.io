---
layout: post
title: "Solving Problems With LLMs"
date: 2025-09-30
excerpt: "LLMs are great at agreeing with you. I wanted them to argue back, so I built a small adversarial debate environment to make disagreements explicit."
---

Large language models are very good at agreeing with you. That's great for customer service, and frustrating when you're actually trying to figure out whether you're right.

I kept running into the same thing: I'd ask a model to help me think something through, and it would politely nod along, even when I was clearly wrong or missing something important. It felt like talking to a very nice parrot.

So I built a small adversarial setup instead. Two LLM "lawyers" argue opposite sides of a question, and a separate LLM "judge" has to pick a winner. Nobody in the room is allowed to just agree with me.

Before going further: this is not a truth machine. The judge is still an LLM, and it can be biased or won over by style. What it's good for is surfacing the strongest version of the argument you didn't want to hear.

### How it works

{% include figure.html cols=2 float="right" url="/assets/images/posts/solving-problems-with-llms/debate-flow.jpg" description="Debate flow: two advocates, one judge, shared evidence." %}
There are three agents. Two advocates are each locked into one side and given the same evidence. The judge reads both arguments and returns a structured verdict.

A debate runs in rounds:
1. Both advocates write their arguments from the shared evidence.
2. The judge weighs both and returns a decision with its reasoning.
3. Each advocate gets a short summary of the round, so the next argument has to answer the opponent instead of starting over.

That sounds almost too simple, but the behavior changes a lot once the roles are separated and each agent only sees its own history.

I didn't stick to one model. I mostly tested with Gemini because its API was free, and swapped in whatever OpenAI model was current at various points. The setup matters more than the specific model.

### Example: is a hotdog a sandwich?
To check that the advocates could actually argue, I gave them the obvious test case.

---

**Defense: A hotdog is a sandwich**

> Your Honor, the defense rests on a simple, undeniable truth: a hotdog is, by all reasonable definitions and historical precedent, a sandwich.
>
> We begin with the core definition of a sandwich: food with a filling between bread. A hotdog, consisting of a sausage (the filling) nestled within a bun (the bread), unequivocally meets this criterion.
>
> Consider established precedents within the culinary landscape. Burgers, often served in buns, are widely accepted as sandwiches. Submarine sandwiches, utilizing long rolls that may not be fully separated, demonstrate that the "bread" component need not be discrete slices. The hotdog's bun, partially split to cradle its filling, is functionally identical.
>
> Furthermore, authoritative bodies have recognized this classification. The USDA, at times, has categorized hotdogs within the broader umbrella of sandwiches. This demonstrates a practical, functional classification that acknowledges the hotdog's place within the sandwich family.
>
> While cultural perception sometimes carves out a separate identity for the hotdog, this is a matter of popular nomenclature, not precise culinary or legal definition. We do not exclude tacos or wraps based on their distinct cultural origins, yet we are asked to exclude the hotdog. This is an inconsistent application of definition.
>
> The historical origin of the sandwich, born from the Earl of Sandwich's desire for a convenient, portable meal of meat between bread, aligns perfectly with the hotdog's evolution as a convenient, portable street food. Both prioritize the ease of consumption of a filling encased in bread.
>
> To exclude the hotdog from the sandwich category is to arbitrarily draw a line based on superficial differences, ignoring the fundamental structural and functional similarities that define a sandwich. The defense submits that the hotdog is indeed a sandwich, and any other classification is an illogical departure from established definitions and practical realities.

**Prosecution: A hotdog is not a sandwich**

> Your Honor, opposing counsel, and esteemed members of the jury, we are here today to settle a matter of culinary classification, a dispute as old as the hot dog itself. Not a Sandwich, on behalf of the defense, asserts with unwavering conviction that a hot dog is unequivocally *not* a sandwich.
>
> Our argument rests on three core pillars: definition, intent, and cultural identity.
>
> Firstly, let us examine the very essence of a sandwich. While opposing counsel will undoubtedly point to a broad definition of "filling between bread," they conveniently omit the critical nuances. Dictionaries, and indeed the historical genesis of the sandwich, trace its lineage to the Earl of Sandwich, who enjoyed meat *between slices of bread*. This foundational understanding, emphasizing distinct, separate bread components, is key. While we concede that burgers, served in buns, are often categorized as sandwiches, this is a broader interpretation, a concession to the spirit rather than the letter of the law of sandwiches. However, the hot dog bun, a single, partially split vessel, does not conform to this model. It cradles, it encloses, but it does not provide the distinct separation that defines a sandwich.
>
> Secondly, consider the intent behind the design and consumption of each. The sandwich, born of convenience for the Earl, suggests a deliberate assembly of components. The hot dog, on the other hand, emerged as a distinct street food, a self-contained unit designed for portability and a unique eating experience. Its soft, singular bun is integral to its identity, not merely a holder for a filling. To force the hot dog into the sandwich category is to ignore its independent culinary trajectory.
>
> Finally, and perhaps most importantly, we must acknowledge the powerful force of cultural identity. Just as tacos and wraps, despite involving fillings and bread-like exteriors, are recognized as their own distinct entities, so too is the hot dog. The USDA, a body that often provides practical, not philosophical, classifications, has at times placed hot dogs under the broader umbrella of sandwiches. This is a bureaucratic convenience, not a culinary truth. Culturally, the hot dog occupies its own hallowed ground. It is the centerpiece of ballgames, cookouts, and a distinct American tradition. To label it a sandwich is to diminish its unique status and erase its cultural significance.
>
> Opposing counsel may present evidence of broad definitions or historical classifications. However, we submit that these are either oversimplified interpretations or pragmatic administrative decisions that do not reflect the true nature of the foodstuff. The burden of proof, therefore, rests on them to demonstrate how a hot dog, with its singular, cradling bun and its distinct cultural heritage, can truly be considered a sandwich. We are confident that, upon careful examination, this burden will not be met. Thank you.

**Judge Verdict: Hotdog is a sandwich**

> After considering the arguments, I find in favor of Sandwich because The court finds that the common definition of a sandwich as food with filling between bread is broad enough to encompass a hotdog. While dictionaries may emphasize 'two slices of bread,' the established precedents of burgers served in buns and submarine sandwiches made with partially connected rolls demonstrate that the 'bread' component of a sandwich is not strictly limited to two fully separated slices. A hotdog bun, being a partially split vessel cradling a filling, is functionally analogous to these accepted forms of sandwiches. Furthermore, the historical origin of the sandwich for convenience aligns with the hotdog's evolution as a convenient street food. While cultural perception often distinguishes hotdogs from sandwiches, this does not negate the structural and definitional similarities that place it within the broader sandwich category, especially when considering the flexibility shown for other bun-based or partially connected bread items like burgers and subs.

This transcript is a good demo, warts and all, because it shows several of the problems I talk about below:

- **The prosecution forgets which side it's on.** It opens by arguing "on behalf of the defense", even though the defense is the other side.
- **The prosecution concedes the key point.** It grants that burgers in buns count as sandwiches, and the judge's ruling is built almost entirely on that concession.
- **Both sides cite the same shaky fact.** Each leans on the USDA having "at times" classified hotdogs as sandwiches, and neither checks it. Two advocates with shared evidence will happily share a hallucination too.
- **You can see the seam in the verdict.** "I find in favor of Sandwich because The court finds…" is my template stitching the judge's structured `decision` and `consideration` fields together.

### Implementation notes
The pieces that ended up mattering:

- Shared evidence goes to both advocates, but each keeps its own separate history across rounds.
- The judge returns structured output (`decision` plus `consideration`), so the code around it never has to parse prose.
- Each round's summary is fed into the next prompt, which forces the advocates to respond to each other.
- Advocates and judge use different model settings, looser for persuasion and stricter for judging.

If you build something like this, the two things that make or break it are keeping the histories isolated and constraining the judge so it can't dodge the decision.

### What was hard
The first hurdle was learning [pydantic-ai](https://ai.pydantic.dev/) well enough to model the roles cleanly. After that, almost all the effort went into tuning the judge. Too "helpful" and it agrees with whoever spoke last. Too strict and it punishes arguments that are merely incomplete. Context size was the other balancing act: each side needs enough evidence and history to stay coherent, but the prompt can't grow forever.

What helped:
- **For an agreeable judge:** make it compare specific claims against the evidence, and require it to name the criterion that decided the case.
- **For an overly strict judge:** either allow "insufficient evidence" as a valid verdict, or tell it to pick the least-bad argument.
- **For context bloat:** summarize each round and carry forward only the summary and the strongest claims, not the full transcript.

### What I found
This is all qualitative, but the debate format consistently produced stronger counterarguments than asking a single model. The hotdog question reliably triggered definitional fights, analogies, and edge cases, and both sides argued hard even when their stance felt unnatural.

What worked:
- Even the losing side was useful, because it pointed out missing definitions, hidden assumptions, and scope creep.
- The judge's *reasoning* was usually worth more than its decision, and it made a great starting point for the next iteration.
- Giving a model a role to play really does cut down the "be nice" reflex. An advocate will happily tear into an argument if that's its job.

Where it broke down:
- **Style over substance.** A confident, well-written argument can win without better evidence.
- **Debate as theater.** Advocates can optimize for rhetorical points rather than getting it right.
- **Role confusion.** Advocates can lose track of which side they're on, like the prosecution above.
- **Conceding the frame.** One side accepts the other's definitions early and then argues inside them, which mostly decides the outcome.
- **Shared mistakes.** Shared evidence makes things fair, but if the evidence (or a model's "background knowledge") is wrong, both sides inherit the same error and the judge has no reason to catch it.
- **Judge drift.** Unless the rubric is pinned down, the judge can quietly change how it scores from one round to the next.

### Running it
There's no CLI. The repo is the library I used for experimenting. To try it you'll need a `.env` file with your provider API keys and the Python dependencies from the `README.md`.

I consider this project finished; it was mostly an experiment. If I come back to it, I'd add a more systematic evaluation and an easier way to plug in different questions and evidence sources.

### Links
- [Debate-LLMs on GitHub](https://github.com/CobaltAlchemist/Debate-LLMs)
