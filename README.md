# Birthday Surprise Interactive Book

A cinematic, mobile-first birthday surprise website built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **React PageFlip**, **Lucide Icons**, and **QRCode**.

## Experience Sequence

1. **QR Code Scan → Full-Screen Dark Cinematic Entry** (twinkling stars & glowing particles)
2. **3, 2, 1 Countdown Animation** (zoom, blur-to-focus, pink & purple shockwave rings)
3. **Happy Birthday Text Reveal** (letter-by-letter luminous glow & floating hearts)
4. **Friend's Name Reveal** (shimmering glowing display typography)
5. **Interactive 3D Birthday Book** (realistic page-turning hardcover book with mouse, click, keyboard, and mobile touch swipe)
6. **Personalized Photo & Message Pages** (aspect-ratio safe framing — no stretching or cropping)
7. **Final Birthday Message** (emotional glowing heart finale with Replay, Reopen Book & QR Studio)

---

## Personalize Everything in One File

Open **[`src/data/birthdayContent.ts`](./src/data/birthdayContent.ts)** and edit:

- `friendName` — Your friend's name
- `birthdayTitle` / `birthdaySubtitle` — Main reveal text
- `coverTitle` / `coverSubtitle` / `coverDateLine` — Book cover text
- `dedication` — Inside front cover message
- `pages` — Every page's `image`, `heading`, `caption`, `message`, `dateLabel`, and order (add or remove pages freely — the book automatically balances spreads!)
- `closingNote` — Keepsake transition page after the last photo
- `finalMessage` — Final full-screen birthday message & signature
- `publicUrl` — Your deployed Vercel URL (never `localhost`)

### Your Photos

Your original files in `assests/` have been preserved untouched and copied to `public/assets/` with their exact filenames:

| Page | Asset Path | Aspect |
| --- | --- | --- |
| Memory 01 | `/assets/image2.jpeg` | Landscape (16:9) |
| Memory 02 | `/assets/image1.jpeg` | Portrait (4:5) |
| Memory 03 | `/assets/f86eb107-8324-45df-942d-01bcb3db608d.jpeg` | Portrait (4:5) |
| Memory 04 | `/assets/3170feb7-d54e-47b5-9d6d-b2739da97321.jpeg` | Portrait (4:5) |
| Memory 05 | `/assets/image3.jpeg` | Portrait (4:5) |

To add a new photo: place it in `public/assets/` and add an entry in `birthdayContent.pages` (or pass any accessible `https://` image URL).

---

## Run Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

---

## Deploy to Vercel & Generate the Final QR Code

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Keep defaults (`Vite` framework, build command `npm run build`, output directory `dist`) and click **Deploy**.
4. Copy your public `https://your-project.vercel.app` URL.
5. Open your live site with `?qr=1` appended (e.g. `https://your-project.vercel.app/?qr=1`) or click **QR Code** on the final page (or the subtle corner QR icon while viewing the book).
6. Paste your public URL and download your high-resolution **Birthday QR Card (PNG)** (or Plain PNG).
   - You can also save that URL inside `publicUrl` in `src/data/birthdayContent.ts` and redeploy.
