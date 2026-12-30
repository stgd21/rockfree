# Fretlab

Practice guitar or bass in your browser with a 3D note highway, local PSARC tapes, a tuner, amp models, effects and phrase looping.

## Play

Open the [GitHub Pages player](https://stgd21.github.io/rockfree/) after the first deployment. Desktop Chrome or Edge is recommended. Visitors need no installation or account. Try **First light** without a song file.

1. Turn your headphone volume down before connecting. Plug in a Real Tone Cable or an audio interface and grant microphone access for live monitoring. Check the input and channel under **Settings**. The player can also run without a guitar.
2. Choose a folder of your own PSARCs or use **Open file**. The rack groups songs by tuning. Only playable songs with backing audio appear. Individual files can be up to 160 MB.
3. Pick a tape and press **Space** to play or pause. Drag the purple strip to seek, double-click to loop a phrase and drag the blue handles to adjust it.
4. Under **Settings → Highway**, choose Lead, Rhythm or Bass. The deck can override the arrangement for one song.

Use wired headphones to reduce latency. The app uses the browser's audio system. See [the practice guide](README.txt) for detailed controls.

## Your library

Each browser profile on each device has its own library and settings. People sharing the same computer should use separate browser profiles. No account sync is required. Fretlab does not upload music, microphone audio, library names or settings. All runtime assets, including the fonts and audio decoder, are served from this site.

- The app stores tape titles, relative file names, sizes and timestamps, and read-only file and folder handles in IndexedDB when supported. The originals stay on disk. If permission expires, click **Reconnect**. In browsers without reusable handles the list can be remembered, but you must choose the files or folders again to play them. Unchanged files reuse the saved index. **Rescan** forces a fresh read.
- Under **Settings → Library & settings**, forget individual locations without changing the originals. To revoke site access itself, use browser site settings. The site remembers saved tones, preferred part, sort order, tape sounds and local audio settings. Clearing site data, using a private window or blocking storage can prevent persistence.
- To move between sites or PCs, choose **Export settings** on the old site and **Import settings** on the new one, then reload. The JSON includes saved tones, arrangement, sort and tape sounds. Matching tone names are preserved on the destination. Select your local music and audio devices again.
- Use a trusted host. Project names separate Fretlab's storage keys to prevent accidental mixing. Projects on the same domain still share a browser origin. A dedicated domain provides a separate origin.

## Publish on GitHub Pages

The ready-to-serve site is in [docs](docs/). You do not need a custom workflow.

1. Push this repository to `main`.
2. In [Settings → Pages](https://github.com/stgd21/rockfree/settings/pages), under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/docs**, then save. Open the HTTPS link GitHub displays after deployment.

The page works at the domain root or under a repository path. Keep the directory structure and filenames intact. Avoid committing music, settings exports, personal recordings or tokens. The repository contents may be public even though only `docs/` is served as the website.

[GitHub publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [File access and permissions](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access)

## Develop

For a local preview of the checked-in site, run `node serve.mjs` and open [localhost](http://127.0.0.1:4173/). Opening index.html directly from disk does not provide the expected browser environment.

Use Node.js 22 or newer and pnpm 11 for changes.

```sh
pnpm install --frozen-lockfile
node build.mjs
npm test
```

Commit the generated changes in `docs/` along with the source changes. The HTML, CSS, decoder worker, pitch worklet, tape sounds and vendor assets live directly in `docs/`. The build bundles the other scripts from `src/` and updates asset versions. Do not delete the site folder before building.

The app ships without game or song archives. See [third-party notices](docs/vendor/THIRD-PARTY.txt) and the licenses in [docs/vendor](docs/vendor/).
