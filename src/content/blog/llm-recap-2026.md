---
title: '2026 LLM recap: what we have solved, and what we have not'
date: '2026-12-12'
description: "My 2026 LLM recap: the problems that have good answers, the ones with only workarounds, and the ones still open."
tags:
- AI
- English
- Programming
- Problem-Solving
---

This is my 2026 recap of working with LLMs. Over the year I kept meeting the same questions, in design reviews and in job interviews. Why do we need MCP when we have APIs? How do you evaluate text output? Will RAG fill the context window? Is a million tokens for one task too many? Some of them I had met before from the production side, when I worked on LLM classification data pipelines at Microsoft.

Some of these now have good answers. Some have workarounds I only partly trust. A few have no answer that I know of. I sorted them that way, and one pattern kept showing up: most of the unanswered ones are the same problem in disguise. We do not know how to measure the quality of what an LLM produces. Without that, we cannot tell if a prompt change helped, if a token bill is fair, or if a smaller model would have been enough.

This post is my map, not a survey of the field. It is what I have seen, what I would do today, and what I am still stuck on.

## Where we have good answers

### RAG and the context window

The worry is simple: if I inject a large internal portal into the prompt, I will fill or exceed the context window. RAG exists so that you never do that. The answer is to retrieve narrowly and enforce a budget.

- Split documents into chunks of roughly 200 to 800 tokens, along headings and paragraphs.
- Retrieve a few dozen candidates with hybrid search (keyword plus vector), rerank them, and keep only the top 3 to 8.
- Cap the retrieved text at a fixed budget, for example 3 to 4k tokens.
- Filter by metadata (department, date, document type) before searching, and rewrite vague queries first.
- Summarize old conversation turns instead of resending them.

One thing surprised me: more context is not better context. Models can lose details buried in the middle of a long prompt, so a tighter context often improves the answer, not only the bill.

### MCP versus plain APIs

I get this one a lot: an API with good documentation should be enough, so why do we need a new term? The difference is the consumer. An API is written for a developer who reads the docs once and hard-codes the integration. MCP is written for an agent that has to discover and use tools at runtime.

An MCP server describes its own tools, with schemas and purpose, in a form a model can read. Each service builds one server and each AI app builds one client, so you stop writing a custom connector for every pair. Tool calls and errors use one message format, and remote servers share one optional authorization model based on OAuth 2.1. Local servers still take their credentials from the environment.

MCP does not replace APIs. Most servers are thin wrappers around an existing one, the way USB-C standardizes the plug and not the device. The catch is that tool descriptions cost context, and too many tools make the model pick the wrong one. A few well-described, task-shaped tools beat a mirror of your whole API.

### Fine-tuning

My rule is that RAG is for knowledge and fine-tuning is for behavior. Fine-tuning injects facts badly, and facts go stale. It works for style, output format, tone, domain reasoning patterns, and for making a small model good at one narrow job.

Before reaching for it, I would climb the ladder:

1. A better prompt with a few examples.
2. RAG, if the problem is missing or changing knowledge.
3. Fine-tuning, only when prompting has plateaued, the task is stable, and you have hundreds to thousands of good examples.

How do you know it worked? Evaluate on a held-out set the model never saw, and compare against two baselines: the base model with a good prompt, and the base model with RAG. If fine-tuning does not beat both, it was not worth the cost. Also check for regressions in general ability and safety, and for overfitting, where validation quality stalls while training loss keeps falling.

### LLM, small model, or decision model

Start from the output. If you need a label, a number, or a yes or no from well-defined inputs, a classifier, a regression model, or a tree ensemble is usually better than an LLM. It is cheaper, faster, deterministic, and easier to evaluate and explain. Text in, decision out is the right shape for things like ticket routing or fraud flags.

An LLM earns its place when the input is unstructured text, the task needs language understanding or generation, the requirements keep changing, or labeled data is scarce.

A path I like: prototype with an LLM to learn what the task really is. If it turns out to be a stable classification, distill it into a small model trained on LLM-generated labels. For mixed workloads, let rules or a cheap model take the easy majority and send only the hard cases to the LLM.

Four questions settle most of it. What is the output? How much labeled data exists? What are the latency, cost, and explainability limits? How often do the requirements change?

## Where I have workarounds, not answers

### Evaluating free-text output

Classification and segmentation have ground truth, so precision and recall are easy to compute. Text has no single right answer. In my recent work, someone built a system that generates interview questions and grades candidate answers. None of us could say whether the questions were good or whether the grading was fair. There was no baseline, and that is the most common failure I see.

The best structure I know is layers, from cheap to expensive:

1. **Deterministic checks:** format, length, duplicates, language, leaked answers, and correct topic and difficulty tags.
2. **An LLM judge with a rubric:** score separate dimensions such as relevance, clarity, difficulty match, ambiguity, and whether the question separates strong candidates from weak ones. Pairwise comparison is often more stable than absolute scores, but run each pair in both orders, because judges tend to favor one position. A different, stronger model as judge reduces self-preference, and judges also tend to prefer longer answers, so watch for that.
3. **A human anchor:** two or three experts label 100 to 200 examples. Measure how much they agree with each other, then how much the judge agrees with them. That number is how far you can trust the automated score.

For the grading half you can test directly. Correlate the model's scores with expert scores, grade the same answer several times to check consistency, and feed it paraphrased, padded, or confidently wrong answers to check robustness.

Some tools present an LLM judge as the solution to evaluation. I do not agree, and I think most people who work on this would not either. Research keeps finding biases in LLM judges (position, length, and preference for their own output), so I see the judge as a useful layer, not an answer. Evaluating free text is still an open problem, and the field has real work left to do.

Here is why I call all of this a workaround. Every layer still depends on people, and on how well those people were trained to label. The golden set is slow to build, experts are expensive, and rubrics drift between annotators. I do not know a way to make evaluation cheap and consistent without leaning on a few experts.

### Giving an assistant access to your data

Someone I know was building an assistant to help merchants use a portal. The assistant had access to the database and to the wider infrastructure, and the only protection was a rule in the prompt: each user may see only their own data. I told them this was dangerous. Models sometimes ignore rules, and a user who injects a prompt could reach every other merchant's data. They asked me how to do it properly. I said, honestly, that I did not know a complete answer.

Here is what I can say now. A prompt is a suggestion to a probabilistic model, not a security control. Instructions and data share one channel, so a review or a product description that says "ignore previous instructions" can win. So I treat the LLM as an untrusted component and enforce access outside it:

- **Identity comes from the session.** The backend knows which merchant is logged in. The model never supplies that value.
- **Narrow tools, not database access.** A function like `get_my_orders(date_range)` adds the merchant ID on the server. The model never sees SQL or a connection string.
- **Isolation at the data layer,** such as row-level security, so a buggy tool still cannot return another tenant's rows.
- **Least privilege.** Read-only credentials, short-lived per-user tokens, and no infrastructure access. The assistant should never do more than the merchant could do in the normal UI.
- **Confirmation outside the model** for refunds, deletions, price changes, and exports, plus rate limits.
- **Defense in depth.** Treat retrieved and user-written content as untrusted, block arbitrary links and images that can leak data, log every tool call, and red-team with injection attempts.

For the database side of isolation, I wrote about the patterns in [Multi-tenant pattern in SaaS platform](/blog/multi-tenant-pattern-in-saas-platform/). Read that post for the details.

The part I have no answer to is the cost. Every restriction that makes the assistant safer also limits what it can help with. A tightly scoped assistant cannot answer open questions across systems, which is often what users want. I do not know how to find the right point on that line, and prompt injection has no complete defense, only designs that stay safe when it succeeds.

### Repeated outputs and invented answers

Two opposite problems, one root: how far the model may stray from its most likely output.

**Too little variety.** Ask an interview generator for a question for the same role and level, and you get nearly the same question every time, even at high temperature. Instruction-tuned models converge on one "best" answer, so sampling settings barely help. The quick fix is to randomize hidden fields such as domain or years of experience. It works only until the user is allowed to choose those fields. What survives user customization:

- Randomize dimensions the user does not control: question type, sub-topic from a taxonomy, scenario setting, and a constraint twist.
- Generate 20 to 50 candidate topics in one call, sample one, then expand it into a full question.
- Store past questions and reject new ones whose embedding is too close to an earlier one.
- Measure diversity by embedding a batch of outputs and counting distinct clusters.

**Too much invention.** Ask an assistant about leave days or salary policy and it may return fluent text that appears in no company document. Even with RAG, the model fills gaps from general knowledge instead of saying it does not know. Low temperature does not fix this, because a deterministic model can still be confidently wrong. What helps:

- A relevance threshold on retrieval: if nothing scores high enough, skip the LLM and answer "no policy found".
- Structured output with the answer, the source ID, and the exact supporting quote, then a code check that the quote really appears in the source.
- A second pass that checks whether each claim is supported by the retrieved text.
- A lookup instead of generation when the answer is data, such as an employee's actual leave balance.
- A test set that includes unanswerable questions, scoring faithfulness and the refusal rate.

These reduce the problem. None of them makes a model reliably say "I don't know".

## Where I have no answer

### Is my token usage reasonable?

A task uses a million tokens. Is that fine, or is something broken? I do not know of any standard that says how many tokens a given kind of task should need. I raised this gap in [Rethinking the AI-Driven Development](/blog/rethinking-ai-driven-engineering-team/): teams estimate work in days or story points but have no equivalent for tokens, so managers cannot tell productive use from waste. Read that post for the team and metrics side. On the engineering side, I still only have heuristics:

- **Break the total down.** Separate input (system prompt, retrieved context, history, examples) from output, including reasoning tokens. The largest bucket tells you where to look.
- **Estimate a floor.** Ask what the minimum context and output for the task would be. If the floor is a few thousand tokens and the task uses a million, something is wrong.
- **Compare against your own baseline.** Track tokens and cost per successful task as a distribution, watch the worst cases, and compare with a simpler version or a smaller model.
- **Look for the usual culprits:** agent loops and retries, full history resent every turn, whole documents pasted instead of retrieved, tools that return huge payloads, and verbose outputs.
- **Tie it to value.** Cost per correct result matters more than cost per call.

The fixes are known: prompt caching, trimmed and summarized context, reranked retrieval, short structured outputs, a capped output length, and routing simple steps to a smaller model. What is missing is a way to know how far you are from a good solution before you start optimizing. I can tell you that tokens can be reduced. I cannot tell you when to stop.

### Which model size fits my task?

Here are four models, with 1 million, 100 million, 10 billion, and 1 trillion parameters. Which one suits my task? Most teams answer with common sense or trial and error, and so do I. There is no formula that maps a task type to a model size. Parameter count is also a poor predictor on its own: a well-trained 8 billion parameter model can beat a poorly trained 70 billion one on a narrow task, and architecture, training data, context length, and tool use all matter.

The rough tiers are a starting point, not a rule:

- **Millions to about 100 million parameters:** classification, embeddings, and simple extraction after fine-tuning. Not suited to open-ended generation or reasoning.
- **About 1 to 10 billion:** narrow, well-defined tasks such as summarizing, extracting, and routing, especially fine-tuned or run on a device. Weaker on multi-step reasoning.
- **Tens to hundreds of billions:** strong general capability.
- **Frontier models:** the hardest reasoning, long agentic work, and ambiguous tasks.

The method I trust is empirical. Build an evaluation set of 50 to 200 real examples, run the strongest model to find the quality ceiling, then step down in size until quality falls below what you can accept. Pick the smallest model that meets your quality, latency, cost, and privacy needs. A router that sends easy inputs to a small model and escalates hard or low-confidence ones to a large model often beats any single choice.

That is a procedure, not an answer. It needs an evaluation set, which brings us back to the evaluation problem above, and it has to be repeated whenever the models or the requirements change. A rule of the form "this kind of task needs this kind of model" does not exist yet.

## What I take from this

The problems with good answers share a pattern: define success, start with the simplest tool, and add RAG, fine-tuning, or a bigger model only when measurements justify it. The ones with workarounds come down to one principle: do not ask the model to police itself. Put access control, grounding checks, and deduplication in code that the model cannot talk its way around.

The open problems are open for the same reason. Measuring token efficiency and choosing a model size both need an evaluation set, and evaluation is still the weakest tool we have. These are the questions I am taking into 2027. If you have answers to any of them, I would like to hear them.
