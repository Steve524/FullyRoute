A platform aimed to help CSUF students, faculty & visitors navigate and familiarize themselves with campuses infastructure like buildings, rooms and points of interst.
This platform will be a website that guides users to a desired location within the campuses infrastructure from a given location within the campus. Furthermore, It will provide live instructions to get you to your desired location. Users will have the ability to enter a Building Name or Room Number and also point of interest locations like "Elephant Statue".

## Getting started

FullyRoute is a front-end-only app built with React, Vite and Tailwind CSS. It needs no backend or database. All campus, floor-plan and nearby-place data ships in `src/imports/`, and uploaded class schedules are saved only in your browser's `localStorage`.

### Prerequisites

- **Node.js 22** ([download](https://nodejs.org/)). Check with `node --version`.
- **pnpm 10**. The project uses a pnpm lockfile. Install pnpm with either option:
  - `corepack enable` (Corepack comes with Node.js; on Windows, run the terminal as Administrator), or
  - `npm install -g pnpm@10`
- **Git**, to clone the repository.

If you use [mise](https://mise.jdx.dev/), running `mise install` in the project folder installs the exact Node.js and pnpm versions from `.mise.toml`.

### Install and run

```bash
git clone https://github.com/Steve524/FullyRoute.git
cd FullyRoute
pnpm install
pnpm dev
```

Then open **http://localhost:8443** in your browser.

- The dev server always uses port **8443**, not Vite's usual 5173. If 8443 is busy, the server exits instead of switching ports. To pick another port, set `PORT`:
  - macOS/Linux: `PORT=5173 pnpm dev`
  - Windows PowerShell: `$env:PORT=5173; pnpm dev`
- The server listens on all network interfaces, so a phone on the same Wi-Fi can open `http://<your-computer's-IP>:8443`.
- Stop the server with `Ctrl+C`.

> Can't install pnpm? `npm install` followed by `npm run dev` also works, but npm ignores `pnpm-lock.yaml`, so you may get slightly different dependency versions.

### Optional: enable Google sign-in

Google sign-in on the **My classes** tab is optional. Without it, you can still upload a schedule or use **Try a sample schedule**. To enable it:

1. Copy `.env.example` to `.env.local`. Never commit `.env.local`.
2. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth 2.0 **Web application** client ID. Under **Authorized JavaScript origins**, add `http://localhost:8443`.
3. Set `VITE_GOOGLE_CLIENT_ID=<your client ID>` in `.env.local`.
4. Restart `pnpm dev`.

### Things to try

- **Campus directions:** On the **Directions** tab, set the start to *Titan Student Union*, type `EC 610` in **Room number**, then click **Get route**. Click **Continue inside to a room** for indoor, floor-by-floor directions.
- **Shareable link:** Open http://localhost:8443/?from=bldg-tsu&to=bldg-ec&room=EC-610 to load a route that is already drawn.
- **My classes:** Click **Try a sample schedule**, then click **Route to EC** on a class.
- **Nearby:** Open the **Nearby** tab for walking and driving routes to food, transit and other places within 2 miles of campus.

The full guided tour is in [docs/demo-walkthrough.md](docs/demo-walkthrough.md).

### Available scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the development server with hot reload at http://localhost:8443 |
| `pnpm test` | Runs the Vitest unit tests |
| `pnpm typecheck` | Type-checks the project with TypeScript |
| `pnpm build` | Type-checks, then writes a production build to `dist/` |
| `pnpm preview` | Serves the production build from `dist/` (run `pnpm build` first) |
| `pnpm report:data` | Validates the campus data (routes, doors, floor plans) and exits with an error if it finds problems |
| `pnpm import:osm` | Re-downloads OpenStreetMap streets and places around campus into `src/imports/` (needs internet; add `--fresh` to skip the cache). The app itself never calls the network for map data. |

### Run with Docker (optional)

The included `Dockerfile` builds the app and serves it with nginx on port 8080:

```bash
docker build -t fullyroute .
docker run --rm -p 8080:8080 fullyroute
```

Then open **http://localhost:8080**.