# book-series

Short animated videos that each explain one idea from a real book, made with free tools: [HyperFrames](https://github.com/heygen-com/hyperframes), [GSAP](https://github.com/greensock/GSAP) and [Kokoro](https://github.com/thewh1teagle/kokoro-onnx).

| Path | What it is |
|---|---|
| `.claude/skills/book-reel-series/SKILL.md` | The Claude Code skill: how an episode is researched, written, voiced, animated and checked |
| `series.md` | Log of books and episodes |
| `law-1-video/` | Source of the first episode, *Never Outshine the Master* |

## Make an episode

You need Node.js 22, Python, FFmpeg and Git Bash (or any Bash). Set up the voice tools once (about 1.5 GB):

```bash
bash .claude/skills/book-reel-series/scripts/setup.sh
```

Then open this folder in Claude Code and ask, for example: *"Make the next reel from Atomic Habits."*

## Render the first episode

```bash
cd law-1-video
npx hyperframes@0.10.84 render -o renders/law-1.mp4 --quality looks --crf 21
```

Rendered videos are not stored here, because GitHub rejects files over 100 MB.
