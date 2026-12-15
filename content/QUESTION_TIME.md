# Question Time: design and pipeline

After every 3 episodes, we post a **Question Time** video: 5 JAMB-style questions taken only from those 3 episodes. Viewers who watched get a quick win and comment their score. Viewers who didn't are pointed back to the episodes. Every question that comes from the Prep50 set carries an "on the Prep50 app" badge.

## The video (about 100 s)

| Part | Time | On screen | Voice |
|---|---|---|---|
| Opener | ~7 s | "QUESTION TIME" plus a fan of the 3 episodes' cards (EP 1 · EP 2 · EP 3), "5 questions from Episodes 1-3", "Can you score 5/5?" | "Question time! Five questions from Wounds to Wings, episodes one to three. Can you get all five?" |
| Question × 5 | ~7-11 s each | Score dots at the top (current one pulses), a red label "Question 2 · from Ep 2", the question card with options A-D, then a **3-second countdown**, all over a blurred image from that episode | Reads the question only; the options are on screen |
| Answer × 5 | ~5-7 s each | The correct option turns green and the others fade, a green "Answer: C" label, a one-line *why* card, and the Prep50-app badge if the question is in the app. The score dot turns into a tick | "C! Eight. Eight A's out of nine subjects..." |
| Scoreboard | ~6 s | "How many did you get?": 5/5 You're JAMB-ready · 3-4 Rewatch the episode you missed · 0-2 Start again from Episode N · "Comment your score!" | "How many did you get? Comment your score! Missed one? Rewatch the episodes on our page." |
| CTA | ~6 s | Animated Prep50 logo | "Follow for the next episode. And practise every Wounds to Wings question on the Prep50 app." |

**Sound:** Afrobeats music bed that dips under the voice, a drum roll on the opener, pops as the options appear, a countdown tick, a "correct" chime on each answer, and a crowd "ooh" on the scoreboard.

## How the questions are chosen

For each video:

1. **Cover all 3 episodes.** 1-2 questions per episode, in story order.
2. **Mix the types JAMB uses.** At least one figure of speech, one "who said / who did", and one fact (number, place, day).
3. **Prep50 set first.** Use `content/prep50_w2w_questions.csv` where possible; those get the app badge. Fill any gaps from our own bank (`content/question_bank.json`).
4. **Prefer questions the episode didn't already show.** One repeat of an episode's own question is fine, since recall is the point.
5. **Write a one-line why for every answer,** quoting or pointing to the line in the book.

## Pipeline

```
scripts/quizzes.json      <- one entry per Question Time: episodes, 5 question ids, spoken text, why
        |
scripts/tts.py            <- pulls each question from either bank, builds the scenes, voices them (ElevenLabs),
        |                    images = art already generated for those episodes (no new OpenAI cost)
src/quiztime.tsx          <- QtOpen / QtQuestion / QtAnswer / QtEnd components
        |
scripts/render-all.mjs    -> out/w2w-qtNN.mp4 (loudness-normalised) -> Drive as "Question Time Episodes A-B NN.mp4"
```

To make the next one, add an entry to `scripts/quizzes.json` and run:

```bash
cd video && python3 scripts/tts.py w2w-qt02 && node scripts/render-all.mjs w2w-qt02
```

**Cost per video:** voice only, roughly 1,200 ElevenLabs characters. No new images are needed.

## Schedule

The pattern is Episode, Episode, Episode, Question Time, repeated. That gives 26 Question Time posts across the series; see `SERIES_TIMETABLE.md`. Question Time 1 (Episodes 1-3) is post 06. It goes out after Episode 4 because that episode was already posted. From Question Time 2 (Episodes 4-6) onwards the schedule keeps strictly to the pattern.
