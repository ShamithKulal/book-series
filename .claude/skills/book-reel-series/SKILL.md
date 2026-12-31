---
name: book-reel-series
description: Make vertical Instagram Reels that each explain one idea from a real non-fiction book, as a consistent series, with fact-checked script, voiceover, captions, animated scenes and original sound. Use when the user wants a new episode, a new book for the series, an episode plan, or a cover and post caption for a book reel.
---

# Book reel series

One episode explains one idea from one real book, well enough that someone who has never read it could repeat the idea to a friend. Free tools only: HyperFrames (render), GSAP (animation), Kokoro (voice), Whisper (speech check).

**Reference episode:** `law-1-video/` (Law 1, *The 48 Laws of Power*). It is widescreen and 2:20; new episodes are vertical and shorter. Reuse its drawing code in `assets/scenes.js` and its sound code in `tools/score.py`.

`SKILL` below means `.claude/skills/book-reel-series`. Run commands in Bash from the series folder (the one holding `.claude`) unless a step says otherwise.

## Series memory

Keep `series.md` in the series folder. Read it before planning an episode; update it after delivering one.

- **Per book:** title, author, palette, recurring visual motif, voice, tone.
- **Per episode:** number, idea, story used, hook line, file, date, posted or not.

Never reuse a hook or a story within the series. Keep palette, motif and voice the same within a book, and change them between books.

## Making an episode

### 1. Choose the idea
If the user named only a book, propose 5 episodes, each with the idea and a hook, and recommend one to start with. If they named the idea, go straight on.

### 2. Research
- Confirm the book, author and what the chapter actually argues from at least two sources.
- Check every name, date, number and quote. Popular retellings are often wrong: many say Fouquet's party caused his arrest, but the king had already decided.
- When sources conflict, use the wording that is true either way, or leave the claim out.
- Keep the source links for the handover.

### 3. Script
Aim for 45–75 seconds, about 100–160 words. The reference voice averages 2.2 words a second including pauses.

| Part | Time | Job |
|---|---|---|
| Hook | 0–3 s | A threat, a contradiction or a question. No greeting, no "in this video". |
| Story | 15–25 s | One real person, one place, one turn. |
| Idea | 5–8 s | The idea in a sentence. The biggest visual moment. |
| Use it | 15–20 s | At most three things to do, each under 8 words. |
| Last line | 3–5 s | Turns the idea on the viewer. |

- Short spoken sentences. Read them aloud in your head; cut anything a friend would not say.
- Name the book and author on screen and in the voiceover.
- Explain ideas in our own words. Quote at most one short line, exactly, with credit. Never copy passages or recreate the cover.
- If advice is our summary rather than the book's, do not present it as a quote.
- Medical, legal or money books: explain the idea, never promise a result.

### 4. Set up and voice
```bash
bash SKILL/scripts/setup.sh                                   # first time only
bash SKILL/scripts/new_episode.sh <book-slug>/<NN-episode-slug>
cd <book-slug>/<NN-episode-slug>                              # stay here for steps 4 to 7
```
Write `tools/script.json`: one object per line with `id`, `text` (the caption), `gap` (silence after, seconds), and optional `lead` (silence before) and `say` (spoken form, such as "sixteen ten" for "1610"). Then:
```bash
export PYTHONIOENCODING=utf8 HYPERFRAMES_NO_TELEMETRY=1
R=../..                                                       # the series folder
PY=$R/.tools/venv/Scripts/python
$PY tools/voice.py $R/.tools/kokoro bm_george 0.92
python tools/sync.py                                          # writes index.html and assets/timing.js
$PY tools/check_voice.py $R/.tools/asr assets/voice.wav
```
`voice.py` prints phonemes. Read them for every name and foreign word, and correct bad ones in `tools/phonemes.json` as `{"wrong":"right"}`. The transcript must match the script; a harmless respelling of a name is fine.

### 5. Picture
- Edit `tools/index.template.html`, never `index.html`, then run `sync.py`. Draw in `assets/scenes.js`.
- Find one metaphor that carries the idea and let it develop. In Law 1, the brighter your candle burns, the more it reveals of who is watching.
- Change something on screen every 2–3 seconds. Time each hit to the spoken word, using `s("id")` and `e("id")`, never typed-in seconds.
- One title at a time. Do not caption a line whose words already fill the screen (`SKIP`).
- Keep all text inside x 120–960 and y 250–1240. Instagram's buttons and caption cover the rest; Fix any `outside_safe_zone` warning from `check` that names Instagram Reels. Warnings that name only TikTok or YouTube Shorts matter only when cross-posting there; for that, also keep text left of about x 850.
- Most people watch muted at first, so the story must work from picture and captions alone.
- Horror or tension comes from restraint: silence before the hit, and at most one jump scare per episode.

### 6. Sound
Write `tools/score.py` using the helpers in `law-1-video/tools/score.py`; its cue ids belong to Law 1, so replace them all. Duck the score so the voice is at least 5 dB louder on every line. Then uncomment the score's `<audio>` tag. Synthesised sound avoids licence problems; the user can also add a trending track in Instagram.

### 7. Check, render, finish
```bash
npx -y hyperframes@0.10.84 check                              # must exit 0
npx -y hyperframes@0.10.84 snapshot --no-end -o <new empty folder> --at <2 or 3 times per scene>
npx -y hyperframes@0.10.84 render -o renders/master.mp4 --fps 30 --quality looks --crf 21 --max-bitrate 14M --no-best-effort
bash $R/SKILL/scripts/finish.sh renders/master.mp4 renders/<NN-slug>.mp4 $R
```
Look at the snapshots before rendering. Run the render in the background and tell the user roughly how long it will take: the 2:20 reference took 9 minutes on this laptop. `finish.sh` sets loudness, checks the file, transcribes it and writes `renders/review.jpg`. **Open review.jpg and look at it.**

### 8. Deliver
1. The MP4.
2. A cover: a full-resolution frame exported as JPG, with the title readable at thumbnail size and inside the central 3:4 area that the profile grid shows.
3. A post caption: first line hooks before the "more" cut, two or three lines of value, the book and author, one question to the reader, and 3–5 specific hashtags.
4. Source links, and anything uncertain.

Then update `series.md`. Say plainly that you checked stills and a transcript but have not watched or heard the video, and ask the user to play it once with sound. Posting is the user's step.

## Mistakes already made once

- **All titles visible at once.** Tweening visibility (`autoAlpha`) breaks when the renderer jumps around in time. Use the template's `win()`, `rise()`, `slam()` and `fade()`.
- **Two captions on one frame.** A caption's end must stop at the next one's start. The template does this.
- **A 1.2 GB file.** Heavy film grain with `--quality high`. Keep grain faint and use the render settings above.
- **Reviewing old frames.** `snapshot` saves new contact sheets as "(2)" beside old ones. Use an empty folder each time.
- **Stuttering title.** Never animate `letter-spacing`; move letters with transforms.
- **End card too short.** Hold it for 0.5 s plus 0.3 s per word, and at least 2 s.
- **Mispronounced names.** Fouquet, Medici, Molière and château all came out wrong the first time.
