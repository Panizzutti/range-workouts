# iPhone acceptance checklist

This is a manual test plan for a physical device. Record the model, iOS version, Safari or Home Screen context, available storage, sound output, and result for each trial. Keep test profiles separate from existing training data.

## Installation and updates

- Open the public HTTPS address in Safari. Confirm the Range icon, title and full-bleed safe area in portrait and landscape. Use Share → Add to Home Screen, then start the app from its icon while online.
- Confirm Settings shows Ready offline. Close the app, switch to Airplane Mode and relaunch. Tap **Settings → Ready offline → Check this device**. Confirm that all saved files pass verification and the temporary storage test succeeds. Test the fallback guide on any device without WebGL 2. Check Today, search, a first and a last library movement, playback, a custom plan, history, settings and Pose Lab. The online coach should remain unavailable.
- Begin an online download with a clean test installation and interrupt it. Reconnect and use Retry download. Check for an update during a session. The session should continue without reloading. Close every window after finishing and reopen to pick up the update.
- Examine text at standard and large iOS font sizes. Scroll through a long guide, rotate the phone and open the keyboard in a sheet. The active input and dismissal controls must stay reachable.

## Library and hands-free sessions

- Turn on Dirty floor. Search for a floor push-up and a wall push-up. Only the wall-supported movement should pass when a wall is available. Set Always avoid for hands and verify filters remain locked. Open a shared plan that conflicts and confirm Start is disabled until fixed.
- Ask for “10 minutes of rare shoulder and hip stretches, dirty floor, no equipment.” Verify all returned movements target those groups, use shoe soles only, require no equipment and have ratings of 4 or 5. Try an impossible request and confirm the app keeps the filters.
- Open a one-sided movement. Inspect left and right instructions, focused muscle, rotation, pinch, zoom, full screen, slow motion and scrubber. Switch to low-power mode and verify controls remain responsive.
- Tap Test sound. With voice and tones enabled, start a short timed session, watch the countdown, switch sides, add ten seconds and pause. Check the focus view and test a Bluetooth audio route if used. Verify the app records only completed holds.
- During a hold, lock the screen, answer a call or switch apps. On return, expect a paused session. Restart mid-session and resume. Skip a move and finish early. Compare the log to actual completed intervals.

## Coaching preferences, muscles and swaps

- Save a rare, standing, shoes-only preference in Coach. Close and reopen the Home Screen app. Request “Gym, I hate lunges.” Inspect the matched list, confirm a subset and make sure only those exercises are permanently hidden. Forget saved defaults, then undo the exclusions in Settings.
- Open Qigong archer weight shifts. Isolate mint primary targets, violet secondary targets and both. Switch between animation and Muscles and verify the selection follows. Try the overhead triceps stretch and mirror the active side. Inspect the fallback drawing if WebGL is unavailable.
- Begin a circuit, skip a movement, log another and swap the skipped movement in a later round. Check the original weight clears, the session remains paused and the other log is intact. Undo and check which set reopens.
- In Progress, tap a muscle and compare primary and secondary charts. Open Training review with Airplane Mode on. Confirm no review appears before opt-in. Run it, clear it and reopen to confirm a new tap is required.

## Gym, history and privacy

- Create two equipment profiles. Switch between them and check that available moves and last weights follow the active gym. Filter the history calendar by gym and change one session’s gym in Edit. The active selection should stay unchanged.
- Verify that both weight switches start off. Test each independently. Review any proposed weight before logging, decline with Undo, and verify that a missing effort rating prevents progression.
- Preview a week in each program, then schedule four weeks. Try scheduling the same dates again. Remove upcoming sessions and check that completed records remain.

- Enter a previous working set. Start the same lift, use the last set shortcut, dictate a new load, alter a rep count and select a warm-up tag. Add another round, change exercises before logging a set and confirm only intended entries are saved.
- Paste a two-movement log with one side specified. Inspect review and date. Switch kg/lb and compare loads. Record the same mobility measurement twice, switch units and inspect the graph.
- Schedule weekly across a daylight-saving boundary. Check the same local weekday and verify that scheduling again produces no duplicate.
- Export a JSON backup to Files. Review it in a separate test installation before replacing that profile. Check counts, notes, measurements, settings, schedule and any paused timer. Try a broken copy and ensure the profile stays unchanged.
- In two test windows sharing the same browser storage, edit a routine in one window and complete a set in the older window. Check that the older copy offers a backup and does not report a successful save. Save the copy before reloading. Check the same conflict during a restore.
- Share a guide and a routine. Open them on another phone. Check that they omit personal history, notes and numeric weights and that the other phone's exclusions still apply.
- Confirm an anonymous visitor can use local features and cannot invoke the paid API. Once provisioned, check the signed-in owner flow and the opt-in seven-day summary separately.
