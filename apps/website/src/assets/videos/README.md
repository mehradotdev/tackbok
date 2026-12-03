# Feature videos

Short, silent, looping screen recordings of the real app for the home page.
`src/components/PhoneFrame.astro` plays them inside the phone frame, over a
poster image, and only while they are on screen. Each has a pause button (WCAG
2.2.2). Visitors who prefer reduced motion or have Data Saver on see the poster
only, and the clip is never downloaded for them. Nothing plays before the page's
load event.

Recorded on 2026-11-18 (#195), 2026-11-30 and 2026-12-03 (2.0.0) on an
iPhone 18 Pro simulator (iOS 27.0) with the same Release build, production app
identity and made-up demo journal as the screenshots (see
[`../screenshots/README.md`](../screenshots/README.md)). Never record a real
journal.

| Clip           | Shows                                                                                     | Poster                                                                            |
| -------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `hero-journal` | Writing the 100th entry: prompt, mood, text, photos, voice note, 100-day dialog, confetti | `../screenshots/ios/timeline-100-light.webp` (the end state, also the hero image) |
| `voice-note`   | Playing the 7-second voice note on the timeline                                           | `../screenshots/ios/timeline-light.webp`                                          |
| `festive`      | The Christmas theme's snowfall, cross-fading to the New Year theme                        | `festive-poster.webp` (first frame)                                               |
| `themes`       | Picking Camino Night, then Bubblegum, in the theme picker, then Light again               | `themes-poster.webp` (first frame)                                                |
| `app-icon`     | Classic → Ocean → Christmas → Classic, at 1.6× speed                                      | `app-icon-poster.webp` (first frame)                                              |
| `welcome`      | The thank-you show, then the theme dial cycling Light, Dark and Denise on its own         | `welcome-poster.webp` (a mid-wipe frame)                                          |

The hero clip (about 34 seconds, 1.2 MB) is mostly cut from one long take, with
the confetti laid over its ending (below). In that take, the demo
journal was built with `--live-entry`, so saving the entry was the 100th day and
showed the achievement dialog. Typing plays at 12×, and the voice note was the
`say` voice played through the Mac's speakers into a webcam microphone, because
the simulator records from the Mac's default input. The take ended before the
dialog closed, so the clip ends on a cross-fade to the poster screenshot (taken
straight after), then fades back to its first frame. The clock in the entry
reads the real capture time, not the status bar's 9:41.

That take predates the milestone confetti, so the burst comes from a second
take on 2026-12-02: the same journal restored on a newer Release build,
reopening the dialog from the timeline's milestone row (which celebrates again).
The dialog sits at the same place in both, so the second take replaces the
original's still dialog hold. Each frame of the second take is compared with the
take's last frame before the burst, and only the pixels that differ (the confetti)
are laid over the original's held frame, which keeps the "Entry saved" toast and
the original date labels. The re-encode gives
the confetti frames a lower bitrate (`-x264-params zones=<first>,<last>,b=0.6`),
since fast-moving confetti costs a lot; at `b=0.4` the pieces smeared visibly.

The welcome clip (16 seconds) comes from Settings → Replay onboarding with
festive touches off, so the dial plays the everyday order (Light, Dark, Denise,
Giuseppe, …) rather than leading with Christmas, and there is no splash. It
starts on the first full frame of the thank-you show, after Replay's slide-in,
and nothing touches the dial: interacting with it during a replay would adopt
that theme. Its poster is a frame from the middle of a brush wipe (Dark to
Denise) rather than the first frame, to show the transition; the video fades in
over it.

The festive, welcome and hero clips also fade from their last frame back to their first
so the loop has no visible jump. The theme clip needs no fade: it ends where it
starts, with Light picked again. It plays at real speed so the scrolling looks
human; only idle waits are cut, and the still frame after picking Camino Night
is held for about two seconds so the change registers. The voice-note clip loops from the end of
playback back to the paused poster, a small visible jump.

The festive clip is in dark mode, because both festive themes are dark. The
themes and welcome clips move through several themes; the others use the Light
theme.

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
