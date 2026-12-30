# Break the Wall

**Approved by the owner for milestone 1.** For a player on a phone or computer, Break the Wall is a brick breaker that opens on this repository's public GitHub Pages site. The game runs entirely in the browser. It has no backend, accounts, or personal data.

## Milestone 1: A working prototype

- The player can serve the ball and steer the paddle left and right with either a keyboard or touch.
- The ball bounces off the paddle, the bricks, and the sides and top of the board.
- Each round starts with three lives and zero points. Each broken brick gives one point. A miss costs one life. If lives remain, the score and broken bricks stay as they were, and the game waits for another serve.
- Clearing the board or losing the last life stops the round. The game says in words whether the player won or lost.
- The player can restart at any time. Restart restores the original board, three lives, and zero points.

**Acceptance:** A player opens the GitHub Pages site on a phone or computer and plays a round to a win or loss. Verify both input methods and both endings before release. The prototype includes a build, tests, PR checks, and a one-page account of the architecture that ships.

## Milestone 2: A first release

- Show on-screen help for keyboard and touch.
- Let the player pause and resume where they left off. Pause when the player switches tabs. Keep the game paused when they return until they choose to resume.
- Fit the whole game on a portrait phone without scrolling or zooming.
- Give essential text a contrast ratio of at least 4.5:1. Do not rely on color or sound alone to convey information.
- Publish the documentation players need and release the game after owner approval.

The owner approved this brief and the first decision record before implementation. The owner also decides the demo, approves each Pages release separately, and confirms the milestone 2 goal before work on it starts. Track current work in [Progress #1](https://github.com/denis-a-evdokimov/break-the-wall/issues/1).
