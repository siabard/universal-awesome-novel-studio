# Awesome Novel Studio — Universal Agent Edition (unofficial port)

English | [한국어](README_KO.md)

A **converter that lets the AI web novel writing harness [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio) (v1.1.0, Apache-2.0) run with the same results on agent hosts other than Claude Code** (Pi, Oh My Pi and others). This is not the original author's project. It does not modify the original: conversion rules turn it into a host-neutral canonical source, which is then installed into a novel directory.

> The harness itself (skills, agent prompts) and the user documentation (tutorial, host guides) are in **Korean**, like the original. The harness targets Korean web novel platforms.

## What it does

- **Keeps the original methodology unchanged.** The 18 specialist agents, 10 skills, 16-axis polishing (12 diagnostic axes + 4 ALIVE axes), verdict gates (PASS / REWRITE / REVISE) and output layout (`design/`, `episode/`, `revision/`, `novel-config.md`) are the same as the original. Only Claude Code specific expressions change: the plugin path variable, sub-agent and team tool calls, tool names.
- **Adapts only how it runs to each host.** If the host can run sub-agents in parallel it renders L2, sequentially L1, and with no sub-agents L0 (one agent plays each role in turn). At every level, roles pass information only through files under `_workspace/`. When the level is lower than the original's, the harness says so at run time.
- **All commands use the `ns-` prefix.** `/ns-propose`, `/ns-create EP001-EP005`, `/ns-polish`, and so on.
- **Follows upstream updates.** The original is a read-only git submodule. When it is updated, the conversion (`ns port`) is run again, and it fails if it would miss an upstream change.
- **AI smell removal before polishing (`/ns-smell`, 0.2.0 extension).** Diagnoses and removes 30 habits of AI-written prose (vocabulary and clichés, sentence structure, tone, punctuation) from a manuscript. It is a command the original does not have, so the original commands behave as before. Supported hosts: Pi and Oh My Pi. [AI smell removal guide (Korean)](docs/smell.md)

## Supported hosts

| Host | Tier | Default level | Max level | Verified | AI smell removal (`/ns-smell`) | Guide (Korean) |
|---|---|---|---|---|---|---|
| Claude Code (`claude-code`) | Tier 1 | L2 | L2 | 5 episodes end to end, compared with the original harness | Not supported (installed only) | [claude-code.md](docs/hosts/claude-code.md) |
| Pi (`pi`) | Tier 1 | L0 | L2 | 5 episodes end to end at L0 and at L2 | Supported: 5 episodes end to end at L0 | [pi.md](docs/hosts/pi.md) |
| Oh My Pi (`oh-my-pi`) | Tier 2 | L0 | L2 | Reduced run (planning + 1 episode written and polished) | Supported: 5 episodes end to end at L0 and at L2 | [oh-my-pi.md](docs/hosts/oh-my-pi.md) |
| Antigravity (`antigravity`) | Tier 2 | L2 | L2 | Reduced run | Not verified (installed only) | none ([host comparison](docs/hosts/README.md)) |
| Generic (`generic`) | Tier 3 | L0 | L0 | Not guaranteed | Not verified (installed only) | none ([host comparison](docs/hosts/README.md)) |

Generic is a general install for other agents that read `AGENTS.md` and `.agents/skills/` (OpenCode etc.). The Oh My Pi default level is L0 from 0.2.0 (L2 in 0.1.0; choose it with `--level L2`, and existing installs keep their recorded level on `update`). Test records: [v0.1.0 smoke results](specs/archive/2026-11-20-universal/audit/smoke-results.md) and [smell smoke results](specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md).

## Quick start

You need Node.js 22.18 or later, the host you want to use (e.g. Pi), and **a copy of this repository** (get it the way whoever distributed it tells you). Installing needs neither `npm install` nor the submodule.

```sh
NS=~/tools/awesome-novel-studio                  # path to your copy of this repository
D=~/novels/my-novel                              # novel directory (outside this repository)
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
cd "$D" && pi                                    # trust the project, then start with /ns-propose
```

New users should follow the [5-episode mini novel tutorial (Pi, Korean)](docs/tutorial/mini-novel-5ep.md). Update, remove, switch host:

```sh
node "$NS/tools/ns.ts" update --target "$D"        # files you edited are kept; new versions go to .new
node "$NS/tools/ns.ts" uninstall --target "$D"     # removes installed files only, never your manuscript
node "$NS/tools/ns.ts" install --host claude-code --target "$D" --switch-host
node "$NS/tools/ns.ts" hosts                       # supported hosts and default levels
```

To move a novel installed with 0.1.0 to 0.2.0, see the [upgrade guide (Korean)](docs/upgrade.md).

The CLI prints its messages in Korean.

## Original commands and `ns-` commands

| Original | This harness | What it does |
|---|---|---|
| `/propose` | `/ns-propose` | Three differentiated proposals from genre, platform and concept; writes the chosen one up |
| `/design` | `/ns-design` | Big and small design together, or routes a design request to the right skill |
| `/design-big` | `/ns-design-big` | Big design: bootstrap, character sheet, plot hook guide, `novel-config.md` |
| `/design-small` | `/ns-design-small` | Small design: detailed character sheet and plot hook guide per 25 episodes |
| `/bootstrap` | `/ns-bootstrap` | Bootstrap document only |
| `/character` | `/ns-character` | Character sheet only |
| `/plot-hook` | `/ns-plot-hook` | Plot hook guide only |
| `/create` | `/ns-create` | Writes episodes (`/ns-create EP001-EP005`) |
| `/polish` | `/ns-polish` | 16-axis polishing (`/ns-polish start`, `/ns-polish EP003`) |
| `/rewrite` | `/ns-rewrite` | Rewrites episodes after design changes |
| `/lint` | `/ns-lint` | Alias of `/ns-polish` |
| `/revise` | `/ns-revise` | Alias of `/ns-rewrite` |

The original plugin also accepted the `/novel-studio:propose` form.

### Extension commands (not in the original)

| This harness | What it does |
|---|---|
| `/ns-smell` | AI smell diagnosis and rewrite before polishing (`/ns-smell EP001-EP005`, diagnosis only with `--report`, redo a finished episode with `--redo`). Supported hosts: Pi, Oh My Pi. [Guide (Korean)](docs/smell.md) |

Recommended order: `/ns-propose` -> `/ns-design-big` -> (review `novel-config.md`, fill in `WRITING_RULES.md`) -> `/ns-design-small` -> `/ns-create` -> (optional) `/ns-smell` -> `/ns-polish`.

## Moving from the original Claude plugin

- **Installation**: instead of the plugin marketplace, install into each novel directory with `node "$NS/tools/ns.ts" install --host claude-code --target <novel directory>`. The harness version is pinned per novel directory, so it does not change in the middle of a serial.
- **Command names** get the `ns-` prefix (table above).
- **Writing rules**: new novels use `WRITING_RULES.md`. If an existing `CLAUDE.md` already holds writing rules, the installer does not create `WRITING_RULES.md` and reads `CLAUDE.md` read-only (it only adds a marker block).
- **Outputs** keep the original paths and formats, so you can continue an existing novel. This harness additionally records hand-offs between roles (`_workspace/_status/`, `_handoff/`, `_replies/`).
- Details: [Claude Code guide, section 7 (Korean)](docs/hosts/claude-code.md#7-원본-하네스claude-플러그인에서-옮겨-올-때)

## Repository layout

```
upstream/awesome-novel-studio/   original (git submodule, read-only, never edited)
port/                            conversion definitions: rules/, transforms/, overlays/, command list, lock
core/                            conversion output = host-neutral canonical source (agents/, skills/); generated by ns port only
protocol/                        host-neutral run-time conventions (capability levels, invocation blocks, blackboard, research fallback)
hosts/                           host adapters (claude-code, pi, oh-my-pi, antigravity, generic)
extensions/                      hand-written extensions not in the original (smell skill, 2 roles, AI smell catalog, registry, PROVENANCE.md); not generated by ns port
templates/                       install templates (AGENTS.md block, WRITING_RULES.md, render fragments)
tools/                           ns CLI (TypeScript, zero runtime dependencies) and tests
examples/mini-novel/             5-episode golden project, baseline, tutorial example
docs/                            tutorial, host guides, upstream update procedure, smoke checklists
specs/                           charters (mission, tech_stack, roadmap, ADR, phase specs, audit records): in-progress features in features/<feature>/, finished ones in archive/
```

Data flow: `upstream/` --(`ns port`)--> `core/` --(`ns install --host <h>`, together with `extensions/`)--> `<novel directory>/.novel-studio/`

## Following upstream updates

When the original is updated, the maintainer moves the submodule to the new commit and runs `ns port` again. If a changed upstream section no longer matches an overlay, or a new sub-agent call, host-specific expression or skill appears, `ns port` fails and reports file:line and the cause. The maintainer updates the conversion definitions until it succeeds. Procedure (Korean): [docs/upstream-sync.md](docs/upstream-sync.md)

## Development

```sh
git submodule update --init      # original submodule (needed for conversion and checks)
npm ci                           # dev dependencies: typescript, @types/node (type checking only)
npm run verify                   # typecheck + tests + core/ reproducibility (port --dry-run) + static checks (check)
node tools/ns.ts --help
```

- Never edit `core/` by hand. Change the conversion definitions in `port/` and regenerate with `npm run port`.
- All verification runs locally (no remote CI).

## Documents (Korean)

| Document | Contents |
|---|---|
| [Tutorial](docs/tutorial/mini-novel-5ep.md) | Write a 5-episode mini novel with Pi |
| [AI smell removal guide](docs/smell.md) | `/ns-smell` usage, outputs, reverting, per-novel exception rules, catalog |
| [Host guides](docs/hosts/README.md) | Installation, capability levels, web research, known limitations per host |
| [Upstream update procedure](docs/upstream-sync.md) | For maintainers |
| [CHANGELOG.md](CHANGELOG.md) | Release history |
| [Upgrade guide](docs/upgrade.md) | Moving a 0.1.0 install to 0.2.0 |
| [extensions/PROVENANCE.md](extensions/PROVENANCE.md) | Source of the AI smell catalog (llm-smells) and item mapping |
| [specs/archive/2026-12-11-add-ai-smell-detector/mission.md](specs/archive/2026-12-11-add-ai-smell-detector/mission.md), [tech_stack.md](specs/archive/2026-12-11-add-ai-smell-detector/tech_stack.md), [roadmap.md](specs/archive/2026-12-11-add-ai-smell-detector/roadmap.md), [decisions/](specs/archive/2026-12-11-add-ai-smell-detector/decisions/README.md) | Charter of the AI smell removal feature (0.2.0): goals, technical decisions, roadmap, decision records (ADR-0016 to 0022) |
| [specs/archive/2026-11-20-universal/mission.md](specs/archive/2026-11-20-universal/mission.md), [tech_stack.md](specs/archive/2026-11-20-universal/tech_stack.md), [roadmap.md](specs/archive/2026-11-20-universal/roadmap.md), [decisions/](specs/archive/2026-11-20-universal/decisions/README.md) | v0.1.0 charter: goals, technical decisions, roadmap and decision records of the host-neutral port (ADR-0001 to 0015) |

## Attribution and license

- Original work: [Awesome Novel Studio (novel-studio)](https://github.com/MJbae/awesome-novel-studio), Copyright 2026 baemanjin, Apache License 2.0. The writing methodology (agent roles, polishing axes, verdict gates, prompts) belongs entirely to the original.
- This project: Apache License 2.0 ([LICENSE](LICENSE)). It includes the original as an unmodified submodule and distributes derived files modified by this project's conversion tools (`core/` and installed outputs). Notices: [NOTICE](NOTICE)
- AI smell catalog: [llm-smells](https://github.com/shitijkarsolia/llm-smells), Copyright (c) 2026 shitijkarsolia, MIT License. Its categories A to D (vocabulary and clichés, sentence structure, tone and voice, punctuation and typography) were analysed and rewritten in Korean for web novels; the English text is not redistributed. Item mapping: [extensions/PROVENANCE.md](extensions/PROVENANCE.md), MIT permission notice: [NOTICE](NOTICE)
- Improvements to the methodology itself are contributed upstream rather than made here.
