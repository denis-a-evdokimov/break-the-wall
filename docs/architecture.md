# Architecture

## Public contract

The static browser entry loads under the repository path on GitHub Pages. The
player uses the arrow keys or holds Left and Right to steer, and uses Space or
Serve to launch the ball. Restart starts a new round at any time.

A round starts with 32 bricks, three lives, and zero points. The ball bounces
off the paddle, bricks, sides, and top. Each brick gives one point. A miss costs
one life. If lives remain, the board and score stay and the player serves again.
Clearing all bricks wins. Losing the last life ends the round. The page shows
the result in words. When one brick remains, it takes two hits. An X marks the
first hit without a point; removing the brick on the second hit gives one point.

## Boundaries and state

The rules in `src/game.js` own the round state: phase, ball and paddle positions,
bricks and their damage, score, and lives. They accept actions and elapsed time without reading
the DOM or clock. The browser entry in `src/main.js` owns input state and frame
timing. It maps keyboard and pointer controls to the same actions, advances the
rules, and renders the board and status as HTML. CSS scales the board; it does
not change the rules. No state leaves the browser.

```mermaid
flowchart LR
  Player -->|keyboard or touch| Browser
  Browser -->|actions and elapsed time| Rules
  Rules -->|round state| Browser
  Browser -->|board and status| Player
```
