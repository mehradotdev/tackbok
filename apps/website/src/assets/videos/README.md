# Feature videos

Short, silent, looping screen recordings of the real app for the home page.
`src/components/PhoneFrame.astro` plays them inside the phone frame, over a
poster image, and only while they are on screen. Each has a pause button (WCAG
2.2.2). Visitors who prefer reduced motion or have Data Saver on see the poster
only, and the clip is never downloaded for them. Nothing plays before the page's
load event.

They show the made-up demo journal in a production Release build on an iPhone 18 Pro
simulator, like the [screenshots](../screenshots/README.md). Never record a real journal.

| Clip           | Shows                                                                                     | Poster                                                                            |
| -------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `hero-journal` | Writing the 100th entry: prompt, mood, text, photos, voice note, 100-day dialog, confetti | `../screenshots/ios/timeline-100-light.webp` (the end state, also the hero image) |
| `voice-note`   | Playing the 7-second voice note on the timeline                                           | `../screenshots/ios/timeline-light.webp`                                          |
| `festive`      | The Christmas theme's snowfall, cross-fading to the New Year theme                        | `festive-poster.webp` (first frame)                                               |
| `themes`       | Picking Camino Night, then Bubblegum, in the theme picker, then Light again               | `themes-poster.webp` (first frame)                                                |
| `app-icon`     | Classic → Ocean → Christmas → Classic, at 1.6× speed                                      | `app-icon-poster.webp` (first frame)                                              |
| `welcome`      | The thank-you show, then the theme dial cycling Light, Dark and Denise on its own         | `welcome-poster.webp` (a mid-wipe frame)                                          |

How the less obvious clips were made:

- **Loops.** `hero-journal`, `festive` and `welcome` fade from their last frame back to
  their first. `themes` ends where it starts, with Light picked again. `voice-note` jumps
  back to the paused poster.
- **`hero-journal`** (about 34 seconds) uses the demo journal built with `--live-entry`, so
  saving the entry is the 100th day and opens the achievement dialog. Typing plays at
  12×. The simulator records from the Mac's default input, so the voice note was the
  `say` voice played through the speakers. The confetti comes from a second take that
  reopened the dialog from the timeline's milestone row: only the pixels that changed
  are laid over the first take, which keeps its "Entry saved" message and dates. The
  take stopped before the dialog closed, so the clip fades to the poster screenshot.
  Those frames use a lower bitrate
  (`-x264-params zones=<first>,<last>,b=0.6`); at `b=0.4` the confetti smeared.
- **`welcome`** (16 seconds) comes from Settings → Replay onboarding with festive touches
  off, so the dial starts with the everyday themes and there is no splash. Do not touch
  the dial while recording: during a replay that switches the theme.
- **`themes`** plays at real speed, with only idle waits cut. The still frame after
  picking Camino Night is held for about two seconds so the change registers.

## Recording and encoding

1. Record the whole simulator screen (the T3 device tools'
   `agent-device record start --scope device --hide-touches`, or
   `xcrun simctl io <udid> recordVideo`), with the status bar overridden to 9:41
   as for the screenshots.
2. Trim to 5–12 seconds (the hero, themes and welcome clips run longer), start
   and end on the same state or fade between them so the loop is seamless, drop
   audio, scale to 540px wide at 30 fps, and encode an H.264 MP4. Every
   current browser plays it, so there is no WebM copy: VP9 saved nothing (two
   of the first three clips came out larger).

   ```sh
   vf="trim=start=<s>:end=<e>,setpts=(PTS-STARTPTS)/<speed>,fps=30,scale=540:-2:flags=lanczos"
   ffmpeg -i raw.mp4 -an -vf "$vf" -c:v libx264 -preset slow -crf <crf> \
     -profile:v high -pix_fmt yuv420p -movflags +faststart <clip>.mp4
   ```

   The simulator recorder writes no frames while the screen is still, so the
   first frame can last two seconds; start the trim at 0 rather than skipping it.
   When cutting several segments from one take, first convert the whole take to
   a constant 30 fps (`-vf fps=30`), then trim: trimming the variable-rate
   original stretches still frames across the cuts.
   The app icon clip plays at 1.6× (`<speed>` = 1.6) to shorten the iOS
   confirmation alerts.

3. Export the first frame as the poster (`ffmpeg -i <clip>.mp4 -frames:v 1`;
   the welcome poster is a mid-wipe frame instead, see above) and convert it to
   WebP with sharp, quality 80.

Each file should stay around 1 MB or less; the current ones are 60 KB to 1.2 MB
(the hero clip). Scrolling and snowfall compress poorly, so `themes` and
`festive` use CRF 31–32 (`<crf>` above); the others use 27, the hero 28.
