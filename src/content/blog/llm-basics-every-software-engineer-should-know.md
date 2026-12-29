---
title: 'RAG, MCP, and fine-tuning: the LLM basics every software engineer should know'
date: '2026-12-12'
section: ai
description: "The context window, RAG, MCP, fine-tuning, and when a small model is enough, explained in plain words for software engineers."
tags:
- AI
- English
- Programming
- Problem-Solving
---

In 2026, building with LLMs became normal engineering work. Adding RAG to a product, connecting an assistant to tools with MCP, or fine-tuning a small model are not research projects anymore. They have good, well-known answers, and I believe every software engineer should know them, even if AI is not your main field.

These are also the questions you will meet most when you work with LLMs or interview for a role that touches them. What is a context window? What is RAG, and will it fill the context? Why do we need MCP when we have APIs? When should you fine-tune? And do you need an LLM at all?

This post covers only the part with good answers. The harder part, like evaluating the output, security, and choosing a model, is in [The LLM challenges we are taking into 2027](/blog/the-llm-challenges-we-are-taking-into-2027/).

## The context window

An LLM does not remember anything between calls. Everything it knows about your task, it reads from the text you send it in that call: the instructions, the conversation so far, any documents, and its own answer as it writes it. The context window is the maximum amount of that text, measured in tokens (pieces of words, roughly three quarters of a word each in English).

Windows today are large, hundreds of thousands of tokens or more. However, large does not mean free. You pay for every token you send, a longer prompt is slower, and models can lose details buried in the middle of a long prompt. So more context is not always better context. A short, focused prompt often gives a better answer and a smaller bill.

## RAG

RAG (retrieval-augmented generation) is how you let a model answer from your own data without sending all of it. You store your documents in a searchable form. When a question comes, you search for the few pieces that are relevant, and you put only those pieces in the prompt with the question. The model then answers from that text.

The common worry is that RAG will fill the context window. It will not, if it is done right, because RAG exists exactly to avoid that:

- Split documents into small chunks (a few hundred tokens), along headings and paragraphs.
- Search with both keywords and meaning (vector search), rerank the results, and keep only the best few.
- Give the retrieved text a fixed budget, for example 3 to 4 thousand tokens.
- Filter by metadata (department, date, document type) before searching.

## MCP

MCP (Model Context Protocol) is a standard way to give an AI assistant tools: read a file, query a ticket system, call a service. A common question is why we need it when we already have APIs with good documentation.

The difference is who uses it. An API is made for a developer, who reads the docs once and writes the integration code. MCP is made for a model, which has to discover the tools and use them at runtime. An MCP server describes its own tools, with their inputs and purpose, in a form the model can read. Each service builds one server, each AI app builds one client, and they work together without a custom connector for every pair. Tool calls and errors use one message format, and remote servers share one optional authorization model based on OAuth 2.1.

MCP does not replace APIs. Most MCP servers are a thin layer over an existing API. Also, every tool description costs context, and too many tools make the model pick the wrong one. A few clear tools shaped around tasks work better than a copy of your whole API.

## Fine-tuning

Fine-tuning means training an existing model a bit more on your own examples, so it changes how it behaves. The rule I use: RAG is for knowledge, fine-tuning is for behavior. Fine-tuning is a poor way to teach facts, and facts change. It works well for style, output format, tone, and making a small model good at one narrow job.

Before reaching for it, try the cheaper steps in order:

1. A better prompt with a few examples.
2. RAG, if the problem is missing or changing knowledge.
3. Fine-tuning, only when prompting has stopped improving, the task is stable, and you have hundreds to thousands of good examples.

## LLM or a small model

Not every problem needs a full LLM. If the output is a label, a number, or a yes or no from well-defined inputs (ticket routing, fraud flags), a classic classifier is usually cheaper, faster, more predictable, and easier to explain. An LLM earns its place when the input is free text, the task needs language understanding or generation, or the requirements keep changing.

A rule of thumb we used at Microsoft: an LLM can do anything a small model can do. So if the question is "can machine learning solve this at all?", try an LLM first as a proof of concept. If the output is good, you can then train a small model on the LLM's labels to cut the cost. If the output is bad, you did not spend much time or effort, and you learned early that a small model is unlikely to solve it either.

There is also a middle option. Some models, like [Jev AI](https://jevai.net/), are built to read free text, even long text, but return only structured output for classification, scoring, and routing: a single number, a decision, true or false. They are much cheaper and faster than a normal LLM, and unlike a classic classifier they do not need a fixed set of inputs. Their limit is on the output side. One practice I saw: in a [software factory](/blog/the-llm-challenges-we-are-taking-into-2027/#software-factories) that uses many models, such a model chooses the model before the task starts. Instead of running a big model and burning tokens, you give the small one the task, the options, and the criteria, and it returns one value, the model to use.

## What I take from this

These topics share one pattern: start with the simplest tool, and add RAG, fine-tuning, or a bigger model only when measurements justify it. The word "measurements" is where the easy part ends, because measuring the quality of LLM output is still an open problem. I wrote about that and the other open ones in [The LLM challenges we are taking into 2027](/blog/the-llm-challenges-we-are-taking-into-2027/).
