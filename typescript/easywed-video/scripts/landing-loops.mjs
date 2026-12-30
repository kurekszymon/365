// Renders the landing-page loops the way easywed.app shows them: at full size,
// then cropped to the planner. The page has its own heading beside each loop,
// so the headline the film carries on its left is cut off.
//
//   pnpm run render:landing-loops                    every loop, pl and en, into out/
//   pnpm run render:landing-loops swap               just one of them
//   pnpm run render:landing-loops swap --publish     and copy it into ../easywed
//
// Needs `ffmpeg` and ImageMagick's `magick` on the PATH.

/* global console, process */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const LANGS = ["pl", "en"];

// Composition name -> the frame its poster is taken from.
const LOOPS = { swap: 315, scale: 300, shape: 293 };

// The planner card in the 1920x1080 frame. `LandingLoop.tsx` in easywed sets the
// same aspect ratio (75/59), so change both together.
const CROP = "crop=1200:944:660:68";

const PAGE_DIR = path.resolve("../easywed/public/landing");

const args = process.argv.slice(2);
const publish = args.includes("--publish");
const names = args.filter((arg) => arg !== "--publish");
const unknown = names.filter((name) => !Object.hasOwn(LOOPS, name));
if (unknown.length) {
  console.error(
    `Unknown: ${unknown.join(", ")}. Pick from: ${Object.keys(LOOPS).join(", ")}`,
  );
  process.exit(1);
}

const run = (command, commandArgs, env = {}) =>
  execFileSync(command, commandArgs, {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
const ffmpeg = (...ffmpegArgs) =>
  run("ffmpeg", ["-v", "error", "-y", ...ffmpegArgs]);

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "landing-loops-"));
try {
  for (const lang of LANGS) {
    const outDir = `out/${lang}/landing-loops`;
    fs.mkdirSync(outDir, { recursive: true });

    for (const name of names.length ? names : Object.keys(LOOPS)) {
      const full = path.join(temp, `${lang}-${name}.mp4`);
      const still = path.join(temp, `${lang}-${name}.png`);
      const video = `${outDir}/easywed-${name}.mp4`;
      const poster = `${outDir}/easywed-${name}-poster.webp`;

      // Close to lossless, because the crop below encodes it a second time.
      run(
        "pnpm",
        `exec remotion render easywed-${name} ${full} --crf=14 --muted --log=error`.split(
          " ",
        ),
        { REMOTION_LANG: lang },
      );
      ffmpeg(
        ...["-i", full, "-vf", CROP, "-an"],
        ...["-c:v", "libx264", "-preset", "slow", "-crf", "27"],
        ...["-pix_fmt", "yuv420p", "-movflags", "+faststart", video],
      );
      ffmpeg(
        ...["-i", video, "-vf", `select=eq(n\\,${LOOPS[name]})`],
        ...["-frames:v", "1", still],
      );
      run("magick", [still, "-quality", "78", poster]);

      if (publish) {
        for (const file of [video, poster]) {
          fs.copyFileSync(file, path.join(PAGE_DIR, lang, path.basename(file)));
        }
      }
      console.log(`${lang} ${name} -> ${video}${publish ? " + easywed" : ""}`);
    }
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
