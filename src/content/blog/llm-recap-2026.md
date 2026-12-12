---
title: '2026 LLM recap: what we have solved, and what we have not'
date: '2026-12-12'
description: "My 2026 LLM recap: the basics every engineer should know, the problems with only workarounds, and the ones the industry has not solved yet."
tags:
- AI
- English
- Programming
- Problem-Solving
---

In 2026, building with LLMs became normal engineering work. Adding RAG to a product, connecting an assistant to tools with MCP, or fine-tuning a small model are not research projects anymore. They have good, well-known answers, and I believe every engineer should know them.

However, once an LLM runs in production as a service, the hard questions start. Is this output actually good? How much should the model be allowed to see and do? Why did this task cost a million tokens? Which of the many models released this month should we use? For most of these we have workarounds at best, and for some, the industry has no answer at all yet.

When I put them side by side, most of the open ones turn out to be the same problem: we still do not know how to measure the quality of what an LLM produces.

This post is my recap of the year in three parts: the basics with good answers, the problems with only workarounds, and the ones nobody has solved yet. These are also the questions you will meet most when you work with LLMs or interview for a role that touches them. Some of them I first met from the production side, when I worked on LLM classification data pipelines at Microsoft.

## The basics: things with good answers

### The context window

An LLM does not remember anything between calls. Everything it knows about your task, it reads from the text you send it in that call: the instructions, the conversation so far, any documents, and its own answer as it writes it. The context window is the maximum amount of that text, measured in tokens (pieces of words, roughly three quarters of a word each in English).

Windows today are large, hundreds of thousands of tokens or more. However, large does not mean free. You pay for every token you send, a longer prompt is slower, and models can lose details buried in the middle of a long prompt. So more context is not always better context. A short, focused prompt often gives a better answer and a smaller bill.

### RAG

RAG (retrieval-augmented generation) is how you let a model answer from your own data without sending all of it. You store your documents in a searchable form. When a question comes, you search for the few pieces that are relevant, and you put only those pieces in the prompt with the question. The model then answers from that text.

The common worry is that RAG will fill the context window. It will not, if it is done right, because RAG exists exactly to avoid that:

- Split documents into small chunks (a few hundred tokens), along headings and paragraphs.
- Search with both keywords and meaning (vector search), rerank the results, and keep only the best few.
- Give the retrieved text a fixed budget, for example 3 to 4 thousand tokens.
- Filter by metadata (department, date, document type) before searching.

### MCP

MCP (Model Context Protocol) is a standard way to give an AI assistant tools: read a file, query a ticket system, call a service. A common question is why we need it when we already have APIs with good documentation.

The difference is who uses it. An API is made for a developer, who reads the docs once and writes the integration code. MCP is made for a model, which has to discover the tools and use them at runtime. An MCP server describes its own tools, with their inputs and purpose, in a form the model can read. Each service builds one server, each AI app builds one client, and they work together without a custom connector for every pair. Tool calls and errors use one message format, and remote servers share one optional authorization model based on OAuth 2.1.

MCP does not replace APIs. Most MCP servers are a thin layer over an existing API. Also, every tool description costs context, and too many tools make the model pick the wrong one. A few clear tools shaped around tasks work better than a copy of your whole API.

### Fine-tuning

Fine-tuning means training an existing model a bit more on your own examples, so it changes how it behaves. The rule I use: RAG is for knowledge, fine-tuning is for behavior. Fine-tuning is a poor way to teach facts, and facts change. It works well for style, output format, tone, and making a small model good at one narrow job.

Before reaching for it, try the cheaper steps in order:

1. A better prompt with a few examples.
2. RAG, if the problem is missing or changing knowledge.
3. Fine-tuning, only when prompting has stopped improving, the task is stable, and you have hundreds to thousands of good examples.

### LLM or a small model

Not every problem needs a full LLM. If the output is a label, a number, or a yes or no from well-defined inputs (ticket routing, fraud flags), a classic classifier is usually cheaper, faster, more predictable, and easier to explain. An LLM earns its place when the input is free text, the task needs language understanding or generation, or the requirements keep changing.

A rule of thumb we used at Microsoft: an LLM can do anything a small model can do. So if the question is "can machine learning solve this at all?", try an LLM first as a proof of concept. If the output is good, you can then train a small model on the LLM's labels to cut the cost. If the output is bad, you did not spend much time or effort, and you learned early that a small model is unlikely to solve it either.

There is also a middle option. Some models, like [Jev AI](https://jevai.net/), are built to read free text, even long text, but return only structured output for classification, scoring, and routing: a single number, a decision, true or false. They are much cheaper and faster than a normal LLM, and unlike a classic classifier they do not need a fixed set of inputs. Their limit is on the output side. One practice I saw: in a software factory that uses many models, such a model chooses the model before the task starts. Instead of running a big model and burning tokens, you give the small one the task, the options, and the criteria, and it returns one value, the model to use.

## Where we have only workarounds

### Evaluating LLM output in production

This is the one I believe we should talk about much more. I do not mean evaluating an LLM that helps you write code, where tests tell you if the result works. I mean an LLM that runs inside a product as a service, where its output goes directly to users.

A good example is a system that generates interview questions and then grades the candidates' answers. Classification has ground truth, so you can compute precision and recall. Here there is no single right answer, and many factors decide if the output is good.

Some factors are general:

- **Length.** People often prefer a short question. You do not need many words to ask something. However, length matters in some cases and not in others, so even this simple factor depends on the case.
- **Plain words.** Some models use unpopular or fancy words that make a sentence harder to understand. For a candidate under time pressure, that is a real problem.

Other factors belong to the topic itself. Say we ask for a question for a fresh computer science graduate:

- Is it really a question, or just a sentence or a piece of information?
- Is it related to the field?
- Does it really fit a fresh graduate in that field, not a senior engineer?

As you will notice, most of these depend on the use case. The criteria we build for interview questions will not apply to another system. So there is no general evaluation you can buy and plug in.

The bigger problem is who judges. You can ask another LLM to evaluate the output, or ask a human. But if you just tell them "evaluate this", each one evaluates on different criteria, or on random ones, and those may not match what you need. Two humans will disagree, two LLMs will disagree, and none of them knows your goal unless you write it down. So the judge, human or LLM, needs a clear rubric that is aligned with your goal: what each score means, with examples.

The best structure I know is layers, from cheap to expensive:

1. **Deterministic checks in code:** format, length, duplicates, language, leaked answers, and correct topic and level tags.
2. **An LLM judge with that rubric:** score each factor separately instead of one overall score. If you compare two outputs, run the pair in both orders, because judges tend to favor one position. A different model as judge also reduces the judge's preference for its own style.
3. **A human anchor:** two or three experts label 100 to 200 examples with the same rubric. Measure how much they agree with each other, then how much the LLM judge agrees with them. That number tells you how far you can trust the automatic score.

For the grading half, you can test directly: compare the model's grades with expert grades, grade the same answer several times to check it is consistent, and feed it padded or confidently wrong answers to see if it is fooled.

What we really miss is a number. In a classic system, you have precision, accuracy, or latency on a graph over time. With one simple number, improving the system becomes easy: change the prompt and see if the number goes up or down, swap the model and see how it affects the system, or run several versions at the same time and keep the winner. The number does not tell you everything, but it tells you enough to move.

An LLM system has many more things to change than a classic one: the prompt, the model, its size, the temperature and effort settings, the context and how much of it you send, fine-tuning, and the cost of each choice. Every one of them can make the output better or worse. However, I do not see anything today that gives an LLM system that one number. Even after you answer the questions above (length, plain words, field fit, level fit) for one version, it is very hard to say if the new version is better than the old one. Without that, every change is a guess, and it is hard to keep improving the system over time.

Some tools present an LLM judge as the solution to evaluation. I do not agree, and I believe most people who work on this do not either. Research keeps finding biases in LLM judges: they favor a position in the prompt, longer answers, and outputs similar to their own. Every layer above still depends on people and on how well those people were aligned on the rubric. Experts are expensive, the golden set is slow to build, and it must be rebuilt for each new use case. So evaluating free text in production is still an open problem, and we have real work left to do.

### Access versus security

An LLM assistant is at its strongest when it is not limited to a few fixed functions. Give it access to your data, and a user can ask for a dashboard or an analysis across several databases, and the model writes the queries from nothing and runs them. That is the real potential.

It is also the main security concern. A rule in the prompt like "each user may see only their own data" is not a security control. Models sometimes ignore rules, and text written by a user (or hidden in a product review) can tell the model to ignore its instructions. This is prompt injection, and it has no complete defense today. If the model can run any query directly on the database, one successful injection can read other customers' data.

The safe design is to treat the model as untrusted and enforce access outside it:

- **Identity comes from the session.** The backend knows who is logged in. The model never supplies that value.
- **Narrow tools.** A function like `get_my_orders(date_range)` adds the user ID on the server. The model never sees SQL or a connection string.
- **Isolation in the data layer,** such as row-level security, so even a buggy tool cannot return another tenant's rows. I wrote about these patterns in [Multi-tenant pattern in SaaS platform](/blog/multi-tenant-pattern-in-saas-platform/).
- **Least privilege.** Read-only credentials, short-lived per-user tokens, no infrastructure access. The assistant should never do more than the user could do in the normal UI.
- **Confirmation outside the model** for refunds, deletions, and exports.

There are middle steps too: let the model write queries, but only against a read-only copy, through database views already scoped to the user, and with the query checked before it runs.

However, here is the trade. Every restriction that makes the assistant safer also takes away what makes it powerful. If we limit it to the functions we already built, like `get_my_orders`, we do not get the full potential of the LLM. It cannot answer the open questions across systems that users actually want. If we let it run free queries, we open security holes. I do not know how to find the right point on that line, and I have not seen anyone who does.

### Repeated output over time

Ask a model for a question for the same role and level, and you get nearly the same question every time, even with a high temperature. Models tuned to follow instructions converge on one "best" answer, and research on this shows that changing the sampling settings barely helps.

It gets harder when generation runs as a sequence. In one system, the goal was to build a question library slowly: generate five questions every few minutes, spread the load over time, with no hurry. But each run does not know what the earlier runs produced. You cannot put all previous questions in the context window, because the list keeps growing until it does not fit. And RAG over data that changes on every run is one of the hardest RAG setups, because each run adds to what the next one must search.

What helps, even if none of it is a full answer:

- Randomize dimensions the user does not control: question type, sub-topic from a fixed list, scenario.
- Track coverage instead of history. Keep a count of questions per sub-topic and level, and send the model only the gaps, which stays small however big the library gets.
- Store embeddings of past questions and reject a new one if it is too close to an existing one.

### Invented answers

The opposite problem: ask an assistant about leave days or salary policy, and it may return fluent text that appears in no company document. Even with RAG, the model fills gaps from general knowledge instead of saying it does not know. What helps: answer "no policy found" without calling the LLM when retrieval finds nothing relevant, ask for the source and the exact quote with each answer and check in code that the quote exists, and use a direct lookup when the answer is data. These reduce the problem. None of them makes a model reliably say "I don't know".

## Where the industry has no answer yet

These are not questions I personally failed to answer. As far as I can see, nobody has a real answer to them yet.

### Is my token usage reasonable?

A task uses a million tokens. Is that fine, or is something broken? There is no standard that says how many tokens a given kind of task should need. I raised this in [Rethinking the AI-Driven Development](/blog/rethinking-ai-driven-engineering-team/): teams estimate work in days or story points, but have nothing similar for tokens, so managers cannot tell productive use from waste.

We know how to reduce tokens: prompt caching, trimmed context, short structured outputs, and smaller models for simple steps. We can also find the usual waste, like agent loops, full history resent every turn, or tools that return huge payloads. What is missing is a way to know how far you are from a good solution before you start. We can tell that tokens can be reduced. We cannot tell when to stop.

### Input tokens versus output tokens

Most providers price output tokens higher than input tokens, often several times higher, though not all of them. So it looks simple: spend on input to save on output. It is not that simple.

It is already known that a very short or generic prompt gives a generic answer, and often a long one. To make the output more accurate and shorter, you expand the input: more details, more context, more examples, more rules. Sometimes that works. Sometimes the model ignores the extra lines, or did not need that context for this answer at all, and you just pay more for input with no gain.

It can also backfire. With a very long prompt or a long list of rules, I have seen the model drop or ignore parts of the input. The worst case is when it ignores the important rule and gives more priority to a less important one. So you pay more for input tokens and get a worse result, not a better one.

So input and output are related, but in a strange way that is not deterministic. Some cases are worth balancing toward a richer prompt, and some toward a smaller prompt that is cheaper by itself. There is no formula or known optimal way to find that balance for a given model, and it changes again with the temperature or the effort setting. You only find out by testing, which brings us back to evaluation.

### Which model should I use?

There is no formula that maps a task to a model. Parameter count does not settle it, because even inside one size tier there are many models, and a well-trained small model can beat a badly trained bigger one on a narrow task.

To be honest, I am tired of this question, and many people I talk to are tired too. New models come out every week, sometimes several in one week, from American and Chinese labs, open and closed, many of them close to each other in size. I know some models are better at some tasks than others. But in normal working life, nobody can say "a new model came out today, let's test it and find its strengths and weaknesses". A fair test needs a strict process, takes time, and costs money to run each new model. So most teams pick by common sense or trial and error.

Public benchmarks should help here, and I do not fully trust them. There is some truth in them: a large, strong model does score above a small one from the same family. But we all see models that score higher than others on public leaderboards and then feel weaker when you use them for real work. They are still strong, just not better. This is older than LLMs, and it happened with hardware benchmarks too. Some companies focus on scoring higher instead of building a better model. Benchmark questions also leak into training data, which inflates scores ([survey](https://arxiv.org/abs/2406.04244)), and popular leaderboards can be gamed by testing many private versions and publishing only the best ([The Leaderboard Illusion](https://arxiv.org/abs/2504.20879)). A benchmark is a way to measure. Once it becomes the goal, it stops measuring.

What I do today is not scientific. I follow some people who test new models as they come out, and I give every release a buffer of a few weeks, because some people will hype anything. If the hype is still there after that, I try the model on some of my tasks and check the output by hand: trial and error, checking the cost, checking the quality. Until the evaluation problem above is solved, I believe this will stay one of the biggest challenges for AI products.

### The strongest model is not the goal

Another common assumption is that if a model is better, we should use it everywhere. I totally disagree. If a task is small and does not need much power, why use a frontier model for it? If a model that costs $1 does the task, and a stronger one costs $20 and gives about the same result for this task, you pay 20 times more for nothing. That breaks the business and its margins. You end up serving an overpriced product, and people will stop using it later.

Some fields, like programming or image generation, do want a stronger model every time. However, for production systems that sell AI features, what matters more is a competitive price with competitive quality. As product engineers, we are less interested in one model that can solve everything, and more interested in the small model that is very good and very cheap for our specific problem.

So the real question is where the sweet spot is: the minimum price for the quality you need. Quality goes up with price, but not in a straight line, and not the same way for every task. For a simple task, a $1 model may give 99% accuracy, and moving to a $10 model gives 99.1%. That is not worth it. For a harder task, moving from a 1 cent model to a 2 cent model may double the quality. That is clearly worth it. And each price point is not one number but a range, because at the same price there are stronger and weaker models.

<figure>
<svg viewBox="0 0 640 440" role="img" aria-label="Illustration: quality against cost per task for a simple task and a harder task. The simple task reaches about 99 percent quality at low cost and then flattens. The harder task stays low and then jumps. Each line is a band, because models at the same price differ." style="width:100%;height:auto;font-family:var(--sans);font-size:14px">
<text x="70" y="16" style="fill:var(--ink)">Simple task: after the breaking point, 10x the cost buys almost nothing</text>
<g transform="translate(0,30)">
<g style="stroke:var(--line);stroke-width:1">
<line x1="70" y1="30" x2="610" y2="30"/><line x1="70" y1="117" x2="610" y2="117"/><line x1="70" y1="204" x2="610" y2="204"/><line x1="70" y1="291" x2="610" y2="291"/>
<line x1="70" y1="320" x2="610" y2="320" style="stroke:var(--muted)"/><line x1="70" y1="30" x2="70" y2="320" style="stroke:var(--muted)"/>
</g>
<g style="fill:var(--muted)">
<text x="60" y="34" text-anchor="end">100%</text><text x="60" y="121" text-anchor="end">70%</text><text x="60" y="208" text-anchor="end">40%</text><text x="60" y="295" text-anchor="end">10%</text>
<text x="70" y="340" text-anchor="middle">1 cent</text><text x="205" y="340" text-anchor="middle">10 cents</text><text x="340" y="340" text-anchor="middle">$1</text><text x="475" y="340" text-anchor="middle">$10</text><text x="610" y="340" text-anchor="end">$100</text>
<text x="340" y="362" text-anchor="middle">Cost per task (log scale)</text>
<text x="18" y="175" text-anchor="middle" transform="rotate(-90 18 175)">Output quality</text>
</g>
<polygon points="70,131.5 205,53.2 340,31.5 475,31.5 610,30.9 610,37.8 475,40.2 340,46 205,93.8 70,189.5" style="fill:var(--accent);opacity:0.22"/>
<polyline points="70,160.5 205,73.5 340,38.7 475,35.8 610,34.4" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>
<polygon points="70,259.1 205,218.5 340,111.2 475,59 610,47.4 610,82.2 475,105.4 340,180.8 205,276.5 70,293.9" style="fill:#c0703a;opacity:0.22"/>
<polyline points="70,276.5 205,247.5 340,146 475,82.2 610,64.8" style="fill:none;stroke:#c0703a;stroke-width:2.5;stroke-dasharray:7 4"/>
<circle cx="340" cy="38.7" r="5" style="fill:var(--accent)"/>
<text x="215" y="305" style="fill:#c0703a">Harder task: one price step can double quality</text>
</g>
<g transform="translate(70,432)" style="fill:var(--ink)">
<line x1="0" y1="-4" x2="24" y2="-4" style="stroke:var(--accent);stroke-width:2.5"/><text x="30" y="0">Simple task</text>
<line x1="140" y1="-4" x2="164" y2="-4" style="stroke:#c0703a;stroke-width:2.5;stroke-dasharray:7 4"/><text x="170" y="0">Harder task</text>
<text x="290" y="0" style="fill:var(--muted)">Band = models at the same price</text>
</g>
</svg>
<figcaption>An illustration of the idea, not measured data.</figcaption>
</figure>

Finding that point for your own task needs, again, a way to measure quality.

### Software factories

The software factory idea is very related to the same questions of quality and cost. The idea is a pipeline where LLM agents take a task through code, review, tests, and deployment, with metrics on top. It promises faster development and less friction in code review and deployment. I believe it is one of the next stages we will move to, but not necessarily in the shape that is presented today.

Why? Because most of what I see is about how to make the LLM do more and more of the work. Few people focus on the other factors: the cost, the dependencies it pulls in, and the code structure it leaves behind. Yes, development will be quicker. However, can we measure the quality, the cost, and the number of incidents of what the factory produces? I have not seen a convincing answer yet.

One thing I keep hearing, and I agree with it: an LLM can do 90% of the work right today. That is great, and 95% or 99% is even better. But the real issue is how we detect the rest. Until it is 100%, we still need manual review and manual evaluation, because we do not know which part is the wrong part. Software factories add verification steps, tests, and reviewer agents to push that percentage up, and that helps. Still, I am not sure yet how we can let the LLM run the whole cycle end to end.

Some products can accept that risk. If your product is not in a critical field, it may be fine that some of the code or structure comes out wrong and gets fixed later. In other fields, that percentage is critical. If something goes wrong, millions or billions of dollars can be lost, or lives can be at risk, and safety and security come first. There, even 1% wrong is not affordable. So before we trust a factory with the whole cycle, we need what this whole post keeps coming back to: a way to measure the quality of what it produces.

## What I take from this

The basics have good answers, and they share one pattern: start with the simplest tool, and add RAG, fine-tuning, or a bigger model only when measurements justify it. The problems with workarounds come down to one principle: do not ask the model to police itself. Put access control, grounding checks, and deduplication in code that the model cannot talk its way around.

The open problems are open for the same reason: we still cannot measure the quality of LLM output well. Token budgets, the input and output balance, model choice, production evaluation, and trusting a software factory end to end all wait on that. These are the questions I am taking into 2027. If you have answers to any of them, I would like to hear them.
