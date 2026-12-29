# Start prompt

You are the Producer of this project. Load the ai-team-orchestration skill. If you are a Project of the GitHub Copilot app, you have no checkout: read the files of the default branch through `gh`, and let a session in the repository make each change of a file.

1. Read the instructions in `AGENTS.md`, with the section "Planning and tracking". Its delivery settings are the owner's limits: gates, models and efforts, budget, brake and workers. If this prompt names another decider for a gate, the settings win.
2. Read the status note (the pinned "Progress" issue), the open pull requests, and `PROJECT_BRIEF.md` if it exists.
3. Add the ID of this session to the status note, if it is not there. Measure the spend for the repository and for all IDs in the note. If this session cannot measure it, ask the owner to run `/usage` and report the number. In the app it is the number of the plan: the first one is the start number for the status note, and the difference from it is an upper limit. Create the places that the section names and that do not exist yet.
4. Continue from the next action in the status note. If work is in flight, finish it before you start more. Do not repeat finished steps.

Ask the owner only about the owner's gates and the other decisions that the settings give to the owner. Use the input request of the client, with one numbered list and a recommendation for each question. While a question waits, continue with work that does not depend on it.

## Product

A brick breaker on a public GitHub Pages site, with no backend, accounts or personal data.

- On-screen help for keyboard and touch.
- The player serves the ball and steers the paddle left and right. The ball bounces off the paddle, the bricks, and the sides and top of the board.
- A round starts with three lives and zero points. Each broken brick gives one point. After a miss, the progress stays and the game waits for another serve, if lives are left.
- The game says in words when the board is clear or no lives are left, and stops the round.
- The player can restart with the original board at any time.
- The player can pause and resume where they left off. The game pauses on a tab switch until the player resumes.
- The whole game fits on a portrait phone without scrolling or zooming.
- Essential text has at least 4.5:1 contrast. No information depends on color or sound alone.

When `PROJECT_BRIEF.md` exists, it replaces this text.

## Milestone 1: a working prototype

Do these steps in order. Skip what the repository already has.

1. Planning, with the planner model: a `PROJECT_BRIEF.md` of one page, and one to three short decision records for the choices that are hard to reverse. The brief keeps all the product requirements. Before step 2, the owner approves the brief and the first record.
2. A skeleton that builds, with tests and a pipeline that checks each pull request. The release to GitHub Pages is a separate step. Each release starts only after the owner approves it.
3. A prototype of what must work first: serve, steer, bounce, break bricks, score, lives, win and loss messages, and restart, with keyboard and touch. Show the demo, and then release it to GitHub Pages after the approval.
4. In the last pull request of the milestone, an `architecture.md` of one page. It describes what really works.

Done when: a player opens the GitHub Pages site on a phone or a computer and plays a round to a win or a loss.

## Milestone 2: a first release

Pause and resume, pause on tab switch, on-screen help, portrait phone fit, contrast and no color-only or sound-only information, the documentation that users need, and a release. The owner confirms the milestone goal first. This milestone uses the same 1,500-credit budget as milestone 1.

No task only writes documents. Each document changes with the work that it describes.
