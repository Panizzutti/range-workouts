# Range

[Open Range](https://range-workouts.placidwoodpecker5.chatgpt.site/) · [Exercise catalog](docs/Range-exercises.csv) · [Watch four demonstrations](docs/Range-coach.mp4) · [Pose Lab](https://range-workouts.placidwoodpecker5.chatgpt.site/lab.html)

Range is a stretching and strength tracker for the iPhone Home Screen. Build a session by telling Coach what you need, hit Start and follow the countdown. Range saves locally first. You can also enable ChatGPT account sync.

<p align="center">
  <img src="docs/up-side-bend.webp" width="31%" alt="Standing side bend with the left obliques highlighted">
  <img src="docs/lo-draw-bow.webp" width="31%" alt="Qigong archer weight shifts with a form cue">
  <img src="docs/gym-goblet-squat.webp" width="31%" alt="Kettlebell goblet squat with the quads highlighted">
</p>

These previews use the app’s actual 3D mesh, poses and cues. The app also lets you rotate, zoom, switch sides, slow down and scrub through the movement.

## Install on iPhone

<a href="docs/Range-install.png"><img align="right" width="216" src="docs/Range-install.png" alt="Scan this QR code to open Range in Safari"></a>

1. Open [Range](https://range-workouts.placidwoodpecker5.chatgpt.site/) in Safari. Tap **Share → Add to Home Screen**. Choose **Open as Web App** if offered and tap **Add**.
2. Launch **Range from the new icon** while online. Open **Settings** and wait for **Ready offline**. The first download includes the complete exercise library and 3D demonstrations.
3. Switch to Airplane Mode. Tap **Settings → Ready offline → Check this device** to verify the contents of every saved app file, test a local write and read, and check device support. Request persistent storage if offered. Tap **Test sound** in Settings. Turn up media volume and choose a downloaded English voice in iOS if needed. Start a short session to check audio and movement playback.
4. Save an initial backup through **Settings → Backup & restore → Save full backup → Save to Files**. You can choose iCloud Drive. Repeat after important changes.

[Share the installation card](docs/Range-install.png) with friends or tap **Settings → Share Range**. Only the public app link is shared. Each installation keeps its own history.

Keep the app visible while training. The screen wake lock depends on iOS, battery settings and browser support. Range pauses when hidden so an interruption cannot silently complete your session. If the device suspends playback, open Range and tap Resume. If WebGL is unavailable, the pose viewer keeps the joint animation and controls available.

At the end of a session, wait for **Saved on this device**. If the browser runs out of storage or another window has changed the profile, use **Back up unsaved changes** before closing that window. Save both profiles separately if you need changes from each one. A failed restore leaves the active profile in place.

Safari and a Home Screen installation may keep separate data. Use the same icon each day. Back up before removing the app, clearing Safari data, changing devices or changing where you open Range. Storage can be evicted if space runs low. Reopen online and use **Settings → Offline & iPhone setup** to repair a missing download. If an update is waiting, close all Range windows after training and reopen.

## Optional ChatGPT account sync

Open **Settings → Account & sync** in the [hosted app](https://range-workouts.placidwoodpecker5.chatgpt.site/#account). Sign in with ChatGPT. Check the account and choose **Enable sync** to upload this device. On a new phone sign in with the same account and select **Use cloud copy**. If the cloud has a profile, choosing either copy replaces the other. Export a backup first. Use a personal device. Signing out leaves the locally accessible profile in place.

Range saves on the device before syncing. With the app open, it checks after edits, when the network returns, on focus and periodically while visible. Finish or discard an active workout before syncing. If both copies changed, choose one in Settings. There is no automatic merge. **Turn off sync on this device** disconnects just this installation. **Delete cloud copy** removes the remote profile and leaves a version marker to prevent stale uploads. Other devices keep their local copies. Keep separate Files backups for recovery from accidental changes.

The Sites Worker saves a JSON file per site-specific ChatGPT identity in the managed R2 bucket bound as `BUCKET`. The request limit is 5 MB. Files include history, measurements, notes, saved routines, schedule, preferences, custom moves and favorites. API usage, active timers and Files backup dates stay local. Site administrators may access stored information. This is separate from ChatGPT conversations and API billing. A static export has no account server. Never enable the storage binding on another host without a trusted identity gateway that removes client-supplied identity headers.

## Try a session

Try the [six-minute Rare standing flow](https://range-workouts.placidwoodpecker5.chatgpt.site/#routine=rare) in **Today → View all**. Seven beginner movements include cloud hands, an arm wave and archer weight shifts. Only shoe soles touch the floor. No gear is needed. The six minutes include the default preparation and side switches.

- **Coach** understands requests like “10 minutes of gentle hip and shoulder stretches, dirty floor, no equipment” and “5 minutes of rare seated mobility in a chair.” Try Shorter, Shuffle or Rare version. Check the interpreted filters and time estimate before starting.
- **My library** in Coach preferences lets you ask for “my favorites only”, “no repeats” for the last seven days, or “only new moves” for exercises you have never logged. The check runs on the device. Skipping a movement leaves it available. A saved routine keeps its original selection when you repeat it.
- **Adjust all** changes a whole routine in one go. Try “6 standing stretches, 25 seconds each, no equipment” or “4 gym exercises with dumbbells, 3 sets of 8, 90 seconds rest.” Explicit exercise counts take priority over the duration estimate. A shorter limit may apply for a particular stretch. Raising the rep target clears previous loads in the adjusted copy.
- **Explore** has 500 stretching and mobility movements and 300 strength and conditioning exercises. Tap a body region or filter by muscle, equipment, position, style, difficulty, rarity and floor contact. Open a movement to see setup, action, breathing, form checks, an easier option, the muscle map and your history.
- **Dirty floor** allows only shoe soles on the ground, including setup and exit. A mat counts as ground. Chairs, walls and benches are separate supports, so choose the equipment you have and check that it is clean and stable. You can exclude hands, knees, head and other body parts individually. **Settings → Always avoid** persists across searches, imports, plans and swaps.
- **Make shoes only** and **Replace conflicts** preview a revised copy. Alternatives must share a primary target and cannot be harder. If a replacement is unavailable, the conflict stays visible and Start stays disabled.
- **Create routine** lets you set the dose, choose one or both sides, reorder moves, link exercises into circuits and add notes. Save or schedule it once or weekly. The **Share** action creates a workout link for friends. Their own exclusions apply. Workout links omit personal loads, notes and history. Anyone holding a link can read its routine name, targets and timing.
- **Train** offers spoken cues, timed side changes, optional extra time and automatic logging of completed intervals. A gym set waits for confirmation. Use last set, plus and minus, or type or dictate “42.5 kilos for 8, effort 7”. Label warm-ups, drops and other set types, add sets, and check plate loads. Open the demonstration full screen to see a larger timer.
- **Log workout → Log a past session** accepts notes and iPhone keyboard dictation. Try “Yesterday I did bench press 2 sets of 8 at 45 kg, then calf stretch 30 seconds left only”. Check each field and tap **Confirm completed sets**. For several movements, use “then” or a new line.
- **Progress** shows a calendar, streaks, training volume, time, individual exercise trends, estimated strength records, muscle distribution, side balance and optional mobility measurements. Tap a measurement to track changes. Estimates and exercise time are different from a direct measurement of flexibility.

## Make Range fit your training

- In [Coach](https://range-workouts.placidwoodpecker5.chatgpt.site/#coach), set your filters and tap **Remember preferences**. Dynamic filters use your current favorites and recent training when you return. Try “Gym, 15 minutes, I hate lunges.” Review the matches under **Always avoid** before confirming a lasting exclusion. To undo, expand **Settings → Excluded exercises**. **Forget saved defaults** leaves permanent exclusions alone.
- Choose **Swap** in a routine or **Swap exercise** before logging a movement in a live workout. Range looks for a shared primary muscle at the same or lower difficulty, keeps the timing mode, checks equipment and exclusions, and favors similar movements and favorites. A live swap pauses the session and clears the old exercise’s weight and note.
- Open [Gym & weights](https://range-workouts.placidwoodpecker5.chatgpt.site/#gym) to create and select equipment profiles manually. Range remembers the last weight separately for each profile. There is no location tracking. Use **Progress → All history** to filter by gym. To correct a session, tap **Edit → Session gym**.
- **Automatic progression** and **Next set tips** are independently off by default. On supported lifts, progression can prefill a small increase after two qualifying days at the same weight. It requires the target sets and reps on all sides, a logged effort of 1–7 out of 10 on every working set, at least 48 hours since the last session and an increase no greater than 5%. Review the weight before lifting. Use **Undo** to decline. The separate tips offer options for a subsequent set without logging anything.
- In [Strength programs](https://range-workouts.placidwoodpecker5.chatgpt.site/#programs), preview full body twice a week, upper/lower four times or push/pull/legs three times. Schedule one, four or eight weeks. Missing main exercises or conflicting calendar dates block scheduling. You can remove the remaining sessions and keep completed logs.
- In [Progress](https://range-workouts.placidwoodpecker5.chatgpt.site/#progress), tap a muscle and choose its primary or secondary role. Graphs show logged work for that role. A set can involve several muscles. Avoid adding totals across muscles.
- [Training review](https://range-workouts.placidwoodpecker5.chatgpt.site/#insights) waits for **Analyze my history once** each time. It compares the last 28 days with the previous 28 and offers a next step when possible. This runs on the device, excludes notes and makes no AI request. Account sync remains a separate choice.

### Read the muscle highlights

Try [Qigong archer weight shifts](https://range-workouts.placidwoodpecker5.chatgpt.site/#exercise=lo-draw-bow). Choose **Primary**, **Secondary** or **Both** in the viewer or the Muscles tab. Mint marks the main targets and violet marks secondary targets. The map and 3D coach share the same selection. These regions illustrate the guide’s targets. Individual muscle activation varies with form, anatomy and load.

![The same standing pose showing primary targets in mint, secondary targets in violet, and both together](docs/Range-muscles.png)

## Ways to build

| Mode | How it works | Connection |
| --- | --- | --- |
| On device | A local English request parser and a rules-based planner pick from the eligible library. Set filters explicitly for important constraints. | Offline |
| ChatGPT | Open Coach, type the request, choose Import and copy the workout prompt. Paste it in ChatGPT, copy the JSON reply and paste it back for review. Plain-text notes work too. | Only ChatGPT needs a connection |
| OpenAI API | An optional server endpoint uses the Responses API and structured outputs. It checks the signed-in owner, allowed exercise IDs, sets and timings. | Online, configured owner only |

When constraints leave too few matches, Range reports the closest duration or explains that no plan fits. Rarity is a 1–5 editorial estimate of how often a movement is seen in general training. It is separate from difficulty. Level 4 means Rare and 5 means Hidden gem.

## Safety and privacy

Warm up with a few minutes of easy movement. Work at mild tension and keep breathing. Choose a stable surface, secure supports and a load you control. Read each guide before trying unfamiliar exercises. Stop for pain, tingling, numbness, dizziness or loss of control. Use qualified guidance for injuries, medical conditions, advanced movements and unfamiliar equipment. The demonstrations illustrate approximate positions. Automated geometry checks cannot verify that any movement is safe for an individual.

Range uses IndexedDB with browser storage as a fallback. Cloud sync is off until you choose a copy in Account & sync. The site host still handles ordinary web requests. Full JSON backups include settings, custom variations, notes, measurements, sessions, routines and on-device usage counts. They are unencrypted. Keep backups private. Restore from Files after checking the preview. Restoring replaces the current profile on that device. The History CSV is for analysis. To move from Strong, export its CSV, then use **Settings → Import from Strong** to check units, map unfamiliar names and review entries.

The online coach sends the request, training preferences, eligible built-in movements and prior plan targets when relevant. Sharing a brief seven-day training summary requires a separate opt-in for each request. Responses use `store: false`. API billing and provider data policies apply. Avoid personal medical details. The local planner and ChatGPT paste flow work without a site API key.

## Run and verify

Use Node.js 22.13 or later and npm. The lockfile pins the dependencies.

```sh
npm ci
npm run dev
npm run validate
```

The development server serves the app and `/lab.html`. The service worker runs in a production build on HTTPS or localhost. `npm run validate` runs the unit and UI integration tests, type-checks, builds the browser assets and server, and checks production files, caching, failed downloads, repair and API isolation. See the [iPhone acceptance checklist](docs/iphone.md).

Deploy the contents of `dist/client` at the root of a dedicated HTTPS origin for standalone offline use. The app uses root-relative paths, a root-scoped service worker and URL fragments. Opening the files directly from Files does not install a web app. The static build supports on-device planning and copy/paste. `dist/server/index.js` is the complete Sites Worker with the same assets and the authenticated API routes. The public GitHub repository is the source mirror.

### Activating the optional online coach

A public visitor cannot spend the owner's API credits. On ChatGPT Sites the owner signs in from **Coach → AI access & privacy**, opens **Owner setup** and copies their site-specific ID. In the site's trusted runtime configuration, set `RANGE_OWNER_ID` to that ID. Provision `OPENAI_API_KEY` as a server secret with the OpenAI Developers integration. Never place a key in browser code, browser storage, the repository, a backup or a chat message. `OPENAI_MODEL` can optionally select a Responses model that supports strict JSON Schema. Redeploy after configuration and check that Coach shows connected access only for the owner.

The Worker trusts the identity injected by the Sites gateway. On another host, keep the API disabled until an authenticated gateway strips client-supplied identity headers and injects its own verified user ID. In-memory request limits are per running Worker. Configure spending controls on the OpenAI project. The in-app monthly counter covers successful plans on this device only.

## Add movements

See the [authoring guide](docs/authoring.md) for Pose Lab, JSON packs, validation, previews and offline 3D animation export. [Sources and acknowledgments](THIRD_PARTY.md) list the mesh, artwork, fonts and other third-party components.
