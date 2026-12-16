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
Name each upload `<Title> NN.mp4`, numbered in posting order:

| # | Drive name | Source |
|---|---|---|
| 01 | JAMB Novel Switch 01.mp4 | out/novel-switch.mp4 (uploaded 2026-12-12) |
| 02 | He's Choking, Please! 02.mp4 | out/w2w-ep01.mp4 (uploaded 2026-12-12) |
| 03 | 8 A's and a Zoo Trip 03.mp4 | out/w2w-ep02.mp4 (uploaded 2026-12-12) |
| 04 | Seizure at the Wheel 04.mp4 | out/w2w-ep03.mp4 (uploaded 2026-12-12) |
| 05 | Daddy, You Are Not Dying! 05.mp4 | out/w2w-ep04.mp4 (uploaded 2026-12-12) |
| 06 | Question Time Episodes 1-3 06.mp4 (Question Time folder) | out/w2w-qt01.mp4 |
| 07 | Success Without Greed 07.mp4 | out/w2w-ep05.mp4 |
| 08 | Jerry's Stage Fright 08.mp4 | out/w2w-ep06.mp4 |
| 09 | Question Time Episodes 4-6 09.mp4 (Question Time folder) | out/w2w-qt02.mp4 |
| 10 | Failure Is Part of the Road 10.mp4 | out/w2w-ep07.mp4 |
| 11 | Ten Blocks, Ten Days 11.mp4 | out/w2w-ep08.mp4 |

Upload with `scripts/drive-upload.sh out/<video>.mp4 "<Title NN>.mp4"`.
