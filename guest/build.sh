#!/bin/sh
# Builds the programs the terminal tab mounts into the VM (see TerminalZone's MOUNT_BIN).
# The guest is aarch64 Alpine, so they're built statically in an arm64 Alpine container
# (needs Docker with qemu-aarch64 binfmt). Output: public/guest/<name>.
set -eu
cd "$(dirname "$0")/.."
mkdir -p public/guest
docker run --rm --platform linux/arm64 -v "$PWD:/src" -w /src alpine:3.24 sh -c '
  apk add -q gcc musl-dev fastfetch
  gcc -std=gnu11 -O2 -Wall -Wextra -static -s -o public/guest/snake guest/snake/main.c
  # Alpine'"'"'s own build: it links only musl, which the guest (same Alpine release) already has.
  cp /usr/bin/fastfetch public/guest/fastfetch
  chown '"$(id -u):$(id -g)"' public/guest/snake public/guest/fastfetch
'
ls -l public/guest
