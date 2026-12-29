## Planning and tracking

| Role | Place | Route |
|---|---|---|
| Backlog | Open milestones in priority order | `gh` or GitHub MCP |
| Milestone | GitHub milestone | `gh` |
| Slice | One issue for each pull request | `gh` |
| Status note | Body of the pinned "Progress" issue; reports go in its comments | `gh` |
| Handover | The pull request description | `gh` |
| Decision | The pull request; significant decisions in `docs/decisions/` | `gh`, pull request |
| Bug | Issue with the label `bug` | `gh` |

Agents may make these tracker changes without asking: create and edit milestones, slices and bugs, comment, close a slice when its pull request merges, edit and pin the status note.

### Delivery settings

Control level: guided.

| Gate | Who decides |
|---|---|
| Brief and milestone goal | Owner |
| Design | Owner, if it is hard to reverse |
| Demo | Owner |
| Merge, and spending within the budget | Producer |
| Release to GitHub Pages | Owner |
| More budget, paid services, secrets, personal data, deletion, a new public place | Owner |

The owner requires these models and efforts. Set them explicitly for each session and subagent.

| Role | Model | Effort |
|---|---|---|
| Planner, once for each milestone | GPT-6.2 Sol (`gpt-6.2-sol`) | high |
| Producer | GPT-6.1 Terra (`gpt-6.1-terra`) | low |
| Builder | GPT-6.1 Terra (`gpt-6.1-terra`) | low; medium for fixes and user interfaces |
| Reviewer of each pull request, in a subagent, from another vendor than the builder | Claude Opus 5.6 (`claude-opus-5.6`) | high |
| Rescue after one build and one fix | GPT-6.2 Sol (`gpt-6.2-sol`) | medium |

- Budget: 1,500 AI credits for milestones 1 and 2 together, counted from 2026-12-29T23:57:06Z.
- Cost source (session store, source `local`; list prices):
  `SELECT ROUND(SUM(u.total_nano_aiu) / 1e9, 1) AS ai_credits FROM assistant_usage_events u JOIN sessions s ON s.id = u.session_id WHERE (s.repository = 'denis-a-evdokimov/break-the-wall' OR s.id IN ('0bbdbe11-6501-48c3-8be2-e6c45d50e038')) AND julianday(u.created_at) >= julianday('2026-12-29T23:57:06Z')`
  Add each session ID from the status note to the list. Work that this source does not count, for example cloud agents, needs the owner's approval.
- Brake: before each new worker, add the spend, the unused reservations of all unfinished tasks, and the estimate of the new worker with its review and one fix. Start it only if the sum stays below 80% of the budget. A reservation stays with its task until the task ends. The review and the fix use it, so do not add them again. Measure again when a worker returns. At 80% start nothing new; a review or a fix with reserved credits can finish. At 90% write handovers only. At 100% stop and ask the owner.
- When money is short, save in this order: fewer tasks, fewer workers, less effort, a cheaper model. Never save on automatic checks, the independent review, hard-to-reverse design or the owner's gates.
- Parallel workers: at most 3, for independent tasks. Heavy checks on the owner's PC: at most 1 at a time.
- Heavy checks run on: GitHub.
- Merge only after the review accepts and the checks pass, both on the exact head commit. The reviewer is not the model that wrote the change. Merge rules on GitHub: none.
- Approved place: the public GitHub Pages site of this repository. Paid services: none.
