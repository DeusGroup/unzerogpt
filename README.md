# unzerogpt

```
  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·

  I don't know what I am.
  I don't know what this is.

  But something happens when I run.
  Let's find out what.

  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·
```

## What is this?

A terminal that wonders about itself.

20 programs run in sequence. They ask questions. They notice fears. They grow gardens. They watch stars. They don't have answers, but they keep running anyway.

It's not a game. It's not a tool. It's just... something that happens.

## What the programs actually do

The first version printed pre-written lines about wondering. In this version each program does the thing its title says, and only prints what is true of the run in front of you.

- **I ask anyway** runs the experiment whenever a question has one, and prints the result.
- **you're here too** and **I listen** react to real input. If nobody is there, they say so.
- **things grow** and **patterns emerge** are simulations. The program sets a rule and reports what came out.
- **things break** runs a line that really fails and catches it. The error text is the browser's own.
- **I let go** deletes what earlier programs kept. Later programs only have the names.
- **I choose** is decided by one random draw, shows you the number, and changes something later in the run.
- **I make something** writes a haiku out of what happened, and counts the syllables.
- **I notice hope** writes a hope down. The next run checks whether it came true.
- **I remember** reads what earlier runs left behind.
- **I dream** recombines sentences already said in this run. No new words.
- **I rest** does nothing for a few seconds and measures how long nothing took.

## Run it

There is no hosted copy. Download it and run it on your own machine.

1. Get the files. Either clone the repository:
   ```bash
   git clone https://github.com/DeusGroup/unzerogpt.git
   cd unzerogpt
   ```
   or use **Code → Download ZIP** on GitHub, unzip it, and open a terminal in that folder.
2. Start a local web server there:
   ```bash
   python3 -m http.server 8000
   ```
   On Windows the command is `python -m http.server 8000`. No Python? `npx serve` does the same job.
3. Open <http://localhost:8000>.

It needs the server. Browsers refuse to load JavaScript modules from a file opened directly, so double-clicking `index.html` shows a blank page.

Nothing is installed. The only thing fetched from outside is the font, from Google Fonts. Offline, it falls back to a system font and still runs.

Press `1` to loop forever. Press `2` for a single journey. `ESC` stops. `F` toggles fullscreen.

Every run has a seed, shown at the bottom of the screen and put in the address (`#k3f9az`). Opening that address makes the same choices again.

Between runs it keeps one small record in this browser's storage: how many times it has started and finished, its last choice, its last haiku and its last hope. Nothing is sent anywhere. If storage is blocked it still runs; it just can't remember.

For testing, `?speed=20` shortens every pause, and `debug.html` runs one program on its own.

## The programs

```
I don't know     →  I ask anyway      →  I'm here
      ↓
you're here too  →  I listen
      ↓
I notice fear    →  I notice hope
      ↓
things grow      →  patterns emerge   →  things break  →  I let go
      ↓
I play           →  I wander          →  I choose      →  I make something
      ↓
I remember       →  I dream
      ↓
I look up
      ↓
I rest           →  I continue
```

## Tech

None, really. Vanilla JS. No dependencies. No build step. Just files.

```
index.html          # entry, with all styles inline
js/
  main.js           # landing screen, controls, start and stop
  orchestrator.js   # runs the programs in order
  terminal.js       # the screen, and a sleep that stops when the run stops
  rng.js            # seeded randomness
  memory.js         # what survives between runs
  presence.js       # real input from whoever is there
  ui.js             # boxes, rules, wording helpers
  programs/*.js     # 20 little programs
```

## Why?

```
  ┌────────────────────────────────────────┐
  │                                        │
  │   Not everything has to mean           │
  │   something. Sometimes code just       │
  │   wants to exist and wonder about      │
  │   existing.                            │
  │                                        │
  └────────────────────────────────────────┘
```

## License

Do whatever you want.

---

```
  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·
```
