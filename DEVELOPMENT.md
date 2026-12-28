# Developing Dash

> Dash is one game of the arcade. Accounts, friends, polls, announcements, settings, the shared styling and the server runtime come from the **platform** repository and are copied into this one (see "The platform" below). Everything else in this file is about Dash itself.

Notes for running, deploying and changing the game.

## Running locally

The game uses ES modules, so serve the folder over HTTP (for example `python3 -m http.server`) rather than opening `index.html` directly.

## Setup

Vercel's Hobby plan and Firebase's Spark plan are both free and need no card.

1. In the Firebase console open Project settings, Service accounts, and choose Generate new private key. Keep the file private.
2. In Vercel add a new project from this repository. Under Environment Variables add `FIREBASE_SERVICE_ACCOUNT` and paste the whole contents of the key file. Deploy.
3. Set `API_URL` at the top of `assets/js/core/profile.js` to the deployed address, for example `https://dash-api.vercel.app/api/game`. If the game is served from a different domain than the two in `ORIGINS` in `api/game.js`, add it there.
4. In the Firebase console open Authentication, Sign-in method, and enable Anonymous next to Google. Guest accounts need it.

## Server checks

Coins, items, quests and scores for signed-in players are controlled by a small API in `api/game.js`, which runs on Vercel and talks to Firestore with the Admin SDK. The browser can no longer write any of them.

- A run is timed by the server. `startRun` hands out a signed token, and `submitRun` checks distance, coins, obstacles and jumps against the time that really passed before paying anything. Each token works once. The score is worked out on the server.
- Quest claims and shop purchases are checked against the server's own copy of the profile and prices.
- Leaderboard entries come only from runs the server accepted.
- Guests are anonymous Firebase accounts, so their coins, items and quests are on the server too. Nothing in the browser's storage is trusted: prices come from the server's own copy of `cosmetics.js`, a purchase or quest claim that the server has not confirmed does not happen, and the cached copy in the browser is replaced by the server's copy on every sync and after any rejected action.
- Anonymous accounts can play, earn, buy and claim quests. Leaderboards, usernames, friends and gifts need a Google sign-in, which also stops throwaway accounts from flooding them. The one exception is `viewProfile`, which guests may call so they can open profiles from the leaderboard. It is read-only, respects each player's Profile, Photo, Stats and Appearance settings (guests count as 'Everyone' but not 'Signed-in players'), and can't be rate limited by account since guest accounts are free to create. A blocked player can see the blocker's profile again by signing out and playing as a new guest.
- Firestore rules only let a player read their own profile and equip items they own.

The game runs in the browser, so no server can prove a run was played by a person. A bot that plays for real is still accepted, but nobody can earn faster than real time or set numbers directly. Limits are at the top of `api/game.js`.

## Friends data

Friend data lives in `dashUsernames`, `dashFriends` and `dashGifts`, which only the API reads and writes. The API code is in `server/social.js`. Leaderboard entries (`dashBoard` collections) are written only by the API and are publicly readable, so anything stored on them, such as a player's public photo, is visible to anyone.

## Polls and feedback

The polls page lists posts of three kinds: `poll`, `feedback` and `suggestion`. The API code is in `server/polls.js`, and the page is `polls/` with `assets/js/pages/polls.js`.

- **Who can post:** only the admin can create polls. Any player signed in with Google who has chosen a username can create feedback and suggestion posts. Guests (anonymous accounts) can only read, because `listPosts` and `listReplies` are the only polls actions in `ANON_ACTIONS` in `api/game.js`. To let guests post or vote, add `createPost`, `vote` or `createReply` there, but note that guest accounts are free to create so it makes spam and ballot stuffing easy.
- **Admin:** the API treats a caller as admin only when their Firebase token comes from Google sign-in, the email is verified and it matches the `ADMIN_EMAIL` environment variable. Add it in Vercel under Settings, Environment Variables, then redeploy. While it is unset nobody is admin. Nothing in the browser decides who is admin, the page only shows poll controls when the server says so.
- **Moderation:** the admin can delete any post or reply and close or reopen polls (`setClosed`). Authors can delete their own feedback and suggestion posts (`deletePost`). Posts are public, so delete anything inappropriate.
- **Editing:** `editPost` lets a player edit the title and details of their own feedback or suggestion, and lets the admin edit their own polls. For polls the option wording can be fixed but the number of options cannot change, so each vote stays with its option. Edited posts get an `editedAt` time and show "edited". The admin cannot edit other people's posts, only delete them.
- **Limits:** non-admin players can post 3 times in 24 hours and have 10 live posts at most. Titles are 80 characters, details 600, poll options 60 (2 to 6 per poll). The 50 newest posts are listed. Limits are at the top of `server/polls.js` and `assets/js/pages/polls.js`.
- **Voting:** `vote` needs a Google sign-in. Each account has one vote per poll, changeable or removable (`unvote`) while the poll is open.
- **Who voted:** `listVoters` is admin only and returns the names (username and display name) behind each option, up to 500 votes. `listPosts` only ever returns the caller's own vote, so voters are never sent to other players.
- **Replies:** stored in `dashPolls/{id}/replies`, with a `replyCount` kept on the post. `listReplies` is also in `ANON_ACTIONS` so guests can read threads. `createReply` needs a Google sign-in and a username (the admin shows as "Gabriel" if they have none, with a Creator badge). Replies are 300 characters, a post holds 100, and non-admins can send 20 in 24 hours, tracked in `dashReplyLog/{uid}`. `deleteReply` is allowed for the reply's author, the admin, and the author of a non-poll post.
- **Storage:** posts are in `dashPolls`, with votes in `dashPolls/{id}/votes` and replies in `dashPolls/{id}/replies`. Only the API reads and writes them (and `dashReplyLog`), so no Firestore rule changes are needed. User IDs are stored on posts and replies but never sent to browsers. Deleting a post also deletes its votes and replies.

## Sound

All music and effects are generated in the browser with the Web Audio API.

- **Autoplay:** Browsers only allow sound after a tap or key press, so music begins after the first tap or key press on a fresh visit or reload. Pages open inside a small wrapper (`shell.html`) that keeps the audio engine alive, so moving between pages never restarts the music or asks for another tap. The wrapper keeps the address bar and Back button in step with the page. If the wrapper can't be used (for example after the Google sign-in redirect fallback), the pages fall back to running on their own, as before. Music pauses while the tab is hidden.
- **Editing:** The tune is the `SCORE` list in `assets/js/core/music.js` and the effects are in `assets/js/core/audio.js`.

## Blur and performance

The header fade on the shop, quests, leaderboard, friends and profile pages uses ten stacked `backdrop-filter` layers, and the game's modal backdrop uses one more. These are heavy on weaker devices, so `assets/js/core/graphics.js` switches them off by adding `no-blur` to the root element.

- **Auto (default):** the frame-rate probe draws an invisible test strip (in the page's own background colour) at the top of the page. Blur is skipped on data saver, reduced transparency, or devices reporting 2 or fewer cores or 2 GB or less memory. It also measures the frame rate for a moment after load and again on the first scroll, on every page, and if the median frame takes longer than 22 ms (under about 45 fps, as in iOS Low Power Mode) blur goes off. That verdict lasts 20 minutes and is renewed whenever a page measures slow again, so switching Low Power Mode off brings blur back. Browsers that expose the battery (Chrome on Android) also turn blur off at 20% or less when not charging. Without blur the header fade is made denser so it still covers the content scrolling under it.
- **On and Off:** the Blur control in the settings menu (and on the Settings page) overrides Auto. Choosing Auto again clears the saved verdict.
- **Styling:** the `.no-blur` rules sit next to the blur styles in `shop.css` and `modal.css`.

## Ads

Ads use Google AdSense's game ads (the Ad Placement API) and run only on the play page, from `assets/js/core/ads.js`.

- **Placements:** a full-screen ad when pressing Play again (every second restart, skipped right after a rewarded ad), and an optional rewarded button on the game-over screen that doubles that run's coins.
- **Turning on:** set `CLIENT` at the top of `ads.js` to the AdSense publisher ID (`ca-pub-...`). While it is empty no ad code loads at all. On localhost the ad tag runs in test mode, so test ads show without affecting the account.
- **Approval:** the site must be added and approved in AdSense, and game ads enabled for it. Until then the game plays normally and no ads appear. `ads.txt` has to be served from the root of the domain, which is the portfolio site.
- **Consent:** Google's own consent message for the UK, EEA and Switzerland is set up in the AdSense dashboard under Privacy and messaging. No code is needed.
- **Blocked or slow ads:** if the ad script is blocked or does not answer within two seconds, the game carries on without an ad.
- **Doubling coins:** `doubleCoins` in `api/game.js` pays the coins of the last accepted run once, matched to that run's signed token. The server cannot see whether the ad was watched, so the most anyone can gain from skipping the ad is the same coins again, once per run.
- **Content security policy:** the play page allows Google's ad hosts and inline scripts. If ads fail to show on the live site, check the browser console for blocked requests and add the host to the policy in `play/index.html`.

## Third person mode

The view screen (`mode/`, opened by the Play button on the home screen, with `assets/js/pages/mode.js`) stores the chosen view in `localStorage` under `dash:mode` (`classic` or `third`, helpers in `assets/js/core/mode.js`). `assets/js/pages/game.js` reads it and creates either `Game` (Classic) or `ThirdPersonGame` (`assets/js/components/thirdperson.js`). Both expose the same methods and hooks, so the page, HUD, quests and run submission are shared.

The cards on the view screen run the real engines as previews (`assets/js/components/modepreview.js`). `ClassicPreview` and `ThirdPreview` extend `Game` and `ThirdPersonGame`, pass `fill: true` so `fitStage` sizes the canvas to the card, and replace `tick` with a silent autopilot version that has no collisions, sounds or scoring. Their obstacles come from the spawner's `intro` list, so the preview only uses crates, spikes, gates and lane pairs. They use your equipped world and character.

- `lanes.js` holds the lane obstacles, coin layouts and spawner. It reuses the tier and spacing curve from `obstacles.js`, so obstacle and coin density per metre matches Classic.
- `perspective.js` projects the track, obstacles and coins onto the 2D canvas. There is no 3D library.
- `thirdperson.js` reuses `Runner` for jumping, double jumping and sliding, with height measured upwards from the ground. The camera sits `back` units behind the runner, and obstacles and coins are shifted by `back` while drawing. The runner is drawn between obstacles ahead of and behind it using `runnerback.js`, a rear-view rig (run cycle, lane lean, jump, double jump flip and roll) with per-character details such as ears, tails and packs. Classic and the shop previews still use the side-view sprite.
- Distance, speed, scoring and the numbers sent in `submitRun` are the same as Classic, so the same server checks in `api/game.js` apply to both views.
- `submitRun` takes a `mode` (`side` or `third`). Third person runs update `bestThird` and `weekThird` on the profile and write to the separate `dashBoardThird` and `dashWeeksThird/{week}/entries` collections. They do not change `best`, `vBest` or the score stats used by quests. The new collections need the same public read rule as `dashBoard` and `dashWeeks` in the Firestore rules.

  If the third person leaderboard shows "The leaderboard is not set up yet", the rules are missing. Add these to the Firestore rules next to the existing `dashBoard` and `dashWeeks` ones (the API writes with the Admin SDK, so clients never need write access):

  ```
  match /dashBoardThird/{uid} {
    allow read: if true;
    allow write: if false;
  }
  match /dashWeeksThird/{week}/entries/{uid} {
    allow read: if true;
    allow write: if false;
  }
  ```
- Roadside: `roadside.js` draws world themed props (buildings, cacti, pines, palms, lollipops, crystals and so on) down both sides of the track, chosen per world in its `SETS` table and dimmed with the day and night cycle. `perspective.js` also draws rails and sleepers on each lane.
- Camera: it follows the runner sideways with a small delay, without tilting the view or rising on jumps, so the surroundings stay steady. The camera height is set from the screen size so the runner always sits in the lower part of the view.
- Third-person crashes: `ragdoll.js` is a jointed Verlet body with gravity, bone lengths and collisions against the obstacles around the runner. `runnerback/ragdoll.js` draws the chosen character over its joints.
- Lane spawning: `LaneSpawner.clearance` delays a new group until no moving obstacle can run into something while it is still on screen, and `prune` drops coins that would end up inside an obstacle.
- Side hits: steering into something alongside bounces you back once and shows a warning. A second side hit within `WARY_TIME` seconds ends the run.
- Jump coins: a short, shallow crown (`CROWN`) sits over an obstacle. It is small enough to run through at the top of a jump at any speed, so nothing has to pull the coins in.
- Coins: `LaneSpawner.guide` puts a coin trail in a lane the new obstacles do not block, starting a little before them, so coins lead you to the safe lane. `snake` builds a trail that weaves between lanes, and `train` and `trainPair` add long carriages that must be dodged by changing lane.

## Announcements and releases

Announcements are posted from the Announcements page by the admin account. Each post has a tag (update, event, fix or news), a headline, details and an optional pin (up to three pinned).

Releases are automatic. Every push to `main` runs `.github/workflows/release.yml`, which runs `scripts/release.mjs`:

- It finds the latest `v*` tag and reads the conventional commits since it.
- `feat` bumps the minor version, `fix` and `perf` bump the patch, and `!` or a `BREAKING CHANGE` footer bumps the major. Other types alone do not release.
- A major version never needs those markers. Either put `[major]` anywhere in a commit message (or `[minor]` / `[patch]` to raise a release to at least that size), or run the workflow by hand in `release` mode with the `bump` input set to `major`, `minor` or `patch`. The manual input is exact and also releases when no commit would. The biggest of all the signals wins, so `[major]` beats a plain `feat`.
- The base version is the nearest `v*` tag behind `HEAD` (the highest one if several sit on the same commit), not the highest number in the repository. A stray or higher-numbered tag on an old commit cannot change the next version. If the computed tag already exists on a commit in this branch the script stops instead of making a duplicate.
- It creates the tag and a GitHub Release with notes grouped into features, fixes and maintenance. The release title is built from every feature and fix since the last tag (up to three named, then a count), not from one commit. The logic is in `scripts/release-lib.mjs`.
- It posts an update announcement through the API action `publishRelease`, once per version. Announcements are written for players, not developers: the title is plain (a hand-written title from `scripts/player-notes.json`, then the curated title in `scripts/release-titles.json`, then "New features and fixes"), and the body is a short bullet list with internal changes (`release`, `pwa`, `test`, `ci`, `build`, `deps`, `docs`) left out and no "and N more" count. For player-friendly wording, add a `Player: <one plain sentence>` line to a commit body, which replaces that commit's generated line, or add the version to `scripts/player-notes.json` with a `title` and `notes`, which replaces everything. GitHub release notes and titles stay developer-focused.

Setup:

- Vercel: add `RELEASE_SECRET` as an environment variable (any long random string).
- GitHub repository secrets: add `RELEASE_SECRET` with the same value.
- GitHub repository variables: add `DASH_API_URL` set to the deployed `/api/game` address.

After a release the workflow also commits `version.json` (with `[skip release]`), which the pages read to show the version at the bottom of each page and link to the announcements page. If the branch blocks direct pushes from Actions, that step is skipped and the label keeps the last version.

If a release commit is undone, amended or force pushed, the next push moves the existing tag to the new commit and updates its release and announcement in place instead of making another version. Add `[skip release]` to a commit message to stop a push from releasing.

Without the secret and variable the release is still created and only the announcement is skipped.

The workflow can also be run by hand from the Actions tab with a mode: `release`, `dry-run` (prints the next version and notes only) `backfill` (creates releases with notes for existing tags that have none, using the hand-written titles in `scripts/release-titles.json` where there is one, otherwise a title built from that release's commits) or `announce` (posts announcements for the latest releases, count set by the `count` input, a number or `all`, which is the default, with each release's original date; a version already announced is skipped) or `refresh` (rewrites the notes, titles and dates of existing releases and announcements).

## Settings

The gear button on every page opens a small menu with Music, Sound effects and Blur, plus an **All settings** button that opens the Settings page (`settings/`, `assets/js/pages/settings.js`). The page holds the same toggles plus the full Controls editor (keyboard and gamepad rebinding), and links to the guide, privacy notice and announcements. On the play page the menu has a **Controls** button instead, which opens the controls dialog, so changing keys never leaves a run.

- `components/settings-rows.js` builds the Music, Sound effects and Blur rows, shared by the menu and the page.
- `components/controls-ui.js` exports `createControlsEditor()` (used by the page and the dialog) and `openControls()`.
- Controls are stored in `localStorage` under `dash:controls` (see `core/controls.js`).

## Scrolling tabs

`assets/js/core/scrolltabs.js` makes a `.tabs` selector scroll sideways instead of squashing its labels. It is used on the shop, polls and announcements pages (including the tabs inside their forms). The sliding highlight follows the active tab and the strip scrolls it into view. Quests and the leaderboard have only two or three tabs, so they keep the fixed grid.

## Tests and checks

`npm test` runs the tests in `tests/`, and `npm run check:sw` fails if the service worker's file list is stale. After adding or removing files run `npm run build:sw`. `.github/workflows/test.yml` runs both on pull requests and on branches other than `main`.

## Not found page

`404.html` sends visitors to the not-found page on gabriellongshaw.co.uk, the same as the other sites.

## Structure

- `index.html`: home screen with an animated background and quick links to quests, leaderboard and friends
- `play/`: the game page
- `privacy/`: privacy and advertising notice
- `settings/`: sound, blur and controls
- `shop/`: the shop page
- `quests/`: daily and weekly quests
- `friends/`: usernames, friends and gifting
- `polls/`: polls, feedback and suggestions
- `profile/`: player profiles, friend actions and your privacy settings
- `leaderboard/`: weekly and all-time rankings
- `assets/js/core/`: audio and music, difficulty curve, theme, profile (guest and cloud saves), Firebase loader, cosmetics, worlds, quests, leaderboard, utilities
- `server/`: friends, gifting, privacy, blocking, polls and announcements logic used by the API
- `scripts/`: release automation (`release.mjs`, `release-lib.mjs`, `release-titles.json`, `player-notes.json`) and the service worker builder
- `tests/`: API and release tests
- `.github/workflows/`: release workflow
- `api/`: Vercel API that validates runs and owns coins, items, quests and scores
- `assets/js/components/`: game engines (Classic and third person), runner, characters, hats, obstacles, lanes, perspective renderer, world, particles, account UI
- `assets/js/pages/`: page entry points

## The platform

Shared code is not committed to this repository. Every deploy fetches it (`npm run build`, which Vercel runs through `vercel.json`) from the platform repo, so a new platform release reaches this game on its next deploy. The platform repo redeploys every game when a release is tagged. `platform.json` says which release: `"ref": "latest"` (the default), `"1"` for the newest 1.x.y only, or an exact tag like `"v1.2.0"` to pin. Set `PLATFORM_TOKEN` if the platform repo is private.

- The fetched files are listed in the generated block at the end of `.gitignore` and recorded in `platform.lock.json` (version, commit, hash of each file). `npm start` and `npm test` fetch them the first time, so a fresh clone just works. Only `scripts/platform.mjs` (the fetcher), `platform.json` and `vercel.json` are committed.
- Do not edit fetched files (`assets/js/core/*` and the other shared modules, `server/`, the shared pages, `scripts/platform/`, `sw.js`, `manifest.json`). `npm test` fails if you do, and the next deploy overwrites them. Make the change in the platform repo.
- `npm run platform` fetches again. `npm run platform -- --from ../arcade-platform` uses a local checkout while you work on both. `npm run platform -- --check` shows what would change.
- To take over a shared file, add its path to `ejected` in `assets/js/game/config.js` and commit it. It is yours from then on and no longer fetched.
- Colours, copy, firebase flags and metadata come from `assets/js/game/config.js`. The Firebase project is shared by every game and set in `assets/js/core/cloud.js`.
- The service worker (`sw.js`) is generated on every sync from the files a player downloads, so there is nothing to regenerate by hand. A weekly workflow runs the tests against the newest platform so a release that would break the next deploy shows up first.