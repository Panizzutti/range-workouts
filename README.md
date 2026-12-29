# Range

A touch-first stretching and strength coach for iPhone. The workout library, timers, personal history and training plans live on the device. The optional online coach is a separate, authenticated service.

## Authoring exercises

Use Node 22.13+ and run `npm ci`. Start with [the example movement](src/data/demo.ts) and [the data format](src/data/types.ts).

1. Give the movement a stable ID and descriptive name. Treat mirrored sides, time changes and renamed variations as one entry.
2. Include every surface contact during setup, movement and exit. A mat still counts as ground contact. Add all required equipment. The dirty floor filter permits shoe soles only.
3. Include a starting position, a controlled movement, breathing guidance, a specific form warning and an accessible alternative. Use comfortable ranges, never a pain target.
4. Define at least two keyframes using pelvis-relative directions. The pose solver interpolates the joints at fixed lengths. Record the left side first. Rotate the camera with `angle` to make the action visible.
5. Run `npm run atlas -- demo` (or replace `demo` with the module name). The review sheets and JSON findings are in `.cache/atlas/<module>/`. The green side is the model's left. Review the poses and all cautions individually. These checks do not constitute a medical assessment.
