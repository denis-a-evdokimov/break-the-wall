# break-the-wall
A small brick breaker game for the browser.

The current entry is a skeleton; gameplay is not implemented yet.

Use Node.js 22.12 or later. Run `npm ci`, then `npx playwright install chromium`
to install the browser used by the entry test. Run `npm run build` and `npm test`.
The test serves the production build at `/break-the-wall/` and opens it in
Chromium. Set `BROWSER_EXECUTABLE_PATH` to use an existing compatible browser.
The build uses relative asset paths so it can also work under other site prefixes.
