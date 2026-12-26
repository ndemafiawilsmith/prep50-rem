# Prep50 short videos (Remotion + ElevenLabs)

Vertical 1080×1920 videos for TikTok, Reels and Shorts, in Prep50 brand colours, with word-by-word captions and an animated Prep50 logo at the end.

## Voice
**Ify** (Clear, Confident, Expressive) is a young Nigerian female voice from the ElevenLabs library, on the `eleven_v4` model (`voice_id` and `model_id` in `scripts/videos.json`).
Audition clips are in `voice-samples/audition-*.mp3`. To switch voices, change `voice_id` and re-run `tts.py`.

**Mix:** every voice clip is levelled to -16 LUFS when it's generated. Music plays at 0.2 between lines and 0.07 under speech, about 20 dB below the voice (`MusicBed` in `src/media.tsx`). Sound effects are scaled by `SFX_GAIN` (0.7). The final file gets a two-pass linear loudness step to -14 LUFS, so this balance is kept.

Pronunciation fixes live in `PRONOUNCE` in `scripts/tts.py`. The voice is fed the respelling, and captions still show the normal word:
- Ade → "Ahdeh" (Yoruba: AH-deh)
- UTME → "U. T. M. E." (letter by letter)
- NDLEA → "N. D. L. E. A."
- WAEC → "Wah-ek" (one word: wa-ek)

## Make videos
1. **Story-time videos**: add an entry to `scripts/stories.json` (hook, 5 beats, quiz). Beat styles are `big`, `card`, `quote` and `stamp`.
   The material comes from `content/chapters/chNN.json → story_moments`.
2. **Custom videos**: edit `scripts/videos.json` and add scene graphics in `src/scenes.tsx`.
3. Voice: `python3 scripts/tts.py [video-id ...]`. Only changed scenes are re-voiced. This also registers videos in `src/manifests.ts`.
4. Check the layout: `node scripts/stills.mjs <video-id>` writes PNGs to `out/stills/`.
5. Render: `node scripts/render-all.mjs [video-id ...]` writes `out/<video-id>.mp4`, with audio normalised to -14 LUFS for social.
6. Live editor: `npx remotion studio`

The ElevenLabs key is injected by the cloud environment's network proxy and is never stored in this repo.

## Google Drive
Videos go in **Prep50 · Wounds to Wings / Wounds to Wings Videos** (folder ID `1qTDlN43flZyak6M5BNqydmLKBNFAu1jz`).
Question Time videos go in the **Question Time** subfolder (folder ID `191YqsFYnV_Px8Da5mL-_2yP5FUg0M8d4`): `scripts/drive-upload.sh <file> "<name>" 191YqsFYnV_Px8Da5mL-_2yP5FUg0M8d4`.
Names sort in watching order, so anyone browsing the folder can follow along without opening anything:
`00 - JAMB Novel Switch.mp4`, then `Episode NN - <Title>.mp4`. Question Time videos (in their subfolder) are `NN - Question Time (Ep A-B).mp4`,
recaps go in the **Recaps** subfolder as `Recap NN - Chapter N in 60 Seconds.mp4`, and the last video is `Finale - The Whole Book in 90 Seconds.mp4`. The exact name for every post is
in `content/series.json` (`drive_name`).

| Post | Drive name | Source |
|---|---|---|
| 01 | 00 - JAMB Novel Switch.mp4 | out/novel-switch.mp4 |
| 02 | Episode 01 - He's Choking, Please!.mp4 | out/w2w-ep01.mp4 |
| 03 | Episode 02 - 8 A's and a Zoo Trip.mp4 | out/w2w-ep02.mp4 |
| 04 | Episode 03 - Seizure at the Wheel.mp4 | out/w2w-ep03.mp4 |
| 05 | Episode 04 - Daddy, You Are Not Dying!.mp4 | out/w2w-ep04.mp4 |
| 06 | Question Time/01 - Question Time (Ep 1-3).mp4 | out/w2w-qt01.mp4 |
| 07 | Episode 05 - Success Without Greed.mp4 | out/w2w-ep05.mp4 |
| 08 | Episode 06 - Jerry's Stage Fright.mp4 | out/w2w-ep06.mp4 |
| 09 | Question Time/02 - Question Time (Ep 4-6).mp4 | out/w2w-qt02.mp4 |
| 10 | Episode 07 - Failure Is Part of the Road.mp4 | out/w2w-ep07.mp4 |
| 11 | Episode 08 - Ten Blocks, Ten Days.mp4 | out/w2w-ep08.mp4 |
| 12 | Recaps/Recap 01 - Chapter 1 in 60 Seconds.mp4 | out/w2w-recap01.mp4 |
| 13 | Episode 09 - The Doctors Could Not Save Him.mp4 | out/w2w-ep09.mp4 |
| 14 | Question Time/03 - Question Time (Ep 7-9).mp4 | out/w2w-qt03.mp4 |
| 15 | Episode 10 - Don't Call Her Yet.mp4 | out/w2w-ep10.mp4 |
| 16 | Episode 11 - Three Left, Only Two Returned.mp4 | out/w2w-ep11.mp4 |
| 17 | Episode 12 - The Doctor and Patient Game.mp4 | out/w2w-ep12.mp4 |
| 18 | Question Time/04 - Question Time (Ep 10-12).mp4 | out/w2w-qt04.mp4 |
| 19 | Episode 13 - The Drummer Who Couldn't See.mp4 | out/w2w-ep13.mp4 |
| 20 | Episode 14 - Dad's Promise and the Autopsy.mp4 | out/w2w-ep14.mp4 |
| 21 | Recaps/Recap 02 - Chapter 2 in 60 Seconds.mp4 | out/w2w-recap02.mp4 |
| 22 | Episode 15 - Welcome to Uncle Deji's House.mp4 | out/w2w-ep15.mp4 |
| 23 | Question Time/05 - Question Time (Ep 13-15).mp4 | out/w2w-qt05.mp4 |
| 24 | Episode 16 - You Paid Only 30 Percent.mp4 | out/w2w-ep16.mp4 |
| 25 | Episode 17 - Work or Skill.mp4 | out/w2w-ep17.mp4 |
| 26 | Episode 18 - Amaka's Nursing Books.mp4 | out/w2w-ep18.mp4 |
| 27 | Question Time/06 - Question Time (Ep 16-18).mp4 | out/w2w-qt06.mp4 |
| 28 | Episode 19 - Water in a Knitted Basket.mp4 | out/w2w-ep19.mp4 |
| 29 | Episode 20 - The Night Hustle.mp4 | out/w2w-ep20.mp4 |

Upload with `scripts/drive-upload.sh out/<video>.mp4 "<Title NN>.mp4"`.
