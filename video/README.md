# Prep50 short videos (Remotion + ElevenLabs)

Vertical 1080×1920 videos for TikTok, Reels and Shorts, in Prep50 brand colours, with word-by-word captions and an animated Prep50 logo at the end.

## Make or change a video
1. Edit the script in `scripts/videos.json`. Each scene has a `visual` (a scene graphic in `src/scenes.tsx`) and the spoken `text`.
2. Generate the voiceover: `python3 scripts/tts.py [video-id]`. It only re-voices scenes whose text changed.
   The ElevenLabs key is injected by the cloud environment's proxy and is never stored in this repo.
3. Preview the layout: `node scripts/stills.mjs <video-id>` writes one PNG per scene to `out/stills/`.
4. Render: `npx remotion render <video-id> out/<name>.mp4`, then boost the audio to social-media loudness:
   `ffmpeg -i in.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -movflags +faststart out.mp4`
5. Live editor: `npx remotion studio`

A new video also needs registering in `src/Root.tsx` (one import line plus one entry).

Voice: "Wilsmith" (Nigerian English clone) on ElevenLabs. Change `voice_id` in `scripts/videos.json` to use another voice.
