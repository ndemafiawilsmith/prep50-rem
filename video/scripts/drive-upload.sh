#!/usr/bin/env bash
# Upload a video to the "Wounds to Wings Videos" Drive folder under a new name.
# Usage: scripts/drive-upload.sh <file.mp4> "<Title NN>.mp4" [folder-id]
# Question Time videos go in the "Question Time" subfolder, recaps in "Recaps": pass $QT_FOLDER or $RECAP_FOLDER as the third argument.
# Auth: a Google OAuth token for www.googleapis.com is injected by the environment's network proxy
# (saved via the environment's network secrets). It expires after about an hour; refresh it when uploads return 401.
set -euo pipefail
QT_FOLDER="191YqsFYnV_Px8Da5mL-_2yP5FUg0M8d4"   # Wounds to Wings Videos / Question Time
RECAP_FOLDER="13gwcSru0yIVgN0mV_62w2ME_jh-PXw-E"   # Wounds to Wings Videos / Recaps
src="$1"; name="$2"
FOLDER="${3:-1qTDlN43flZyak6M5BNqydmLKBNFAu1jz}"   # default: Wounds to Wings Videos
curl -sf -X POST "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,webViewLink" \
  -F "metadata={\"name\":\"${name}\",\"parents\":[\"${FOLDER}\"]};type=application/json;charset=UTF-8" \
  -F "file=@${src};type=video/mp4"
echo
