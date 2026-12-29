# Authoring Range exercises

[Pose Lab](https://range-workouts.placidwoodpecker5.chatgpt.site/lab.html) · [Sample movement](example-movement.json) · [JSON schema](movement.schema.json) · [Exercise types](../src/data/types.ts)

Pose Lab runs locally in the browser. A draft can be a single JSON object or a JSON array. Only import exercise data. There is no need to run contributed scripts or grant collaborators access to workout history.

## Divide the work

Give each contributor a movement family and a unique ID prefix. Keep one exercise or small pack per JSON file and a short list of IDs under review. Work independently on setup, motion, coaching and tags. Have a second reader check that the verbal cues line up with the animation, in both directions. Keep renamed moves, mirrored sides and different hold times under the same ID.

1. Choose a close starting point in Pose Lab or use **Load JSON**. The first entry, Overhead reach, is a worked example outside the training library.
2. Open **Exercise details and safety tags**. Give a genuinely new movement a distinct lowercase ID. Choose primary and secondary muscles, skill, rarity, type, supported position, equipment and floor tags. Record aliases in the JSON file if needed.
3. Write five short cues. Say how to start, what to move, when to breathe, what to avoid and how to reduce the demand. Explain pain-free range and stable support. Use simple sentences for the spoken guide. Write the left side first. Mirroring swaps left and right in cues while preserving terms like “right angle.”
4. Press **Apply details**. Pick a thumbnail to edit that keyframe. Choose the joint group, the model's left or right side, and use the XYZ sliders. **Insert pose** interpolates halfway to the next pose. At the end it duplicates the final pose for you to adjust. Use Preview clip to rotate, mirror, slow down or inspect the result.
5. Check every frame, especially the halfway positions and pressure on joints. Aim for comfortable range, consistent foot placement and realistic support points. Review any warnings. Automated checks identify possible errors, never medical clearance.
6. Use **Export exercise** to save JSON to Files. Export before switching movements or closing the tab. The public app library and personal training records are untouched by this editor.

## How keyframes work

Each pose is absolute relative to the pelvis. X points toward the model’s left, Y up, Z forward. Vectors are normalized. The arm pair describes shoulder to elbow, the elbow pair describes elbow to wrist, and the hand pair describes wrist to fingertips. The lower body uses thigh, shin and foot in the same pattern. Pair order is left then right. The solver maintains segment lengths while interpolating. Use an offset in meters to anchor the feet and lift for a supported or elevated position.

A static stretch should travel from setup into a sustainable position. The live stretch timer holds the final pose before easing out. Dynamic and strength movements normally return along their path. Use the cycle flag only for an animation that ends at its starting point. Camera angle is horizontal yaw in degrees. Prefer a view where the target joint, primary muscles and equipment are readable together.

## Safety and classification

Include every part that may touch the ground during **entry, exercise and exit**. Mats still count. Record supports like chairs and walls separately as equipment. Include shoe soles for standing setup even if a later phase is elevated. A lying exercise and a bench-supported exercise can have different floor tags. Verify actual transitions because a solver only sees the keyframes supplied.

Difficulty 1 means beginner, 2 intermediate, 3 advanced. Rarity runs from 1 Common, 2 Familiar and 3 Uncommon to 4 Rare and 5 Hidden gem. Treat these as editorial estimates. A niche routine can still be gentle. Avoid prescribing a specific weight or requiring pain, breath holding, bouncing, forced joint motion or end-range strain. Seek qualified human review of technique and contraindications, especially before adding advanced work.

## Validate and assemble

From the repository root, run `npm ci`. To test the pipeline without changing the catalog, run the following.

```sh
npm run library -- check docs/example-movement.json
npm run atlas -- demo
```

For a batch, give each author a separate folder. The check command reads files in each named directory, accepts only JSON, checks shape, ranges and unknown fields and compares IDs, names and joint paths against the collection. Fix the source draft and repeat when a check fails. Place only exercise JSON in the input folders. Do not mix in the schema file.

```sh
npm run library -- check incoming/upper incoming/lower incoming/gym
```

After reviewing the movements in Pose Lab, use the following to append the accepted files. The add command writes the combined data file with one atomic rename. Run it from a single integration checkout, after gathering the individual packs. An ID that is already in the library is rejected. To revise an existing movement, edit the original definition while preserving its ID.

```sh
npm run library -- add incoming/upper incoming/lower incoming/gym
npm run posters
npm run atlas -- all
npm run library -- catalog
npm run validate
```

The catalog command prepares a spreadsheet-friendly CSV, example and schema in `.cache/reference/`. Update the corresponding documentation files when the catalog changes. Copy the CSV with LF line endings. Commit the additions, updated poster index and changed poster sheets together. Review a new set of full-size renders before publishing.

## Offline rendering tools

The test suite runs every built-in movement through name lookup, import, sharing, a complete timed or manually confirmed session and backup restoration. It checks each declared contact exclusion and 500 reproducible combinations of planning constraints. A passing test confirms app behavior for those inputs. Check the physical setup, movement, exit and mirrored cue text separately.

- `npm run atlas -- all` produces skeleton proof sheets and JSON diagnostics under `.cache/atlas/all/`.
- `npx tsx scripts/studio.ts lower lo-standing-quad` renders one shaded model. `GROUP=review POSE=0.5 WIDTH=300 npx tsx scripts/studio.ts upper` renders a whole family. Optional settings include ANGLE, TILT, COLS, ROWS and MIRROR=1. Output goes to `.cache/studio/`.
- `STILLS=1 npm run reel -- up-side-bend lo-draw-bow gym-goblet-squat` makes portrait guide cards. Omit STILLS to export a silent MP4 with FFmpeg and libx264 installed. Set OUT_DIR to choose a destination. Inspect text wrapping and equipment before sharing. Only the small posters and joint data ship to the phone.
- `npm run posters` regenerates all preview sheets and the ID map. With a sheet number, such as `npm run posters -- 0`, it regenerates only that sheet. Use a full run when ordering or adding movements.
