# The Last Lighthouse — thinking

## The hook

Most point and click entries will be a room full of things to click. I wanted a
reason to click, and a reason to hurry. So: one stormy night, one dead lighthouse,
one ship — the *Gull* — sailing toward the rocks, and a five-minute clock ticking
down in the HUD. You are Pip, the apprentice keeper, in a yellow raincoat with a
red scarf. The lamp is dead. Light it before the ship arrives, or the game tells
you what happened in the dark.

The pressure is the whole design. Without the clock the puzzles are a gentle
fetch chain; with it, every wrong click costs seconds you can see. The clock is
generous for a player who knows the route (a practiced run finishes with almost
five minutes to spare) and tight for a player who stops to read everything — which
is exactly who a first-time player is. That tension is the game.

## The puzzle design

Three rooms, five items, one chain — and every link is a story beat, not a
combination puzzle:

1. **The cottage.** Bram, the old keeper, sits by the fire and tells you the
   lamp is dead. The matches are on the mantel. The oil can is under Mischief
   the cat, and the cat only moves for fish — there is a bucket of smoked fish
   by the door. Feed the cat, take the oil. Bram's lines change as you go: he
   remembers whether you fed the cat, whether you have the oil, whether the
   lamp is lit. He is the game's memory.
2. **The spiral stair.** It is black as pitch. The storm lantern hangs on a
   hook; matches light it (the box has matches to spare, so lighting the
   lantern never strands you). Only in lantern light does the brass key glint
   on a step. The key opens the lamp room door — unlock, then walk in.
3. **The lamp room.** Pour the oil, strike a match, turn the lens crank. The
   beam sweeps out to sea and the *Gull* turns for home.

No "combine everything with everything": each item has exactly one honest use,
and each wrong use gets a written answer ("The lamp is dry. A match would only
singe the wick.") instead of silence. Clicking a hotspot walks Pip to it first
and acts on arrival — walking and using answer at once, as the genre demands —
and the cursor names what will answer back.

## The look

Flat canvas painting, one warm palette per room: firelit cottage browns, the
stair's cold blue dark, the lamp room's brass and sea. Pip reads by silhouette
— yellow coat, red scarf — against all three. Rain streaks the windows; the
fire glows; the lit lamp throws a beam. The dialogue bar and the inventory
strip ("POCKETS") sit at the bottom, always visible, as a point and click game
should. No external assets: every pixel is drawn in `render.js`.

## Play-test results

Headless logic tests (Node, no browser) drove the real rules through scripted
clicks:

- **Win path:** matches → fish → talk to Bram → fish to the cat → oil can →
  lantern → light lantern → stairs → brass key → unlock door → enter →
  pour oil → light lamp → turn crank. **Win, with 290 seconds to spare**
  (the route takes ~10 seconds of walking once you know it; a first player
  reading every line will take minutes).
- **Fail path:** standing idle — the clock runs out at 0:00 and the lose
  screen appears ("The Gull struck the rocks in the dark.").
- **Wrong uses:** taking the oil while the cat sits on it ("Mischief growls
  softly and does not budge."), climbing the dark steps unlit ("The steps
  vanish into blackness."), and the locked lamp room door all answer with
  lines instead of nothing.

Browser play-test (headless Chromium, 1280×720, CDP screenshots): all three
staged shots render with a **clean console (0 errors)**. Two runs of the
start shot are byte-identical. Fixes made after looking at the renders: the
dialogue line was printing the speaker's name twice ("Pip: Pip pours…"),
inventory labels were clipped below the frame, and Pip used to stand on top
of Bram and inside the lamp — he now stops beside what he uses. The final
screenshots show the cottage with two objects in the pockets, the lamp room
with the lamp oiled, and the win panel over the lit lamp.

## What I would do with more time

A second NPC moment — Bram coming up to the lamp room for the ending — and a
sound pass (rain, the crank, the lamp catching) with tiny synthesized blips.
The timer could also tighten to 4:00 for a second playthrough. None of that
was needed for a complete game, so it stays out.
