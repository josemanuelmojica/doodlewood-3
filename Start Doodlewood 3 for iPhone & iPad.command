#!/usr/bin/env bash
set -euo pipefail

# Double-click this file on your Mac to launch Doodlewood 3 for iPhone & iPad
# over private Tailscale HTTPS (with full offline PWA + Mac Disk Vault sync).
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

PORT="${PORT:-3000}"
export LOCAL_LLM_URL="${LOCAL_LLM_URL:-http://localhost:11434/v1}"
export LOCAL_LLM_MODEL="${LOCAL_LLM_MODEL:-qwen2.5:7b}"

echo "============================================================"
echo "  Doodlewood 3 — iPhone & iPad Local Studio Launcher"
echo "  Offline PWA · Apple Pencil & Touch · Mac Disk Vault"
echo "============================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required. Install with: brew install node"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install --legacy-peer-deps
fi

if [ ! -d "dist" ]; then
  echo "Building production offline PWA bundle..."
  npm run build
fi

TS="$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)"
if [ -x "$TS" ] && "$TS" status >/dev/null 2>&1; then
  "$TS" serve --bg --https=443 "http://localhost:$PORT" >/dev/null 2>&1 || true
  TS_HOST="$("$TS" status --json 2>/dev/null | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))' 2>/dev/null || true)"
  if [ -n "${TS_HOST:-}" ]; then
    echo ""
    echo "Private Tailscale HTTPS (recommended for iPhone/iPad Safari):"
    echo "  https://$TS_HOST"
  fi
fi

LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
echo ""
echo "Local Mac URL:  http://localhost:$PORT"
if [ -n "${LAN_IP:-}" ]; then
  echo "Local Wi-Fi:    http://$LAN_IP:$PORT"
fi
echo ""
echo "On iPhone or iPad Safari:"
echo "  1. Open the HTTPS URL above (or your Cloud URL)"
echo "  2. Tap Share -> Add to Home Screen"
echo "  3. Launch from your Home Screen for full-screen offline crafting"
echo ""
echo "Press Ctrl+C to stop the studio server."
echo ""

NODE_ENV=production PORT="$PORT" npx tsx server.ts
