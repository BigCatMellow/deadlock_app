# Deadlock Match App

The app for while you play **Deadlock**, laid out for a 1080×1920 monitor turned sideways, beside the game.
In a wide window the hero stands on the left and your build on the right.
Free, noncommercial and unofficial. The full site stays at
[BigCatMellow/deadlock](https://github.com/BigCatMellow/deadlock).

## All four tools

Each tool works alone. Click a picture to open it.

<table>
<tr>
<td width="50%" valign="top"><a href="https://bigcatmellow.github.io/deadlock_app/"><img src="docs/readme/tool-match.jpg" alt="The Match App, with a build and the enemy team"></a>
<h3><a href="https://bigcatmellow.github.io/deadlock_app/">Match App: open</a></h3>
<b>While you play.</b> It shows your build, what to buy next and what helps against the enemies. A web page.</td>
<td width="50%" valign="top"><a href="https://bigcatmellow.github.io/deadlock/"><img src="docs/readme/tool-companion.jpg" alt="The home page of the Companion"></a>
<h3><a href="https://bigcatmellow.github.io/deadlock/">Companion: open</a></h3>
<b>Before a match.</b> Make builds, compare heroes and learn the game. A web page.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://bigcatmellow.github.io/deadlock/aim-coach/"><img src="docs/readme/tool-aim.jpg" alt="The first page of the Aim Trainer"></a>
<h3><a href="https://bigcatmellow.github.io/deadlock/aim-coach/">Aim Trainer: open</a></h3>
<b>Train your aim.</b> Short drills find your habits and help you set your sensitivity. A web page.</td>
<td width="50%" valign="top"><a href="https://github.com/BigCatMellow/deadlock/releases/latest"><img src="docs/readme/tool-practice.jpg" alt="The Deadlock Practice window"></a>
<h3><a href="https://github.com/BigCatMellow/deadlock/releases/latest">Deadlock Practice: download</a></h3>
<b>Practice in the real game.</b> One skill at a time, against bots, on your own PC. A Windows app.</td>
</tr>
</table>


## Use it

- **Online:** https://bigcatmellow.github.io/deadlock_app/
- **Offline:** download the repository and open `index.html`.
- **As its own window:** in Chrome or Edge, open the online version and choose *Install*.

It remembers your match in this browser. Right-click an item to add or remove it. Esc closes the top sheet.

Team selection and purchases are manual. [Live mode research](docs/live-mode-research.md) covers possible data sources and a scoreboard recognition trial.

## What's where

| Path | What |
|---|---|
| `index.html` | All the markup, as one template |
| `js/app.js` | State, actions and every value the template shows |
| `js/show.js` | Startup splash, hero introductions and voice lines |
| `js/names.js` | How each hero's name comes in; the same file as `src/features/hero-names.js` of the full site |
| `js/fx.js` | The small moves: a bought item lands, items that help against a new enemy light up, the paper strip slides |
| `js/paper.js` | Draws the strip of worn paper; the same file as in the practice app |
| `js/view.js` | Small template renderer on top of Preact |
| `css/app.css` | Shared styles and picture sheets |
| `data/data.js` | Heroes, items, builds and counters, taken from the full site on 2026-12-25 |
| `art/` | Picture sheets, one figure, scene, banner and face per hero |
| `data/components.js` | Upgrade item IDs mapped to their nonempty `components` arrays from `src/data/items.json` in the Companion (2026-12-29). Refresh with the item snapshot. |
| `audio/`, `data/voices.js` | Title music, one voice recording per hero, and where each line starts |
| `tools/hero_strength.py` | Prints the match data behind the "When" advice; run it after a balance patch |
| `tools/item_icons.py` | Rebuilds the item picture sheet from the full site and restores the true colours |
| `tools/matchups/` | What each ability can do and what answers it, in plain text. `build.py -w` puts it in `data/data.js`; Compare picks the tips for a matchup from it |
| `tools/hero_banners.py` | Rebuilds the Heroes page banners from the full site |
| `tests/check.js` | Plays a match, then checks that every screen fits |

## Advice against each hero

The *Against* tab says when a hero is strong, what they want and when you have a chance (`vs` in `data/data.js`).
Written 2026-12-25 from three things: 30 days of matches from deadlock-api.com with both teams averaging Emissary or higher
(win rate by match length, soul lead in lane, kills, farm), ability cooldowns and ranges, and published guides
([Mobalytics](https://mobalytics.gg/deadlock/tier-list/expert), [esports.gg](https://esports.gg/guides/deadlock/deadlock-tier-list/),
[Dot Esports](https://dotesports.com/deadlock/guides/deadlock-character-tier-list), [Counterlock](https://getcounterlock.com/counter/silver/)).
Cooldowns are the starting ones; upgrades and items shorten them.

## How to play each hero

Each hero has a plan, a basic combo and eight tips (`play` in `data/data.js`; the first number is the ability). A hero's *Abilities* tab shows the plan and the combo;
the tips are for before a game, so all eight are on the Companion's *How to play* tab, one press away. Compare still picks a few of them for a matchup.
Written 2026-12-25 from the abilities' text and numbers on deadlock-api.com, plus
[deadlockitembuilder.com](https://deadlockitembuilder.com/how-to-play/wraith), and for Wraith
[deadlockpatchnotes.com](https://www.deadlockpatchnotes.com/heroes/wraith),
[guides-factory.com](https://guides-factory.com/guides/deadlock-wraith-guide) and [Mobalytics](https://mobalytics.gg/deadlock/wraith-guide).
Recheck the numbers after a balance patch.

There is no build step. Run the check with `npm i --no-save playwright && node tests/check.js`.

## Credits

Not affiliated with or endorsed by Valve. Deadlock, its artwork, names, icons, voices and music belong to Valve
and are used here for a noncommercial fan project. They are not covered by any licence from this repository.
Hero and item data come from the full site, whose build data is from [deadlock-api.com](https://deadlock-api.com).
Preact is MIT licensed and Roboto Condensed is under the SIL Open Font License; both licences are in `vendor/`.
