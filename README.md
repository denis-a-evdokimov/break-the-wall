# break-the-wall
A small brick breaker game for the browser.

Use the left and right arrow keys or hold the Left and Right buttons to move.
Press Space or the Serve button to serve. Break all bricks
to win. When one brick remains, it takes two hits. An X marks it after the first hit;
only breaking it earns a point. A miss costs one of three lives; the score
and brick progress remain.
Restart starts a new round at any time.

Use Node.js 22.12 or later. Run `npm ci`, then `npx playwright install chromium`
to install the browser used by the entry test. Run `npm test` to build and test
the current source. The test serves the production build at `/break-the-wall/` and opens it in
Chromium. Set `BROWSER_EXECUTABLE_PATH` to use an existing compatible browser.
Run `npm run build` to build without testing. The build uses relative asset paths
so it can also work under other site prefixes.

Enable GitHub Pages with GitHub Actions as its source. After the owner approves
a release, run the Deploy Pages workflow on `main`.
The workflow builds that revision and publishes it to GitHub Pages.
