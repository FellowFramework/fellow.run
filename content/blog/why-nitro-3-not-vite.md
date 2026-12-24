---
title: "Why Fellow Chose Nitro 3 and Not Vite: One Bun Process, No Node.js"
seoTitle: "Why Fellow Chose Nitro 3 and Not Vite"
description: "Fellow runs on Bun 1.5, Nitro 3, TypeScript 7.1 and PostgreSQL 19, with no Node.js and no Vite. Here is why: one process, one binary, and a stack an AI agent can actually hold in its head."
shortAnswer: "Fellow is a full-stack TypeScript framework on Bun 1.5, Nitro 3, TypeScript 7.1 and PostgreSQL 19. There is no Node.js process and no Vite, in development or in production. That is not an accident and it is not a grudge against Vite. Vite is excellent at what it does. It just solves a problem Fellow decided not to have: a Node-based front-end factory that produces files for some other server to host. Fellow wanted the opposite. One Bun process that builds, serves, renders and ships as a single ahead-of-time compiled binary. Nitro 3 is the server that fits inside that binary. Vite is the toolchain that would break it."
publishedAt: "2026-12-22"
updatedAt: "2026-12-24"
author: "Hermes Alves"
status: "engineering"
image: "/assets/img/blog/nitro-vs-vite-one-process.webp"
imageAlt: "A tangle of gray machines joined by knotted hoses on the left; on the right, a single solid block labeled One Process, with the Builder resting an arm on it and the Explorer between them."
imageCaption: "Many processes to reconcile, or one to understand."
socialImage: "/assets/img/blog/nitro-vs-vite-social.jpg"
tags: ["bun", "nitro", "vite", "typescript", "postgresql", "ai-agents", "architecture"]
faq:
  - q: "Does Fellow really run without Node.js?"
    a: "Yes. Fellow requires Bun 1.5.0 or newer and PostgreSQL 19 with a non-superuser role. There is no Node.js process in development or production, and packages ship as TypeScript that runs on Bun only."
  - q: "How do Vue 3 and React 19 work without Vite?"
    a: "Bun.build compiles the client bundles, Vue single-file components through @vue/compiler-sfc, and Nitro 3 serves the server with state-preserving HMR and opt-in SSR with hydration, all in one Bun process. The decision and its mechanics are recorded in ADR 0017."
  - q: "Is Vite a bad tool?"
    a: "No. Vite is an excellent dev server and front-end bundler. Fellow removed it because Bun and Nitro already covered everything Vite did for Fellow, and keeping it would have meant keeping Node.js, a second configuration surface and a second mental model for people and agents."
  - q: "What is Bun AoT and is it stable?"
    a: "Ahead-of-time compilation, bun build --compile --aot, compiles your application to native machine code. It is experimental in Bun 1.5 and became Fellow's default delivery profile in alpha.57, with measured gains in binary size, startup and memory. The production and JIT compiled profiles remain available."
  - q: "Which PostgreSQL version does Fellow need?"
    a: "PostgreSQL 19 is the recommended and tested default, with pgvector 0.8 or newer for vector search. Earlier versions that support FORCE ROW LEVEL SECURITY also work. The application role must not be a superuser."
---

## The question we keep getting

Every week someone reads the stack and asks the same thing, usually in this order:

"Wait, no Vite? How do Vue and React work then? And no Node at all?"

Fair questions. Most TypeScript frameworks today are, underneath, a Node process, a Vite dev server, a bundler configuration, a separate worker story and a deployment target that reassembles all of it. That stack works. It also means a human, or an AI coding agent, has to hold five tools, three config formats and two runtimes in mind before changing a single route.

Fellow was built for a different reader. Our primary user is a person working with a coding agent in the same codebase, often a person who has never shipped production software before. For that reader, every extra process is a place to get lost, every extra config file is a place for the agent to hallucinate, and every runtime boundary is a correction loop. So we made one decision early, wrote it down in [ADR 0017](/docs/adr/0017-bun-nitro-without-vite), and let it shape everything else:

**No Vite and no Node.js process, in development or production.**

## What Nitro 3 actually does for Fellow

Nitro is the server engine from the Nuxt ecosystem. In Fellow it is not a dependency we tolerate, it is the layer that turns your modules into a running server:

- **Routing and HTTP.** File-based routes, middleware, and a request pipeline built on standard `Request`/`Response`. Fellow enforces the contract on top: authentication, permissions, tenant isolation, validation of inputs and outputs.
- **Server rendering.** Vue 3 and React 19 pages over Inertia v3, with opt-in SSR and client hydration, served by the same process that serves the API.
- **Static assets.** Hashed client bundles under `/_fellow/`, served immutable, so visitors never get a stale copy.
- **Deployment presets.** The production output is a Nitro server you can run with Bun, or compile further, which is where Bun 1.5 changes the game.
- **In-process, always.** Fellow drives Nitro through `nitro/builder` inside the `fellow` Bun process. There is no Nitro CLI invocation, which means no `#!/usr/bin/env node` shebang is ever executed. That detail sounds small. It is the whole point.

Nitro 3 has been stable since December 23, 2026, the day after this article first came out. It is versioned by date, so Fellow pins the exact version it was tested with (`nitro@3.0.26122300`), as the [dependencies page](/docs/dependencies) explains, and isolates it behind `@fellowframework/core/nitro`, so a breaking change upstream touches one file, not your application. Every dependency in Fellow has a documented reason and a documented exit path. Nitro's exit path is honest too: the pipeline speaks `Request`/`Response`, so any server that speaks that standard could take its place.

## So how do Vue and React build without Vite?

<figure>
<img src="/assets/img/blog/nitro-vs-vite-inside-bun.webp" alt="Cutaway of a single block with four chambers labeled Build, Serve, Render and Ship, joined by one continuous ribbon, with the two Fellow characters on either side." width="1600" height="900" loading="lazy" decoding="async">
<figcaption>Build, serve, render and ship happen inside the same Bun process. Nothing is handed over to another runtime.</figcaption>
</figure>

With Bun itself. The package `@fellowframework/build` owns the toolchain, and everything runs inside the one Bun process:

- **Client bundles** come from a single `Bun.build`, with code splitting and hashed names. Vue single-file components compile through `@vue/compiler-sfc` in a Bun plugin. React `.tsx` just works.
- **The dev server** is Nitro's dev server plus a Fellow module server, with state-preserving HMR. You edit a Vue template, the state survives, no second process wakes up.
- **The page map** is generated code, one lazy import per page, instead of Vite's `import.meta.glob`. Generated code is something an agent can read, diff and verify. Magic imports are not.
- **Type checking** is TypeScript 7.1, run through `bun check` by default, over every file: routes, services, composables and the generated client. The same TypeScript powers the type intelligence agents use to inspect your project, so the human and the agent are literally reading the same types.

Nothing here is a reimplementation of Vite for sport. Bun and Nitro already covered everything Vite did for Fellow: the SFC pipeline, CSS, the client build, server rendering, HMR and the dev server. Keeping Vite after that would have meant keeping Node, a second config surface and a second mental model, in exchange for nothing.

## The payoff: Bun 1.5 AoT as the default delivery

<figure>
<img src="/assets/img/blog/nitro-vs-vite-aot-size.webp" alt="The Explorer strains to push a large gray block marked 155 MB while the Builder holds up an amber block marked 80 MB, about half its volume." width="1600" height="900" loading="lazy" decoding="async">
<figcaption>The same example application: a 155 MB JIT executable and an 80 MB ahead-of-time one.</figcaption>
</figure>

This is where the stack stops being a preference and becomes a measurable advantage.

Since Fellow `1.0.0-alpha.57`, `fellow build` defaults to the ahead-of-time profile: `bun build --compile --aot`. Your whole application, Nitro server included, compiles to native machine code in `.output/aot/`, with the public assets next to it. On our example application, Bun 1.5.0 on linux-x64, measured and published in the [deployment docs](/docs/deployment):

| Metric | JIT binary | AoT binary |
| --- | --- | --- |
| Executable size | 155 MB | **80 MB** |
| Startup | 155 ms | **116 ms** |
| Memory after load | 98 MB | **60 MB** |
| Throughput | baseline | about 4 to 6% lower |

We publish the throughput number too, because honesty is part of the product. AoT in Bun 1.5 is experimental, it builds only for the platform it runs on, and the gains are memory, startup and size, not raw speed. For the small and medium public-sector and SaaS applications Fellow targets, half the binary and 39% less memory is the difference between a comfortable small server and an uncomfortable one.

Try doing that with a Node plus Vite stack. You would ship a runtime, a `node_modules` tree, a build output directory and a process manager, and call it deployment. Fellow ships one executable and a folder of static assets.

## Why PostgreSQL 19 completes the picture

<figure>
<img src="/assets/img/blog/nitro-vs-vite-one-database.webp" alt="One database tower with rings labeled Queues, Cache, Workflows and Vectors, and in front of it cyan, amber and coral spheres kept in separate compartments." width="1600" height="900" loading="lazy" decoding="async">
<figcaption>One database does the work of four services, and row-level security keeps each tenant in its own compartment.</figcaption>
</figure>

One process is only half the simplification. The other half is one database doing the work that usually needs four services.

Fellow targets **PostgreSQL 19** as the recommended default, with a non-superuser role, and enforces tenant isolation twice: explicit scoping in queries, plus `FORCE ROW LEVEL SECURITY` in the database itself. Queues, durable workflows, schedules, cache, rate limits and real-time channels are rows in PostgreSQL, transactional with your data. There is no Redis, Valkey or KiviDB to operate, no broker to lose messages in, no separate vector database: `pgvector` on PostgreSQL 19 gives embeddings and HNSW search under the same row-level security as your business tables. The driver is Bun's built-in `Bun.SQL`. Zero external database drivers.

Earlier PostgreSQL versions with `FORCE ROW LEVEL SECURITY` also work, and we document that. But the reference stack is 19, tested in CI, because a framework for agents should have exactly one blessed answer to "which database version?", not a matrix.

## What we gave up, honestly

A stack decision with no costs is marketing. Here are ours:

- **Node-only native addons may not run on Bun.** Most standard npm packages work. Some do not. If your application depends on one, Fellow is not for you yet.
- **Nitro's Bun builder is still experimental.** Nitro 3 itself is stable, but the part that bundles with Bun carries that label. We pin one exact version, isolate it and test against it.
- **AoT is experimental in Bun 1.5.** The production and JIT compiled profiles remain first-class options for cross-compilation, dynamic imports such as OpenTelemetry, or plain caution.
- **Fellow itself is beta.** The [public contract](/docs/versioning) is frozen since `1.0.0-beta.1` and 1.0 is targeted for March 13, 2027. A measurement with real agents, a module by an external author and a security review are still to do.

We accept those costs because the alternative cost is worse for our reader: a stack so wide that neither the person nor their agent can see all of it at once.

## The real reason: agents read stacks, not features

<figure>
<img src="/assets/img/blog/nitro-vs-vite-agent-stack.webp" alt="A gray maze on the left; on the right, a stack of four slabs labeled PostgreSQL 19, TypeScript 7.1, Nitro 3 and Bun 1.5, which the Explorer takes in at a glance." width="1600" height="900" loading="lazy" decoding="async">
<figcaption>A maze has to be explored on every task. A short stack fits in the context window, and in your head.</figcaption>
</figure>

Here is the argument underneath all the others.

An AI coding agent does not experience your framework as a feature list. It experiences it as context: files to read, configs to reconcile, processes to start, errors to interpret. Every tool you add taxes that context and multiplies the ways a change can go wrong. Fellow's bet is that the winning framework for the agent era is the one with the fewest moving parts that still ships real software: one runtime, one server, one database, one binary, contracts the machine can check, and human approval where the risk is real.

Bun 1.5. Nitro 3. TypeScript 7.1. PostgreSQL 19. No Node. No Vite. Not because those tools are bad, but because Fellow decided which problem it exists to solve, and then refused to carry the tools for the other one.

**What do you think?** Is one Bun process a liberation or a limitation for your team? Tell us in the comments, or come read the code: [Fellow on GitHub](https://github.com/FellowFramework/fellow) and the [documentation](/docs).

```bash
bunx @fellowframework/cli new my-app --template saas
cd my-app && bun install
cp .env.example .env   # point DATABASE_URL at your PostgreSQL
bun fellow migrate && bun fellow dev
```
