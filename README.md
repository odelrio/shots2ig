# shots2ig

Try me here: https://shots2ig.vercel.app/

Generate Instagram-ready photo carousels entirely in the browser. No photo
uploads or application server.

## Privacy

Photo selection, metadata extraction, editing, rendering, and export stay on
your device. The app requests its UI font from Google Fonts but never sends
selected photos or EXIF metadata.

## Requirements

- [Node.js](https://nodejs.org/) >= 22.13
- npm >= 10 (bundled with Node.js)

## Quick start

The project is served from the repository root. All npm commands run from this
directory.

```sh
npm ci          # install exact dependencies from the lockfile
npm run dev     # start the Vite dev server at http://localhost:5173
```

After the dev server starts, open the URL in your browser. Drop photos onto the
page to generate carousels.

## Development

| Command                 | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Start Vite dev server (http://localhost:5173)  |
| `npm run build`         | Type-check with `tsc`, then production build   |
| `npm run preview`       | Preview the production build locally           |
| `npm run lint`          | ESLint with zero-warnings policy               |
| `npm test`              | Vitest test suite (single run)                 |
| `npm run test:watch`    | Vitest in watch mode                           |
| `npm audit --omit=dev`  | Audit production dependencies only             |

## Usage

### Creating a bundle

1. Drop photos on the main drop zone or use the file picker.
2. One group of files creates one bundle with a sequential default name
   (`bundle-01`, `bundle-02`, …).
3. Add more photos to an existing bundle by dropping on its card.
4. Reorder photos using the move controls.

Files are limited to 100 MB and decoded images to 200 megapixels.

### Cover, portrait, and landscape processing

- **Cover**: the first photo is scaled to 1080 px wide, centered vertically
  on a 1080×1350 white canvas, and clipped when taller than 1350 px. A footer
  with camera metadata is rendered at the bottom.
- **Portrait / square** (width ≤ height): contained inside the 4:5 canvas with
  white side margins. The entire image is preserved.
- **Landscape** (width > height): contained on a virtual 2160×1350 canvas and
  split into two consecutive 1080×1350 panels at the center seam.

### Output

Every generated image is a 1080×1350 RGB JPEG (quality 0.95, sRGB, no EXIF).

### ZIP export

- **Individual ZIP**: one bundle → `{sanitized-name}.zip` with numbered
  `{name}-01-cover.jpg`, `{name}-02.jpg`, … files.
- **Master ZIP** (`shots2ig.zip`): all bundle photos placed directly in
  per-bundle folders (`bundle-01/…`, `bundle-02/…`).

### Instagram limit

Instagram carousels accept up to 20 slides. Bundles predicted to exceed 20
slides show a blocking error. Remove or reorder photos to stay within the limit.

## Troubleshooting

### `npm ci` fails with "Missing package.json"

You ran the command outside the repository root. **All npm commands must be
run from the repository root:**

```sh
npm ci
```

### `npm ci` fails with lockfile / platform errors

The lockfile was generated with a specific npm version. Try:

```sh
rm -rf node_modules package-lock.json
npm install
```

Then commit the updated lockfile if needed.

### Port 5173 is already in use

Vite picks the next available port automatically. Check the terminal output for
the actual URL.

### Build or lint errors after `npm ci`

Make sure your Node.js version meets the minimum requirement:

```sh
node --version   # should be >= 22.13.0
```

Install the recommended version via [nvm](https://github.com/nvm-sh/nvm) or
[fnm](https://github.com/Schniz/fnm) if needed.

## Project structure

```
shots2ig/
├── src/
│   ├── core/              Photo loading, EXIF, Canvas rendering, ZIP export
│   ├── store.ts           Temporary in-memory Zustand store
│   ├── components/        React UI components
│   └── index.tsx          Application entry point
├── package.json
├── vite.config.ts
├── examples/              Expected carousel outputs
├── LICENSE
└── README.md
```

## License

GPL-3.0. See [LICENSE](LICENSE).

Based on [EXIF Frame](https://github.com/jeonghyeon-net/exif-frame)
(commit `1fce90c598c8d6506041ab57beb1234c0ebf5bda`), also GPL-3.0.
