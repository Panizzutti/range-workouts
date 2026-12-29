# Range

A touch-first stretching and strength coach for iPhone. The workout library, timers, personal history and training plans live on the device. The optional online coach is a separate, authenticated service.

## Authoring exercises

Use Node 22.13+ and run `npm ci`. Start with [the example movement](src/data/demo.ts) and [the data format](src/data/types.ts).

1. Give the movement a stable ID and descriptive name. Treat mirrored sides, time changes and renamed variations as one entry.
2. Include every surface contact during setup, movement and exit. A mat still counts as ground contact. Add all required equipment. The dirty floor filter permits shoe soles only.
3. Include a starting position, a controlled movement, breathing guidance, a specific form warning and an accessible alternative. Use comfortable ranges, never a pain target.
4. Define at least two keyframes using pelvis-relative directions. The pose solver interpolates the joints at fixed lengths. Record the left side first. Rotate the camera with `angle` to make the action visible.
5. Run `npm run atlas -- demo` (or replace `demo` with the module name). The review sheets and JSON findings are in `.cache/atlas/<module>/`. The green side is the model's left. Review the poses and all cautions individually. These checks do not constitute a medical assessment.

## Pose Lab

Start the local development server with `npm run dev` and open `/lab.html`. Choose an exercise, rotate its 3D model and click a keyframe to edit world-space directions. Mirror, insert or remove poses. Export the edited movement or copy the keyframes back into your exercise module. Changes in the lab stay local until you explicitly export them.

Run `npm run atlas -- all` for skeleton diagnostics. To review the shaded 3D figure without a graphics context use `npx tsx scripts/studio.ts lower lo-standing-quad` or `GROUP=review POSE=0.5 WIDTH=200 npx tsx scripts/studio.ts upper`. Sheets appear under `.cache/studio/`. Optional settings include ANGLE in degrees, TILT, COLS, ROWS and MIRROR=1.

See [sources and licensing](THIRD_PARTY.md).
