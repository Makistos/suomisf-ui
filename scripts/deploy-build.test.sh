#!/usr/bin/env bash
# Tests for deploy-build.sh with a fake rsync on PATH: no network, no server.
# Run: scripts/deploy-build.test.sh
set -uo pipefail

here=$(cd "$(dirname "$0")" && pwd)
fails=0
check() { if [ "$1" = "$2" ]; then echo "ok   $3"; else echo "FAIL $3"; echo "     expected: $2"; echo "     got:      $1"; fails=$((fails + 1)); fi; }

# A copy of the script in a scratch tree, so build/ can be present or missing.
tree=$(mktemp -d)
trap 'rm -rf "$tree"' EXIT
mkdir -p "$tree/scripts" "$tree/bin" "$tree/build"
cp "$here/deploy-build.sh" "$tree/scripts/"
printf '#!/bin/sh\nprintf "%%s\\n" "$@" > "%s/args"\n' "$tree" > "$tree/bin/rsync"
chmod +x "$tree/bin/rsync"
run() { PATH="$tree/bin:$PATH" "$tree/scripts/deploy-build.sh" "$@" >/dev/null 2>&1; }
args() { tr '\n' ' ' < "$tree/args" | sed 's/ $//'; }

echo '<html></html>' > "$tree/build/index.html"

run deploy@192.0.2.10:/var/www/suomisf; check "$?" 0 "copies with a valid destination"
check "$(args)" "-avz $tree/build/ deploy@192.0.2.10:/var/www/suomisf" "copies the contents of build/ (trailing slash), not the folder"

rm -f "$tree/args"
run --delete --dry-run deploy@192.0.2.10:/var/www/suomisf/; check "$?" 0 "accepts --delete and --dry-run"
check "$(args)" "-avz --delete --dry-run $tree/build/ deploy@192.0.2.10:/var/www/suomisf/" "passes --delete and --dry-run to rsync"

rm -f "$tree/args"
run; check "$?" 2 "no destination: usage error"
run deploy@192.0.2.10; check "$?" 2 "destination without a path is rejected"
run 192.0.2.10:/var/www; check "$?" 2 "destination without a user is rejected"
run deploy@192.0.2.10:www; check "$?" 2 "relative remote path is rejected"
run --force deploy@192.0.2.10:/var/www; check "$?" 2 "unknown option is rejected"
run a@b:/x c@d:/y; check "$?" 2 "two destinations are rejected"
check "$([ -e "$tree/args" ] && echo called || echo not-called)" not-called "rsync never runs on bad arguments"

rm "$tree/build/index.html"
run deploy@192.0.2.10:/var/www; check "$?" 1 "no build: refuses to copy"
check "$([ -e "$tree/args" ] && echo called || echo not-called)" not-called "rsync never runs without a build"

[ "$fails" -eq 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
