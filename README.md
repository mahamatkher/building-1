# Building 1: 3D walkthrough

Double villa in Chad, built from the drawings in the parent folder (Immarna Construction, December 2026).

**To open it:** double-click `Open walkthrough.cmd` (needs Node.js), then use Chrome, Edge, Firefox or Safari (made for Safari 15 and later).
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
- Bougainvillea, olive trees, shrubs and plumed grass: built in `build/green.mjs` from scanned leaves and tufts, "Shrub 04" and "Grass Medium 01", Poly Haven (CC0).
- Travertine: "Travertine009", ambientCG (CC0).
- Grass, garden and pot plants, materials and clouds: Poly Haven (CC0).
- `build/slim.mjs` (furniture) and `build/plants.mjs` (plants, car) write `app/props.json`.

## Sources and limits
- Plan of the ground floor: `GROUND FLOOR 01 (1).pdf`. First floor, roof, south, street and east elevations: their own sheets.
- `GROUND FLOOR  000.pdf` shows a different house on a 15 x 30 m plot and is not used.
- No west or north drawing was supplied: the west side mirrors the east side, with the finishes of the dusk render.
- Furniture, plants, inside finishes, lamps, car and neighbouring houses are indicative.

## Check against the renders of 27 December 2026
Updated: organic pierced screens, travertine side box (east) and charcoal side box (west), stone on the sides of the front block, dark beige terrace volumes, oak-toned doors, warmer plaster, grey roof tiles with brown joints, darker yard paving, roof pergola with four armchairs, long grass planters, olive trees in stone planters, light lines and wall washers that come on in the evening.

Kept as before, because the renders differ from each other or from the drawings:
- Street gate: cream in the street view, wood in the annex view. Model: cream.
- Front face: plaster in two renders, travertine in the dusk view. Model: plaster.
- South-west corner: dark slats in the front view and on the drawing, stone in the dusk view. Model: slats.
- Front balcony: glass balcony in most renders, framed window in the front view. Model: balcony.
- Car: Land Cruiser V8, as asked, instead of the red hatchback.

## Changing the model
The page loads `app/app.js`, one file made from the other scripts. After any change in `app/*.js` or `style.css`, run `node bundle.mjs` from `build/`.
`app/model.js` holds the building. After moving walls or lamps, recompute the light from `build/`: `node bake.mjs 56` (about 1.5 minutes, needs WSL with g++).
Tests, from `build/`: `node navtest.mjs`, `node tourtest.mjs`, and with the server running `node ui.mjs desk`, `node ui.mjs phone`, `node rooms.mjs`.
