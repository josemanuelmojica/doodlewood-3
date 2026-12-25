#!/usr/bin/env bash
set -euo pipefail

# Double-click this file on your Mac (or run: bash mac-run-local.command)
# Runs a 100% local, Google-free, Firebase-free Doodlewood Craft Studio + Offline PWA
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

PORT="${PORT:-3000}"

echo "============================================================"
echo "  Doodlewood Studio — 100% Local Mac & Offline PWA Host"
echo "  Zero Google · Zero Firebase · Local Fonts · Local Disk Vault"
echo "============================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required. Install it on Mac with: brew install node"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing local dependencies..."
  npm install
fi

echo "Building self-contained offline PWA bundle (all 10 fonts & assets local)..."
npm run build

echo ""
echo "Starting Doodlewood locally at: http://localhost:$PORT"
echo "Local Disk Vault saves to:      $SCRIPT_DIR/.doodlewood-data/vault.json"
echo ""
echo "Install as a native-feel Mac PWA:"
echo "  - macOS Safari: File -> Add to Dock..."
echo "  - Chrome/Edge:  Click the Install App icon in the address bar"
echo ""
echo "Press Ctrl+C to stop the studio server."
echo ""

(sleep 2 && open "http://localhost:$PORT" >/dev/null 2>&1 || true) &
NODE_ENV=production PORT="$PORT" npx tsx server.ts
