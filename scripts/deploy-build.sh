#!/usr/bin/env bash
# Copies the contents of build/ (not the folder itself) to a server with rsync over ssh.
# Does not build: run `npm run build` first.
#
#   scripts/deploy-build.sh [--dry-run] [--delete] user@host:/path
#
#   --dry-run  show what would be copied, change nothing
#   --delete   also remove files under /path that are not in build/ (old hashed assets);
#              off by default, as the server folder may hold files that aren't from the build
#
# Tests: scripts/deploy-build.test.sh
set -euo pipefail

usage() { echo "Usage: $0 [--dry-run] [--delete] user@host:/path" >&2; exit 2; }

opts=()
dest=""
while [ $# -gt 0 ]; do
    case $1 in
        --delete) opts+=(--delete) ;;
        --dry-run | -n) opts+=(--dry-run) ;;
        -h | --help) usage ;;
        -*) echo "Unknown option: $1" >&2; usage ;;
        *) [ -z "$dest" ] || usage; dest=$1 ;;
    esac
    shift
done
[ -n "$dest" ] || usage
# An absolute remote path: a relative one would land in the login user's home folder.
[[ $dest =~ ^[^@:/[:space:]]+@[^:/[:space:]]+:/.* ]] || { echo "Destination must look like user@host:/path" >&2; exit 2; }

root=$(cd "$(dirname "$0")/.." && pwd)
[ -f "$root/build/index.html" ] || { echo "No $root/build/index.html: run npm run build first" >&2; exit 1; }

# The trailing slash on build/ copies its contents into the destination, not a build/ folder inside it.
rsync -avz ${opts[@]+"${opts[@]}"} "$root/build/" "$dest"
