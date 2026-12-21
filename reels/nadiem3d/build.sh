#!/usr/bin/env bash
# rebuild web/toon.js (characters + fx) after editing roman.js / cast.js
cd "$(dirname "$0")/web" && cat toonbase.js roman.js cast.js gib_cast.js kaj_cast.js nadiem_cast.js > toon.js && echo "toon.js $(wc -l < toon.js) lines"
