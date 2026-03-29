#!/usr/bin/env bash
# deploy-tunnel.sh — Set up the Cloudflare Tunnel for HomeQuest
#
# Run once to configure the tunnel. After that, use start-app.sh to run it.
#
# Prerequisites:
#   1. cloudflared installed (brew install cloudflared)
#   2. Cloudflare account with denominatorx.com zone
#   3. npm install && npx prisma db push run first
#
# Usage:
#   chmod +x scripts/deploy-tunnel.sh
#   ./scripts/deploy-tunnel.sh

set -euo pipefail

TUNNEL_NAME="denominatorx-homequest"
HOSTNAME="denominatorx.com"
SUBDOMAIN_PATH="/apps/homequest"
LOCAL_PORT=3002

echo "=== HomeQuest — Cloudflare Tunnel Setup ==="
echo ""

# Step 1: Authenticate with Cloudflare (opens browser)
echo "Step 1: Authenticating with Cloudflare..."
echo "This will open your browser. Log in with the Cloudflare account that manages $HOSTNAME."
echo ""
cloudflared tunnel login

# Step 2: Create named tunnel
echo ""
echo "Step 2: Creating tunnel '$TUNNEL_NAME'..."
if cloudflared tunnel list | grep -q "$TUNNEL_NAME"; then
  echo "Tunnel '$TUNNEL_NAME' already exists — skipping creation."
  TUNNEL_ID=$(cloudflared tunnel list | grep "$TUNNEL_NAME" | awk '{print $1}')
else
  cloudflared tunnel create "$TUNNEL_NAME"
  TUNNEL_ID=$(cloudflared tunnel list | grep "$TUNNEL_NAME" | awk '{print $1}')
fi
echo "Tunnel ID: $TUNNEL_ID"

# Step 3: Write tunnel config
CONFIG_DIR="$HOME/.cloudflared"
CONFIG_FILE="$CONFIG_DIR/${TUNNEL_NAME}.yml"

echo ""
echo "Step 3: Writing tunnel config to $CONFIG_FILE..."
mkdir -p "$CONFIG_DIR"
cat > "$CONFIG_FILE" <<EOF
tunnel: $TUNNEL_ID
credentials-file: $CONFIG_DIR/$TUNNEL_ID.json

ingress:
  - hostname: $HOSTNAME
    path: /apps/homequest
    service: http://localhost:$LOCAL_PORT
  - service: http_status:404
EOF
echo "Config written."

# Step 4: Create DNS route
echo ""
echo "Step 4: Routing $HOSTNAME$SUBDOMAIN_PATH → tunnel..."
cloudflared tunnel route dns "$TUNNEL_NAME" "$HOSTNAME"
echo "DNS route created."

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Required env vars (add to .env.local):"
echo "  DATABASE_URL=file:./prisma/dev.db"
echo "  RAPIDAPI_KEY=<your RapidAPI key for Zillow/Realtor>"
echo "  ANTHROPIC_API_KEY=<your Anthropic key>"
echo "  WALKSCORE_API_KEY=<walkscore.com/professional/api.php>"
echo "  GREATSCHOOLS_API_KEY=<greatschools.org/gk/about/api>"
echo "  GOOGLE_MAPS_API_KEY=<Distance Matrix API (optional)>"
echo "  CRON_SECRET=<random secret for POST /api/cron>"
echo "  NEXT_PUBLIC_BASE_PATH=/apps/homequest"
echo ""
echo "Next steps:"
echo "  1. npm run build"
echo "  2. npm run start -- -p $LOCAL_PORT"
echo "  3. cloudflared tunnel --config $CONFIG_FILE run $TUNNEL_NAME"
echo ""
echo "The app will be live at: https://$HOSTNAME$SUBDOMAIN_PATH"
