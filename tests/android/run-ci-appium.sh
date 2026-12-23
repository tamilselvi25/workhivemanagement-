#!/usr/bin/env bash
set -euo pipefail

nohup appium --address 127.0.0.1 --port 4723 > /tmp/appium.log 2>&1 &

for i in $(seq 1 30); do
  if curl -s http://127.0.0.1:4723/status | grep -q '"ready":true'; then
    echo "Appium server is ready."
    break
  fi
  sleep 1
done

cd tests
npm run test:android
