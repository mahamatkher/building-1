# Building 1: 3D walkthrough

Double villa in Chad, built from the drawings in the parent folder (Immarna Construction, December 2026).

**To open it:** double-click `Open walkthrough.cmd` (needs Node.js), then use Chrome, Edge or Firefox.
`app/` is a plain static site: copy it to any web host to publish it.

## Controls
- Click a room on the plan to go there, or click the floor to walk. Arrow keys / WASD and mouse drag also work.
- Guided tour, outside view, floor-by-floor cut view, hour of the day, lights, 3 finishes, ruler, drawings.
- French, English, Arabic.

## Picture quality
While you move, the picture is drawn fast. When you stop, it is refined 24 times (16 on phones), then drawing stops until something moves: smooth edges, soft sun shadows, contact shadows, reflections in polished floors (`app/refine.js`).

## Credits
- Car: "Toyota Land Cruiser J200 2017" by David_Holiday, Sketchfab, CC BY 4.0 (https://sketchfab.com/3d-models/toyota-land-cruiser-j200-2017-374e85a6e18743429f6d9c0e7bbffb3c), cleaned and simplified with `build/car.mjs`. The credit line in the app must stay.
- Palms: "Coconut Palm" (https://sketchfab.com/3d-models/none-26e787f2ff2e4c0fb004c3b0210805a3) and "Curly Palm" (https://sketchfab.com/3d-models/none-00f2b57dd0e844edbeb116034fa471ec) by evolveduk, CC BY 4.0.
- Bougainvillea: phone scan "Bougainvillea [Day 26]" by Keith Ito, CC BY 4.0 (https://sketchfab.com/3d-models/none-83fa4bf428f7444c80b8ca67d3f43477), cut out and turned into a light relief.
- Grass, garden and pot plants, materials and clouds: Poly Haven (CC0).
- `build/slim.mjs` (furniture) and `build/plants.mjs` (plants, car) write `app/props.json`.

## Sources and limits
- Plan of the ground floor: `GROUND FLOOR 01 (1).pdf`. First floor, roof, south, street and east elevations: their own sheets.
- `GROUND FLOOR  000.pdf` shows a different house on a 15 x 30 m plot and is not used.
- No west or north elevation was supplied: the west side mirrors the east side.
- Furniture, plants, inside finishes, lamps, car and neighbouring houses are indicative.

## Changing the model
`app/model.js` holds the building. After moving walls or lamps, recompute the light from `build/`: `node bake.mjs 56` (about 1.5 minutes, needs WSL with g++).
Tests, from `build/`: `node navtest.mjs`, `node tourtest.mjs`, and with the server running `node ui.mjs desk`, `node ui.mjs phone`, `node rooms.mjs`.
