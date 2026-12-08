# FullyRoute — 3-Minute Demo Walkthrough

A timed, click-by-click script for recording the FullyRoute demo video. Each segment lists **what to do on screen** and **what to say**. The narration is about 320 words (~2¼ minutes of talking), which leaves breathing room for clicks inside 3:00.

---

## Before you hit record (5 min prep)

| ✔ | Step |
|---|------|
| ☐ | Start the app: `npm run dev` (or `pnpm dev`), then open **http://localhost:8443** |
| ☐ | Use a **desktop browser window ~1440×900**. The map and sidebar sit side by side at this width |
| ☐ | Zoom the browser to **100%** and hide bookmarks bar / other tabs |
| ☐ | **My classes** tab: if a schedule is already loaded, click **Remove** so the demo starts clean |
| ☐ | Make sure **Step-free**, **Cut through buildings** and **Color-code buildings** are all **off** |
| ☐ | Close any open floor-plan dialog (Esc) and reset the map (⤢ button) |
| ☐ | Optional: have a second tab ready with the "share link" from Segment 4 |
| ☐ | Google sign-in only works if `VITE_GOOGLE_CLIENT_ID` is set in `.env.local`. Otherwise, **skip it** and use "Try a sample schedule" |

**Recovery deep links.** If anything goes wrong mid-take, paste one of these to jump straight back in:

| Jump to | URL |
|---|---|
| Campus route TSU → EC 610 | `http://localhost:8443/?from=bldg-tsu&to=bldg-ec&room=EC-610` |
| Same route, step-free | `http://localhost:8443/?from=bldg-tsu&to=bldg-ec&room=EC-610&accessible=1` |
| Off-campus start point | `http://localhost:8443/?from=bldg-tsu` → then click the **Nearby** tab |

---

## Timeline at a glance

| Time | Segment | Feature shown |
|---|---|---|
| 0:00 – 0:15 | 1. Hook | The problem and the app |
| 0:15 – 0:55 | 2. Campus directions | Building search, room-number search, route map, turn-by-turn steps, cut-through, step-free |
| 0:55 – 1:35 | 3. Indoor directions | Floor plans from posted evacuation maps, elevator/stairs, floor switcher, posted plan |
| 1:35 – 1:50 | 4. Share a route | Copy link → link restores the route |
| 1:50 – 2:25 | 5. My classes | Schedule upload (PDF / .ics / CSV), review flagged classes, "Route to class" |
| 2:25 – 2:50 | 6. Nearby (2-mile area) | Off-campus places, categories, walk vs. drive routes |
| 2:50 – 3:00 | 7. Wrap-up | Color-code buildings, closing line |

---

## Segment 1 — Hook (0:00 – 0:15)

**On screen:** App home page, full campus map visible.

**Say:**
> "New students, visitors, even seniors — everyone at Cal State Fullerton has had that moment of *'where is this room?'* FullyRoute gets you from wherever you are on campus to the exact classroom, and even to food or transit nearby."

---

## Segment 2 — Campus directions (0:15 – 0:55)

**Do:**
1. Click **Start → "Where are you now?"**, type `Titan Student`, pick **Titan Student Union (TSU)**.
   *(Alternative: click a building directly on the map. The first click sets the start, the second sets the destination.)*
2. In **Room number**, type `EC 610` and press **Enter**. The destination fills in automatically as **Education-Classroom**.
3. Click **Get route**.
   - The orange path appears on the map with **start door** and **arrival door** markers.
   - Sidebar shows **"Walking route · 440 yd · ~5 min"** and 10 numbered turn-by-turn steps with landmarks ("Head northeast toward TSU", "Turn left at CPAC", "Turn right at EC").
4. Toggle **Cut through buildings** on. The route shortens to **~400 yd** by walking through a building. Toggle it back off.
5. Toggle **Step-free route** on. A **STEP-FREE** badge appears and the route avoids stairs and inaccessible doors.

**Say:**
> "I'll start at the Student Union. Instead of picking a building, I can just type the room number from my schedule, EC 610, and FullyRoute figures out the building. Get route draws the walk on the campus map, picks the best doors on both ends, and gives me turn-by-turn steps with distance and time. I can let it cut through buildings to save time, and with one switch get a step-free route that avoids stairs."

---

## Segment 3 — Indoor directions (0:55 – 1:35)

**Do:**
1. Under the route steps, click **Continue inside to a room →** (or the **Continue to room EC-610** card).
2. The floor-plan dialog opens. Point out the subtitle: **"From the posted evacuation plans."**
3. Read the indoor steps: **Enter through the doors by the elevators → Walk to Elevators 1–2 → Take the elevator to the 6th floor → EC-610 is on your left.**
4. Click **Prefer: Stairs**. The steps change to **Walk to Stair 2 → Take the stairs to the 6th floor**. Click back to **Elevators**.
5. Click floor **1**, then **6** on the floor switcher to show the route continuing upstairs; the room is highlighted in orange.
6. Click **View posted plan** to flash the original photo for 2 seconds, then press **Esc** (the first Esc closes only the photo).
7. Press **Esc** again (or click ✕) to close the floor plans.

**Say:**
> "Getting to the building is only half the problem. FullyRoute continues inside: these floor plans were transcribed from the evacuation maps posted in the Education-Classroom building. It routes me to the elevator, up to the sixth floor, and tells me the room is on my left. I can prefer stairs instead, flip between floors, and compare against the original posted plan."

---

## Segment 4 — Share a route (1:35 – 1:50)

**Do:**
1. Click **Copy link** at the top of the route card. It changes to **"Link copied."**
2. Paste the link into a new tab (or your prepared second tab). The same start, destination, room and step-free setting load, and the route is already drawn.

**Say:**
> "Every route is a shareable link. Send it to a classmate and it opens with the exact same route already drawn, including the room."

---

## Segment 5 — My classes (1:50 – 2:25)

**Do:**
1. Click the **My classes** tab.
2. Point at the options: **Sign in with Google** or **Upload your schedule**. Uploads accept a **Titan Online "My Class Schedule" PDF, a calendar file (.ics) or a CSV**. Mention that files are read in the browser and saved only on the device.
3. Click **Try a sample schedule**. The Fall 2026 class list appears with days, times and rooms.
4. Scroll to **HIST 110** and point at **"Needs review — we couldn't match 'ZZ 101'…"**, which comes with a building dropdown to fix it.
5. On **CPSC 362 · EC 063**, click **Route to EC**. The app jumps back to **Directions** with Education-Classroom and room **EC-063** filled in.

**Say:**
> "Under My classes, I can upload my schedule straight from Titan Online as a PDF, a calendar file or a CSV. It's read in the browser and never leaves my device. It matches each class to a campus building, flags anything it isn't sure about so I can fix it, and one tap on Route to EC takes me to my Software Engineering classroom."

---

## Segment 6 — Nearby, beyond campus (2:25 – 2:50)

**Do:**
1. Click the **Nearby** tab. The map switches to the **Area (2 mi)** street map.
2. Set **From** to **Titan Student Union** (if not already set).
3. Click the **Food** category chip (84 places). Other chips: Study, Print, Groceries, Health, Banks & ATMs, Mail, Parks & gyms, Transit, Open now.
4. Click **Habit Burger & Grill**. It shows **Walking route · 0.7 mi · ~14 min** with street-by-street steps, including a crosswalk.
5. Switch **Walk → Drive**. It changes to **Driving route · 0.8 mi · ~4 min**.

**Say:**
> "And it doesn't stop at the campus edge. The Nearby tab covers everything within two miles — food, groceries, pharmacies, transit stops. Pick a place and you get walking directions down to the crosswalk, or switch to driving."

---

## Segment 7 — Wrap-up (2:50 – 3:00)

**Do:**
1. Click **Campus** (top-right of the map) and return to the **Directions** tab.
2. Toggle **Color-code buildings** on. Buildings fill in by category (academic, housing, parking, etc.).

**Say:**
> "Campus routes, indoor directions, your class schedule and the neighborhood, all in one place. That's FullyRoute. Thanks for watching!"

---

## Feature checklist (everything worth showing)

Use this to make sure nothing important was skipped, or to pick swaps if a segment runs long.

**Campus navigation**
- [ ] Search any building, parking lot or landmark by name or code (e.g. `PL`, `TSU`)
- [ ] Click buildings on the map to set start → destination
- [ ] Room-number search (`EC 610`, `MH 602`, `CS-110` all work)
- [ ] Route drawn on the map with start/arrival **door** markers
- [ ] Turn-by-turn steps with landmarks, distance and walking time
- [ ] **Swap** start and destination (↕ button)
- [ ] **Step-free route** (avoids stairs and inaccessible doors)
- [ ] **Cut through buildings** shortcut
- [ ] **Color-code buildings** by category
- [ ] Keyboard map controls (arrows pan, +/− zoom, 0 resets) and the zoom buttons

**Indoors**
- [ ] Indoor routing from the arrival door to the room
- [ ] Elevator vs. stairs preference (step-free forces elevators)
- [ ] Floor switcher (Lower floor, 1–6) and room highlight
- [ ] Room search inside the building ("Search room number or type…")
- [ ] **View posted plan**: the original evacuation-plan photo
- [ ] Note: EC is transcribed from real posted plans. H, CS and E show *sample* layouts (labeled "Sample layout")

**Sharing**
- [ ] **Copy link**: the URL restores start, destination, room and step-free setting

**My classes**
- [ ] Google sign-in (requires `VITE_GOOGLE_CLIENT_ID`)
- [ ] Upload Titan Online PDF, .ics or CSV (plus **Download CSV template**)
- [ ] **Try a sample schedule**
- [ ] Location review: fix unmatched or uncertain buildings with **Edit location**
- [ ] **Route to [building]** from any class
- [ ] **Replace / Remove** schedule; saved only on this device

**Nearby (2-mile area)**
- [ ] Area street map (OpenStreetMap data)
- [ ] Search box and category chips; **Open now** filter
- [ ] Walking (with step-free option) and driving routes with street-by-street steps

---

## If you have extra seconds (optional 10-second inserts)

- **Failure handling:** when no route can be found, the app explains why and offers **Try without step-free**, **Choose a different destination** or **Reset**. Worth a mention if it happens during a take.
- **Engineering quality (good for CPSC 362):** "The project has 68 automated tests and a data-validation report (`npm run report:data`) that checks every route, door and floor plan for errors."
- **Mobile:** shrink the browser window. The sidebar stacks above the map.

## Recording tips

- Record at 1080p; move the mouse slowly and pause ~0.5 s before each click.
- Record each segment as its own take, then trim. Use the deep links above to reset quickly between takes.
- Keep narration slightly ahead of the clicks; viewers follow the voice first.
