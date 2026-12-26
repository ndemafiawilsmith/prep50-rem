# Prep50 · Wounds to Wings content

JAMB/WAEC exam-prep content for Prep50 on the UTME novel *Wounds to Wings* (Samuel Adekoya).
Book text: `book/`. Summaries and questions: `content/`. Videos (Remotion + ElevenLabs + OpenAI images): `video/` (see `video/README.md`).

## Google Drive naming (always follow)
Folder: Prep50 · Wounds to Wings / **Wounds to Wings Videos** (`1qTDlN43flZyak6M5BNqydmLKBNFAu1jz`).
Names must show the order at a glance, with the number at the start, so a viewer never has to open a file to know what comes next:
- Trailer: `00 - JAMB Novel Switch.mp4`
- Episodes: `Episode NN - <Title>.mp4` (e.g. `Episode 07 - Failure Is Part of the Road.mp4`)
- Question Time, in the **Question Time** subfolder (`191YqsFYnV_Px8Da5mL-_2yP5FUg0M8d4`): `NN - Question Time (Ep A-B).mp4` (e.g. `02 - Question Time (Ep 4-6).mp4`)
- Chapter recaps, in the **Recaps** subfolder (`13gwcSru0yIVgN0mV_62w2ME_jh-PXw-E`): `Recap NN - Chapter N in 60 Seconds.mp4`. Recaps are built from existing episode art (`video/scripts/recaps.json`), summary only, about 55 s. Finale: `Finale - The Whole Book in 90 Seconds.mp4`
- Two-digit numbers. Drop `?` and `:` from titles. The exact name for every post is `drive_name` in `content/series.json` (built by `content/series.py`).
- Upload with `video/scripts/drive-upload.sh <file> "<name>" [folder-id]`. Upload only what the user asks for.

## Series rules
- Episodes follow the book scene by scene. After every 3 episodes there's a Question Time video with 5 questions from those episodes. Timetable: `content/SERIES_TIMETABLE.md`.
- Don't re-render or replace videos that have already been posted (Episodes 1-4 went out with the old voice; leave them).
- Voice: Ify (ElevenLabs, eleven_v4) at 1.1x tempo. Say WAEC as "wa-ek" (respelt "Wah-ek"), Ade as "AH-deh", UTME as letters. Keep the voice well above the music.
