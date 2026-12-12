#!/usr/bin/env bash
# Upload a video to the "Wounds to Wings Videos" Drive folder under a new name.
# Usage: scripts/drive-upload.sh <file.mp4> "<Title NN>.mp4"
# Auth: a Google OAuth token for www.googleapis.com is injected by the environment's network proxy
# (saved via the environment's network secrets). It expires after about an hour; refresh it when uploads return 401.
set -euo pipefail
FOLDER="1qTDlN43flZyak6M5BNqydmLKBNFAu1jz"
src="$1"; name="$2"
curl -sf -X POST "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,webViewLink" \
  -F "metadata={\"name\":\"${name}\",\"parents\":[\"${FOLDER}\"]};type=application/json;charset=UTF-8" \
  -F "file=@${src};type=video/mp4"
echo
