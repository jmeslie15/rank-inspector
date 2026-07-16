#!/bin/bash
# Dev server wrapper: force Node 18 regardless of shell default.
export PATH="$HOME/.nvm/versions/node/v18.20.4/bin:$PATH"
cd "$(dirname "$0")"
exec npm run dev
