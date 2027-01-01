# Live match research

1 January 2027. Research only. The Match App still uses manual team and purchase entry.

**Recommendation** Bring up a roster preview when the player opens the scoreboard. Let them confirm their hero and side, fix uncertain slots and apply the lineup to the existing counter advice. Test this on saved images first. Live purchases and damage tracking need separate evidence.

## What Statlocker tells us

[Statlocker's companion](https://statlocker.gg/deadlock-companion-app) advertises standalone Windows and Linux clients and a separate Overwolf option. Its 13 panels cover player performance, builds, estimated win probability changes from items, counter picks by opponent, item and ability impact, damage history and feed, frame rate, events and the souls gap. It also describes lobby scouting, grading, highlight clips and queued uploads once Valve publishes the match, typically within a minute or two.

The [feature list](https://statlocker.gg/features) describes local match completion detection and use of installed game files for hero and item definitions. The [data overview](https://statlocker.gg/about) describes public data, replay timelines and extra desktop detail. The [changelog](https://statlocker.gg/changelog) says a match can appear immediately when a participant runs the companion.

A plausible design combines local observations with server statistics and later replay analysis. Definitions tell a client what an item is. They cannot tell it who just bought one. We could not verify how the standalone client obtains live events. These sources do not establish that it uses OCR, memory reads, Game State Integration or Overwolf internally.

## Which sources could Match use?

| Source | Evidence and limits | Use in Match |
| --- | --- | --- |
| [Statlocker public API](https://statlocker.gg/api) | Keyed, rate-limited match and profile queries, including batches, plus draft information. No documented live client event stream found. | Historical context if the player opts into an online service. |
| [Deadlock API schema](https://api.deadlock-api.com/openapi.json) | GET /v1/matches/active covers the Watch list, documented as the top 200. Player entries include team, hero, account and abandonment status. Opted-out accounts can appear as zero. No per-player purchases in those entries. | Possible roster cross-check. Cannot count on finding an ordinary match or a bot game. |
| Local game log | One existing bot session in game/citadel/console.log showed WaitingForPlayersToJoin, HeroSelection, GameInProgress and bot spawns and respawns. We found no reliable full roster, local identity or purchase sequence in that session. [Deadlock RPC](https://heytariq.github.io/deadlock-rpc/faq/) is another example of log use. | Investigate phase detection across more sessions. A single log cannot establish coverage. |
| [Overwolf Electron events](https://dev.overwolf.com/ow-electron/live-game-data-gep/supported-games/deadlock/) | Documented phases, start/end, match ID, roster, local player flag, heroes, sides, lanes, kills, deaths, assists, health, souls, ultimate and items. Incoming damage depends on the relevant panel being open. Souls by source arrive at match end. | Best documented candidate for richer events. Verify current event coverage, [platform approval and registration fees](https://dev.overwolf.com/ow-electron/getting-started/project-roadmap/) before committing. Requires host integration beyond the website. |
| Visible scoreboard | [DeadLockLane](https://deadlocklane.com/tutorial) lets users correct results from submitted images. [Lookout](https://obeloworks.com/en/) describes local recognition and a separate optional mod. | Try local hero recognition without a game modification. Only update while information is visible. |

## Hero recognition trial

We tested two public scoreboard strips with a browser canvas and [Windows OCR](https://learn.microsoft.com/en-us/uwp/api/windows.media.ocr.ocrengine) in English. Each strip contains 12 hero slots. Some heroes repeat across strips.

| Input | Exact after preprocessing | Correct after nearest-name scoring | Unread |
| --- | ---: | ---: | ---: |
| [Strip 2](https://deadlocklane.com/tutorial-scoreboard2.webp) (1200 x 38) | 8 | 12 | 0 |
| [Strip 3](https://deadlocklane.com/tutorial-scoreboard3.webp) (1200 x 70) | 5 | 11 | 1 |
| Total | 13/24 | 23/24 | 1 |

The fourth slot on the left in strip 3 was Wraith. All four passes returned blank there. The 23 correct results include the exact matches. **95.8% describes only these 24 slots.** We tuned crops on the same two examples with known labels. The trial did not measure live capture, team ownership, local identity, inventory recognition, latency or frame rate. Windows OCR worked from PowerShell. Packaging it with Electron remains untested.

### Repeating the experiment

1. Use original pixels. For slots i = 0 through 11, crop 75 x 10 at the following coordinates.

       x = (i < 6 ? 1 : 697) + (i % 6) * 83.5 + 4
       y = 28 for strip 2, 33 for strip 3

2. Draw each crop on a white 620 x 1440 canvas at x = 70, y = 120 * i + 10. Apply grayscale, contrast and inversion in order. Render four canvases using (horizontal scale, vertical scale, contrast) of (4,6,2), (5,8,2), (4,8,3) and (6,9,3).
3. Read each canvas with Windows.Media.Ocr.OcrEngine. Join words left to right within each slot, uppercase and keep A through Z. Count an exact hit if any pass reads the correct normalized hero name.
4. For each of the 44 hero names in [the data file](../data/data.js), sum the Levenshtein distances to all nonempty reads for that slot. Choose the unique lowest score. Leave ties and empty slots unresolved. Compare each result with the visible label.

The trial had no confidence cutoff. Even nonsense can have a unique nearest name. Before suggesting a hero automatically, measure errors on fresh examples and require a good score and clear separation from the runner-up.

## Proposed integration

1. Keep manual entry available in the web and desktop versions. Start with an opt-in desktop experiment using [Electron window capture](https://www.electronjs.org/docs/latest/api/desktop-capturer). Let the user select Deadlock and stop capture at any time. Detect the visible scoreboard when the player opens it. Never send a Tab keypress.
2. Process the hero row locally in memory. Avoid player names, discard frames immediately and upload nothing. Keep capture privileges in the desktop host. The launcher currently isolates the hosted Match page in a sandboxed WebContentsView. Preserve isolation and expose no general launcher controls. Send only validated hero IDs, side, confidence and a session and sequence number to the intended Match view.
3. Preview the lineup. Ask the player to identify their side and hero. Leave uncertain slots editable, preserve manual corrections and reject stale or incomplete updates. Apply confirmed changes to allies and foes for existing counter advice. Keep the selected build and purchases intact.
4. In [app.js](../js/app.js), newGame(id) resets match state, including purchases and teams. Call it only for a confirmed new game. Keep readReady() and deadlock-match-ready-v1 dedicated to the Companion build handoff.
5. Defer inventory sync. Compare visible icons against [the item sheet](../art/items.webp) in a separate trial. A snapshot cannot reconstruct sales, refunds, purchase order or upgrades that consumed components. Check [component rules](../data/components.js), prices(order) and remaining(items,bought) before reconciling anything with manual history.

## Checks before rollout

- Test unseen screenshots across resolutions, UI scales, languages, skins, both team orientations, bot games and missing players. Compare text with portrait matching when names are unreadable.
- Record wrong suggestions and blanks separately, plus whole-roster success and manual corrections. Test hidden scoreboards, unrelated windows, disconnects, match transitions and rapid tab switching. Measure time to preview, CPU usage and frame rate during play.
- Review [Steam Subscriber Agreement section 4](https://store.steampowered.com/subscriber_agreement/) and current Valve guidance before live use. Public examples and platform documentation do not establish Valve approval. Avoid memory access, injection, game tampering, automated input and hidden information.
