---
title: 'Code structure when AI writes most of the code: what still earns its keep'
date: '2026-11-28'
section: ai
description: >-
  AI writes more of our code now, so people ask if old practices still matter. DRY,
  monorepos, layers, and the rest here are examples of that review, not a full map
  of software engineering. Priorities shift. Consistency still matters most.
tags:
- AI
- English
- Programming
- Design-Principles
- General
---

I keep hearing a strong claim lately: AI agents will write most of the code, so the practices we learned for human readability can go. Short functions, DRY, layers, standards, comments, all of that was for humans. Let the model manage the codebase in whatever way is easiest for it.

I do not buy that as a realistic vision. Not for today, and not as the default I want teams to plan around.

I want to put you on the same page first. The real question is not “does AI write code.” The question is who still has to live with the code. And that answer is different from company to company.

Some teams still do most of the work by hand. Humans write, humans read, AI is light or optional. Some teams are just starting to shift. Here I mainly mean AI **coding**, not full **development**. The model helps generate and edit source. People still own the problem, the design, the trade-offs, and what happens after merge. Some teams move very fast and try to catch whatever is latest. Agents chain work back to back, and the human mainly reviews. Some companies already push further: they build what people call an AI software-factory style workflow, with minimum human action in the loop, from ticket movement to coding toward deployment. That case is real. However I treat it as the extreme end, not the default everywhere.

My belief sits in the middle. We are moving to a world where we still read code. We will read much less. That is already a big change. What I reject is jumping from “less reading” to “nobody reads, so every old practice dies.”

That extreme view has a cost. If humans almost never open the code, the only way to understand it or refine it is to ask another AI. You get locked into a loop. Also, for a lot of high-level architecture work, I would only really rely on frontier models. That is not every model, every team, every day.

There is another reason to stay strict. LLMs already learned from our codebases, from human code, in languages and frameworks that were designed for human writers and readers. Many languages today still target that. So for now, and for a while, they will keep writing in that shape. A future where agents ship through some non-code button that was never designed for humans is not today. I do not want to redesign all of our practice around a vision that is not how these systems actually work yet.

So the line for this essay is simple. Do not throw away readability and structure practice because “AI will own the code.” Expect less human reading, more agent writing, and still human ownership of review and architecture judgment, inside human-shaped languages.

One more thing before the examples. When I mention DRY, monorepo versus polyrepo, layered architecture, comments, and the rest, I am not trying to cover every practice in architecture and software engineering. That would take a long time, and a real evaluation of each one needs practical work: try it with agents, see how they behave with it and without it, not only a theoretical debate. What I mention here are examples of the kind of review I mean. Do we still need this practice or not? What changes when AI is in the loop? Keep that frame while you read.

## Literal code quality

Now the line-by-line stuff. Names, length, duplication, standards, comments. Not layers yet. Not microservices yet.

I do not think we throw this whole layer away. I also do not think every old rule survives for the same reason it used to. For each one I ask roughly the same questions: does this help the business, does it make AI coding better, does it burn less tokens or create less mess later. Every standard has a benefit and a trade-off. You cannot say all standards are useless. You also cannot say all of them are useful. Before AI, different projects already picked standards based on their needs. That part did not change.

### DRY

Don’t Repeat Yourself is one I believe we still need.

If the same behavior lives in ten places, changing it later means asking the agent to find every copy, or hoping it notices. If the logic lives in one place, you adjust that place and the change shows up across the base. In the long run that gives better quality for humans and for agents. DRY is not only a human readability trick. It is a change surface.

I am aware of the other side. Putting the behavior in one place and making everything else reference it can make navigation a bit harder for AI. The agent has to jump to that shared place instead of reading the full logic locally. There is also the classic risk: if you extract the wrong shared abstraction, every caller inherits a bad shape. So there is a trade-off. Either you centralize and pay a little navigation cost (and you must extract the right thing), or you duplicate and force the agent to scan the codebase every time to find where that behavior lives and update it accordingly. For me, the second cost is worse in the long run, as long as the shared place is a real shared behavior, not a forced one.

YAGNI and similar principles still have their own useful cases. I am not saying every Clean Code slogan is sacred. I am saying some of them still earn money and stability when agents touch the same logic again and again.

### Code standards

Quality is also the standard itself.

If you have a clear standard, whatever that standard is, the product and the AI can deliver something more unified and clean. If you do not have one, the AI invents one. Then it invents another. You end up with some APIs following one pattern and other APIs following another. Even when everything converges on one invented pattern, that pattern may not fit your business case.

So you need a standard way, and rules that are defined well enough for line-to-line code, so the agents follow the same shape. The standard is not “because Clean Code said so.” The standard is so the system stays coherent while many writers, human or agent, touch it.

### Naming, short functions, and the dependency tree

On naming I am not fully sure where the hard line sits. However I believe a clean naming style, plus a clean structure around it, makes the code easier to re-enter. When an agent comes back later to read and modify, it understands the logic faster. That is not only for the next human. It is for the next pass of the same kind of tool.

Also, these models are trained on real data, mainly real English and other natural languages, plus a lot of human-written code that already used meaningful names. So a variable with a meaningful name is easier for the AI to understand, and easier for us as humans too if we need to check the codebase.

Short functions and short classes still help. They make DRY easier to see and apply. Splitting across files has the same old upside for humans.

There is a tension with agents. In my use, hopping across many files, resolving imports, and deciding which imports matter costs them. Useless imports, noisy imports, or a messy dependency tree make that worse.

So the critical part, for me, is not “split forever.” It is deliver a clean dependency tree that an agent can navigate without drowning. Remove unused imports. Remove duplicate imports. Group imports. These practices already exist in good codebases. Not everyone applies them. Under AI coding, applying them matters more, because navigation cost and import noise become real failure modes.

### Comments

Current AI loves adding comments. Many comments. Often unnecessary ones.

More inline comments means more context to read, more tokens, and sometimes noise for the next AI pass. I believe strong constraints on comments *inside the code* help us. I am not saying never leave a short note for a non-obvious invariant. I am saying do not narrate every few lines.

What I am talking about here is comments between lines of code, and comments inside the code itself. I believe the code should explain itself. Variable names, function names, and the rest should be clear enough that you do not need a line comment to understand what is happening. Fewer comments inside the file. Clearer names instead.

On one side, many language ecosystems still push heavy documentation rules. A function with three parameters must describe each parameter on its own line, plus the behavior, and so on. On the other side, there is the older idea that code should explain itself. You should not need a comment to understand what the code is doing. The readable code is the documentation of behavior.

Heavy comments create their own bugs. The comment says one thing and the code does another. A follow-up changes the code and leaves the comment. In most cases I have seen, comments go outdated. Rules that force a comment before every if, or a full essay at the top of every class and file, complicate the work and raise cost on both the human side and the AI side.

That does not mean business context should disappear. I believe there should be a separate folder or path for the business vision and the business decisions. Something like ADRs, or another way of documenting why we built this service like that and what the motivation was. That material should live next to the project as documentation, not sprinkled inside the code itself.

So for comments inside the code, my lean is clear: constrain them hard. Prefer code that carries its meaning. Put the why and the product decisions in a dedicated place. Do not pay token and drift cost for narration between every few lines.

## Structure inside the service

Now structure. How we separate responsibility, layers inside a service, database connection management, injection, and the relations between classes.

I still believe most of this should be based on your case. These practices should be reviewed against real conditions, including across languages, and we should look at how AI behaves with them and without them. Not a religion. A review.

SOLID is one common way to control relations between classes. Some of its ideas, and nearby patterns, can be debated under AI coding: are they still needed the same way.

For me, the ones that protect independence still earn their keep. Dependency inversion. Interface segregation. Depend on an interface, not on a concrete implementation. The point is that different parts of the code do not drag each other around. When an agent changes one side, the other side has a stable face to talk to.

I have read people claim that AI loves interfaces. I am not sure that is a hard fact. I have worked both sides: C# with explicit interfaces, and Python without that same interface surface. For me it is still an opinion, not a lab result: interfaces (or a clear contract face) make reviews and agent passes easier, because the model can see what another class or service provides in a few lines, instead of scanning the whole codebase to understand what that side is doing.

Singleton is in the debate pile for many people. I prefer to keep it where it fits. Factory and adapter I mention mainly as examples of nearby patterns, not as a strong claim that they are dead. I still believe they are good when they fit. When I think about most of the patterns I already used in practice, most of them are still needed even after AI.

### Stability and tests

Independence is not only a clean diagram. One of the things that makes it real is stability.

As AI keeps changing code, stability becomes more and more critical. That pushes us toward more tests, of more kinds: unit, integration, end-to-end, and the rest. I believe right now testing itself, and the practices that make code more testable, became more and more important.

Those tests are not all the same. Unit tests can stay more flexible. Integration and end-to-end tests, for the most part, should not move much after a feature is released. They are the fixed picture of what we shipped. If the business contract itself changes, humans update those tests on purpose. What I do not want is an agent quietly rewriting expected behavior because the implementation drifted.

So if we need more tests, the code itself has to be more testable. A failing test should point to the issue. A test should state the real goal. It should be readable for the developer and for the AI.

Here is the split I care about. We already have business motivation and a business plan on one side, and a codebase on the other. The better higher-level test is the one that checks the code against the business, not against the shape of the code. I keep seeing tests where people mainly test the code itself, not the business. That is fine for unit tests and similar low-level checks. On higher-level tests like integration and end-to-end, the test should be aware of the business verdict. The motivation and the goal of those tests should come from the business, not from how the code happens to be structured.

On business behavior I am strict. Business tests and expected business behavior should be hard coded. Mainly that lives in integration and end-to-end tests. The AI should not be allowed to change the expected behavior without human review and approval. Agents can rewrite implementation. They do not get to quietly rewrite what “correct” means.

## Architecture

Now the bigger shape: microservices, layered systems, onion, and similar cuts that bound blast radius. I also include clear service faces like SDKs or published contracts here, not because an SDK is the same kind of architecture as a microservice, but because it gives the agent a bounded entry point instead of a tour of the whole tree.

From my point of view these are still needed. The simple reason is blast radius. You do not want an agent to handle a huge system for just a small change. If a small part of the business has a clear scope, and the expected behavior is documented well, the agent can work inside that box. Microservices and similar cuts help that. Onion and other bounded shapes help that too. SDKs and contracts help as the face between services.

### Layered architecture

I have read people say layered architecture is where AI performs worst. That is their claim, not a result I measured myself. Their story is navigation. The agent opens a controller and only sees a thin slice of context. Then it jumps to the service layer, managers, utilities. Then maybe the database layer. It grabs pieces from many places before it understands what happened. Too many hops. Too little local context.

I do not dismiss layered systems for that reason alone. Some products cannot just leave this shape. Many languages and frameworks were designed for human readability, and their common practice is still separate folders, controllers with known names on known paths, services beside them, data access below. For now, a lot of that world will stay as it was. The agent has to work inside human-shaped frameworks, not the other way around.

### Feature-first breakdown

There is another option: cut the system by feature first (sometimes called a vertical slice), not by layer first. In Flutter, people often label a nearby setup “clean architecture,” and that name usually also means data / domain / presentation layers. Elsewhere the same idea has other names. The useful part for this essay is not the Flutter label. It is feature-first: one business slice as the main folder map.

I believe this will become more and more popular under AI coding. When the codebase is cut by feature, navigation gets easier. An agent can adjust one feature with less risk of impacting other features. Layers can still exist inside a feature if you need them. The first cut of the map is the business slice, not “all controllers in one folder, all services in another.”

### Why known architecture still helps

There is another practical reason to keep using existing architecture methods: a common, known standard that you can force the AI to use.

These models were already trained on millions of lines from real codebases. If you say up front, we use this pattern, do this pattern, the agent does not have to invent a shape every time it adds a feature. That alone makes it more productive inside your repo.

Also, when the pattern is written down as an instruction, you can point at it directly. That is faster than letting the agent read the whole repository to discover what people meant, or invent a new pattern on the side.

I still believe that in the near future many of these patterns will keep being reshaped with agents in mind first: easier for a model to navigate, change, and verify, even when that is not the most pleasant shape for a human reader. That is a belief about direction, not a timetable. It does not kill architecture. It changes who the architecture is optimized for first.

## Engineering practice outside the code

Engineering practice here is everything around the code, not the code itself. Repo layout. How tickets move. When something is allowed to ship. The agreements teams usually keep in people’s heads.

### Monorepo, modular monorepo, and polyrepo

For current agentic AI, context has to stay limited. I do not mainly mean “more context always makes the answer wrong.” I mean many tasks do not need the whole tree. If the agent still loads a huge monorepo for a tiny change, you pay high cost, and you often get worse focus: more hallucination, edits in the wrong place, and noise from files that were never relevant.

That is why breaking a big monorepo into a polyrepo setup, each repo for a smaller project, feels beneficial to me under agents. I have practiced both sides: a modular monorepo with everything in one place, and services living in different repos.

In the large single-repo case I used, the monorepo was not very well sculpted. I noticed changes that should not have landed. I could not measure the cost carefully. Still, as the repo grew, I saw more hallucination and worse output quality. That is my experience, not a paper with numbers. I have also read the other verdict: teams with a well sculpted monorepo, clear boundaries inside it, and good search or sparse checkout, report better results with agents. So I am not saying polyrepo always wins. I am saying an unstructured giant tree is a bad fit for tiny agent tasks.

The other side is simpler for many tasks. If a task does not need other projects, the agent can just work on this project and not fetch anything else. When work is cross-repo, you can raise the level: ask the agent to check the other repos, or split the prompt by repo.

I know the trade-off. A polyrepo makes navigation harder, especially around shared SDKs and files that cross boundaries. Even with that, keeping one feature in one repo often feels more practical for agents, and cheaper on context, than forcing every change through a huge tree that was never carved for them.

I also believe different services should expose a clear interface for AI and agents to scan and deal with. Something the agent can read to know what that service provides, without navigating through the implementation itself. That makes cross-repo work cheaper, because the contract is the entry point, not a tour of the whole tree.

### Written workflow, tickets, and software-factory style paths

The other practice is how development work itself moves.

Most teams use a ticketing system: Jira, ClickUp, Linear, or something like them. Each tool has its own states. When a ticket moves, when it is ready to release, what “done” means. Most teams treat that like common logic or some agreement. They talk it in syncs and other conversations. They rarely write it down.

If you decide to use AI and automate moving tickets, and you want agents in the path from development to deployment, those steps need a very clear definition. Vague agreement is not enough.

One thing I really like here is what people call a software factory, or a software-factory style workflow. I do not mean one branded product. I mean turning habits into a written document and a written workflow. You write a very specific path. You add every detail you need. There is less randomization. You add the validations you need. Work can move from backlog, after the business definition, into a to-do list, and forward until the end state of the workflow, with less guessing.

The cool part, for me, goes further than eliminating guessing. The whole goal of that style is to minimize human action on work that does not need a human. When someone does something on a regular basis, ask: why does this need a human? Why can we not automate it? Should we try to automate it? Then write down what we actually do, so the next step can be automation instead of another sync about the same steps.

With that written path, tracking bugs, releases, and what actually shipped becomes easier, for humans and for the automation sitting on top of the board.

### README

You also need a good README. Some people ignored that before. Under agents it is key. As long as humans and models still enter the repo cold, the README is how both of them learn what this thing is, how to run it, and where the boundaries are. Documentation was already important. It became more important.

We already highlighted two related needs. One is a clear interface for a service, so an agent coming from another service can read that contract instead of reading the implementation. The other is business documentation and business motivation for each service, the why and the decisions, living outside the code. The README, for me, becomes the combination of those two, or at least the place that points to them. It can hold the short version, and it should reference the interface docs, the ADRs, and the other files that carry the full picture. Cold entry starts at the README, then follows those links.

## Verification and ownership

The idea here is two parts.

First, ownership. Each service should have an owner, a clear human (or role) responsible for that service.

Second, a written process for which changes must go back to that person for owner review, and which changes are fine to skip owner review, or to get approval from someone else.

That practice already existed before AI. Someone owns the service. If your change is not big or critical, it can be fine to get approval elsewhere. For example, an engineering manager should review architectural change. Localization or a small fix may be fine for a senior or mid-level engineer to check and approve. Package upgrades with a vendor bot are the same family of decision: teams already had to decide what the bot was allowed to merge alone.

Package upgrades, localization tweaks, adding a status code on a payments service, or a small config change that does not reshape the system: these are only examples from what I have seen. They are not the rulebook. The rulebook is the ownership map: who owns the service, which classes of change need that owner, which can skip, and who else is allowed to approve the soft cases.

Under agentic coding this becomes more urgent. If every agent diff requires the owner, you get no leverage. If nothing requires the owner, you get silent behavior change. Some owners still configure the repo so nothing merges without them. Others say: fine on the small stuff, but architecture or behavioral change needs my approval. Write that down. Do not leave it as tribal knowledge.

## Consistency over the codebase

One more point, and for me it is the most critical: consistency over the codebase.

Some people, while they are working, discover that hey, this will work better for AI. Then they write the next feature with the new pattern and keep the old code with the old pattern. For me that becomes very confusing, both for AI and for humans. Having a double standard makes things more complex, not easier. The AI itself will not know which pattern to follow when it writes new code.

If you want a better pattern, move the codebase toward it. Do not run two religions in one repo.

That used to sound expensive. Right now, especially in the early stages, refactoring with AI became very easy. Especially if you are using integration tests and end-to-end tests, written and handled carefully. Then the fear of breaking things during refactor or extension becomes very low.

So AI does not erase the old practices. In several places it just highlights why some of them mattered. Not all of them. Some of them, practically. Standards you actually enforce. Tests that lock behavior. And one pattern across the tree instead of a new fashion every sprint.

## What stayed, what shifted

Most of what I talked about here is not a new religion invented for AI. It is what we already knew as safe software practice: say what the system should do, what the service is, why we did this or that.

What changes is priority. Some practices get more weight or less weight based on how agents deal with them. Strict habits like one-class-per-file, or cutting the whole system only by layers, matter less as the main map. Documentation mattered before. It matters more now. Known architecture still helps because models already trained on it, and because you can force one shape instead of letting the agent invent a new one every time.

Architecture, standards, tests, written workflows, ownership maps, and consistency stay. The question is no longer only “did Clean Code say so.” The question is whether the practice helps the business, helps the agent, and keeps ownership real. And again: the named practices in this essay are examples of that review, not a complete checklist of the field.
