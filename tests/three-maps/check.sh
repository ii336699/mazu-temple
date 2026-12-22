#!/bin/sh
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$here/../../public/three-maps"
node "$here/quests.cjs"
node "$here/workshop.cjs"
node "$here/scrolls.cjs" "$PWD"
for region in cloudlake badlands desert shuge taiye qianli bian; do
 node "$here/scene.cjs" "$PWD" "$region"
done
