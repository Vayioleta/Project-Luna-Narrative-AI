#!/bin/sh
set -e
npm install -g npm@latest || true
cd /app
npm install
npm audit fix || true
exec npm run dev
