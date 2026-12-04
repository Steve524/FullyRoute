# Titan Student Union floor plans

These three synthetic interiors use the same exterior outline and courtyard opening
from the supplied Titan Student Union image. Room uses, numbers, and vertical
circulation are illustrative. The source image supplies the footprint only.

| Floor | CSV floor number | Numbered rooms and cores |
| --- | --- | --- |
| Lower Level | 0 | 27 |
| Standard Level | 1 | 22 |
| Level 2 | 2 | 16 |

- [All three plans](all_floor_plans.png) shows the floors at the same scale.
- Each floor in [plans](plans) has a transparent PNG and an editable SVG.
- [rooms.csv](rooms.csv) contains rooms, stairs, and elevators.
  [corridors.csv](corridors.csv) contains the numbered circulation segments.
  Both join to [floors.csv](floors.csv) by `floor_id`. [buildings.csv](buildings.csv)
  contains the source-image and mask records. Paths are relative to this folder.
- Keep `room_number` as text to retain identifiers such as `000S1`.
  Matching `core_id` values identify the same stair or elevator across floors.
- Coordinates normalize the full 654 × 425 source canvas to 0–1000 on each axis.
  X increases right and Y increases down. For PNG positions, multiply X by
  1962/1000 and Y by 1275/1000. `polygon_json` contains ordered vertices of
  each space after clipping to the footprint. Door sides use the orientation
  of the drawing.
- The footprint mask uses the largest connected navy region in the supplied
  raster, fills the enclosed letter cutouts, and preserves the courtyard opening.
