#!/usr/bin/env bash
# rebuild the character module after editing web/roman.js or web/indo.js
cd "$(dirname "$0")" && cat web/toonbase.js web/roman.js web/indo.js > web/toon.js && node --check web/toon.js 2>/dev/null || node --input-type=module -e "import('./web/toon.js').catch(e=>{console.log('SYNTAX/LOAD', e.message)})" 
