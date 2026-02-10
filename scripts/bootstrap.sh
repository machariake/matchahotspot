#!/usr/bin/env bash
set -euo pipefail
npm install
npm run build
npm run lint
npm run test
