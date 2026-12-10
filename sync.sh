#!/usr/bin/env bash
# Syncs the port's moving parts from the live artifact + goal files.
# Run after any site edit lands, and again right before deploying, so the
# port always carries the artifact's current logic, client build, and the
# FINAL Dec 2 concept summary as the bundled email attachment.
set -euo pipefail
cd "$(dirname "$0")"
SPACE="$HOME/workspace/ts-spaces/outscore-math-academy-website"
GOAL_FILES="$HOME/workspace/goals/faceless-math-teaching-channel/files"

cp "$SPACE/server/src/actions.ts" server-src/actions.ts
cp "$SPACE/server/src/schema.ts" server-src/schema.ts
cp "$SPACE"/drizzle/*.sql migrations/
rm -rf public
cp -r "$SPACE/client/dist" public
cp "$GOAL_FILES/sat-concept-summary-final-dec2.pdf" assets/sheet.pdf
echo "[sync] actions.ts + schema.ts, $(ls migrations/*.sql | wc -l) migrations, client dist, final Dec 2 sheet -> assets/sheet.pdf"
grep -n "SHEET_PATH" server-src/actions.ts | head -3 || true
