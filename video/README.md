# Prep50 short videos (Remotion + ElevenLabs)

Vertical 1080×1920 videos for TikTok, Reels and Shorts, in Prep50 brand colours, with word-by-word captions and an animated Prep50 logo at the end.

## Voice
**Lumina** is a young Nigerian female voice from the ElevenLabs library (`voice_id` in `scripts/videos.json`).
Other candidates are in your ElevenLabs account as "Prep50 …", with samples in `voice-samples/`. To switch voices, change `voice_id` and re-run `tts.py`.

Pronunciation fixes live in `PRONOUNCE` in `scripts/tts.py`. The voice is fed the respelling, and captions still show the normal word:
- Ade → "Ahdeh" (Yoruba: AH-deh)
- UTME → "U. T. M. E." (letter by letter)
- NDLEA → "N. D. L. E. A."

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
Name each upload `<Title> NN.mp4`, numbered in posting order:

| # | Drive name | Source |
|---|---|---|
| 01 | JAMB Novel Switch 01.mp4 | out/novel-switch.mp4 (uploaded 2026-12-12) |

Upload with `scripts/drive-upload.sh out/<video>.mp4 "<Title NN>.mp4"`.
