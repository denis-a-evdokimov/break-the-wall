# break-the-wall
A small brick breaker game for the browser.

The current entry is a skeleton; gameplay is not implemented yet.

Use Node.js 22.12 or later. Run `npm ci`, then `npx playwright install chromium`
to install the browser used by the entry test. Run `npm test` to build and test
the current source. The test serves the production build at `/break-the-wall/` and opens it in
Chromium. Set `BROWSER_EXECUTABLE_PATH` to use an existing compatible browser.
Run `npm run build` to build without testing. The build uses relative asset paths
so it can also work under other site prefixes.
