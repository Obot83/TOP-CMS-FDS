#!/bin/bash
# Script deploy backend ke server 103.125.181.93
# Jalankan: bash deploy.sh <user_ssh>
# Contoh: bash deploy.sh root

SSH_USER=${1:-root}
SERVER=103.125.181.93
REMOTE_DIR=/opt/topmbanking

echo "=== Deploy TOP MBanking Backend ke $SERVER ==="

# Upload binary dan env
echo "Upload files..."
scp d:/Project/TOP\ MB/backend/server-linux ${SSH_USER}@${SERVER}:${REMOTE_DIR}/server
scp d:/Project/TOP\ MB/backend/.env.production ${SSH_USER}@${SERVER}:${REMOTE_DIR}/.env

# Remote: set permission, restart service
ssh ${SSH_USER}@${SERVER} "
  mkdir -p ${REMOTE_DIR}/uploads
  chmod +x ${REMOTE_DIR}/server

  # Stop existing
  pkill -f 'topmbanking/server' 2>/dev/null || true

  # Buat systemd service
  cat > /etc/systemd/system/topmbanking.service << 'EOF'
[Unit]
Description=TOP MBanking Backend API
After=network.target

[Service]
Type=simple
WorkingDirectory=${REMOTE_DIR}
EnvironmentFile=${REMOTE_DIR}/.env
ExecStart=${REMOTE_DIR}/server
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

  systemctl daemon-reload
  systemctl enable topmbanking
  systemctl restart topmbanking
  sleep 2
  systemctl status topmbanking --no-pager

  echo 'Test health endpoint...'
  curl -s http://localhost:8080/health
"
echo "=== Deploy selesai ==="
