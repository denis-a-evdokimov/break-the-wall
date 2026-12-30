# 0001: Keep round rules independent of the browser

- Status: Accepted
- Date: 2026-12-30
- Decided by: Denis
- Review: Owner approved
- Links: [Progress #1](https://github.com/denis-a-evdokimov/break-the-wall/issues/1), [approved start prompt](https://github.com/denis-a-evdokimov/break-the-wall/blob/1f73eeb2a0e49f57eae4250b7cb99d390e43efcd/docs/start-prompt.md)

## Context

The same round must work with keyboard and touch. A phone layout must not change the rules, and a tab switch must not advance a paused round. If the browser view owns round state, changing the view or game loop later would require rewriting and retesting the rules.

## Options considered

- **Round rules separate from a native HTML/CSS view.** Test the rules without a browser. Use ordinary HTML controls and text. Keep all code in one static site. Moving DOM elements may cost more per frame than drawing them on a canvas.
- **Round rules separate from a canvas playfield, with HTML controls and text.** Drawing is independent of DOM layout. The view still needs HTML for controls, help, and status. This adds a drawing path before the project has evidence that the small board needs it.
- **Round rules inside the view or a game engine's scene.** This can speed up the first drawing. It couples scoring, pause, and round transitions to the display or to an engine. It adds browser work to rules tests.

## Decision

Use the first option. The rules own positions, bricks, score, lives, and round state. Given the same elapsed steps and player actions, they produce the same result. They do not read the DOM, viewport, or clock. The browser maps keyboard and touch to the same actions, drives time, and presents the result. Layout scales the board without changing rule coordinates. Use native HTML controls and status text regardless of how the playfield is drawn.

## Consequences

Rule tests can prove collision and round transitions without browser timing. Browser tests still need to prove input wiring, visible status, and asset loading under the Pages path. Review the direction of imports when the rules are implemented. Keep other tooling choices reversible; this decision does not prescribe a framework or an engine.

## Revisit when

If the owner demo on a portrait phone shows that the DOM playfield cannot keep input responsive or cannot fit the game without clipping, measure the cause first. If drawing is the problem, try a canvas playfield and keep the same rules, HTML controls, and status text.

## How to resume

The owner approved this option and the brief. After the skeleton is accepted, implement the playable prototype with the rules separate from the browser view. A Pages release still requires separate owner approval.
