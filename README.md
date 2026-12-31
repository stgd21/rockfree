# Rockfree

Practice guitar or bass in your browser with a 3D note highway, a local PSARC library, a tuner, amp models and effects. Loop a phrase, simplify it or slow it down.

## Play

Open the [GitHub Pages player](https://stgd21.github.io/rockfree/). Desktop Chrome or Edge is recommended. Visitors need no installation or account. Try **First light** without a song file.

1. Turn your headphone volume down before connecting. Plug in a Real Tone Cable or an audio interface and grant microphone access for live monitoring. Check the input and channel under **Settings**. The player can also run without a guitar.
2. Choose a folder of your own PSARCs or use **Open file**. The rack groups songs by tuning. Only playable songs with backing audio appear. Individual files can be up to 160 MB.
3. Pick a tape and press **Space** to play or pause. Drag inside the purple strip to seek, double-click to loop a phrase and drag the blue handles to adjust it.
4. Under **Settings → Highway**, choose Lead, Rhythm or Bass. The deck can override the arrangement for one song.
5. Adjust **Mic** and **Song** below **Arrangement** to balance your guitar and the backing track. These levels carry across songs and reloads. If your signal already goes through an external rig, turn on **Settings → Use external rig**. The tuner and mic volume keep working while all Rockfree tone processing is bypassed.

Use wired headphones to reduce latency. The app uses the browser's audio system. See [the practice guide](README.txt) for detailed controls.

## Practice a phrase

- **Notes** controls how many attacks to show. Drag the top edge of any purple bar down to thin out just that phrase, or up to bring notes back. Each bar starts full. Chords stay together and linked sustains follow their original attack. Rockfree prioritizes notes introduced earlier in the file's difficulty levels. On charts with one level it spreads notes across the phrase, favoring beats and accents.
- **Speed** changes playback in 5% steps from 5% to 200%. The backing track uses [Signalsmith Stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch) to retain pitch. Very slow playback can sound less distinct. Previews, the live instrument and the three-second count-in stay at normal speed. Both practice controls reset when you reload.
- **Capo** shows the required fret in the header and a clamp on the neck. Open notes sound from the capo. Numbered frets use their physical positions.
- **Hits and misses** use the selected input before Rockfree effects. An on-time hit flashes. A correct pick more than 155 ms and up to 280 ms after the target shows “late” and still earns hit and mastery credit. Unplayed or incorrect notes show “miss”. Both labels appear in the string’s color at its fret. Hover over the counters to see how many hits were late. The detector estimates timing and pitch, including partial chords. It can confuse overtones or muted strings and does not grade the complete execution of techniques.
- **Mastery** keeps the best single pass through each phrase for the selected song and arrangement. Each attack is worth one point, divided across the playable strings in a chord. Slower practice earns proportional credit, capped at normal speed. Hidden or skipped notes earn nothing. Looping the same passage cannot accumulate points across repeats. The percentage is the sum of those best scores divided by all scorable attacks in the full arrangement.

## Song tones

Pause with **Space** and select a diamond on the purple strip or a row in **Song tones**. Play your guitar to hear the selected tone without moving the playhead. Choose **Edit tone**, change the chain, then click **Save tone override**. This changes just that occurrence. Check the matching sections option to update every use of the original tone in this arrangement. **Restore original** removes your changes. **Manual** keeps one rig throughout the song.

With **Choose folder**, Rockfree asks for write access when you save an edit. It writes a separate file such as `example.psarc.rockfree.json` beside `example.psarc` and automatically reads it when you load that tape. The PSARC stays unchanged. Existing Fretlab settings, libraries and tone files remain readable. New saves use Rockfree filenames. With **Open file**, you may need to choose the containing folder on the first save.

If folder writing is unavailable, Rockfree can remember edits in this browser. Use the download button in **Song tones** to keep a copy. To move edits to a different browser or PC, keep the JSON beside the matching PSARC and open the folder. Anyone using that folder can load those edits.

## Your library

Each browser profile on each device has its own library and settings. People sharing the same computer should use separate browser profiles. No account sync is required. Rockfree does not upload music, microphone audio, library names or settings. All runtime assets, including the fonts and audio decoder, are served from this site.

- The app stores tape titles, relative file names, sizes and timestamps, tone overrides and supported file and folder links in IndexedDB. Scanning needs only read access. If permission expires, click **Reconnect**. In browsers without reusable handles the list can be remembered, but you must choose the files or folders again to play them. Unchanged files reuse the saved index. **Rescan** forces a fresh read.
- Under **Settings → Library & settings**, forget individual locations without changing the originals. To revoke site access itself, use browser site settings. The site remembers mastery, saved tones, preferred part, sort order, tape sounds and local audio settings. Mastery stays in this browser profile and is excluded from settings exports. Clearing site data, using a private window or blocking storage can prevent persistence.
- To move between sites or PCs, choose **Export settings** on the old site and **Import settings** on the new one, then reload. The JSON includes saved manual tones, arrangement, sort and tape sounds. Matching tone names are preserved on the destination. Song overrides travel separately with your PSARCs. Select your local music and audio devices again.
- Use a trusted host. Project names separate Rockfree's storage keys to prevent accidental mixing. Projects on the same domain still share a browser origin. A dedicated domain provides a separate origin.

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

Commit the generated changes in `docs/` along with the source changes. The HTML, CSS, decoder worker, tape sounds and vendor assets live directly in `docs/`. The build bundles the scripts and audio worklets from `src/`, copies the time-stretching module and updates asset versions. Do not delete the site folder before building.

The app ships without game or song archives. See [third-party notices](docs/vendor/THIRD-PARTY.txt) and the licenses in [docs/vendor](docs/vendor/).
