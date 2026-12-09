#!/bin/bash
# Usage: fullrender.sh <project dir> <total frames> [parallel jobs, default 4]
# Full render in parallel frame ranges; frames that already exist are skipped (RESUME=1), so it can be re-run after an interruption.
export PATH="/nix/var/nix/profiles/default/bin:$PATH"
cd "$1" || exit 1
T="$2"; J="${3:-4}"
[ -n "$T" ] || { echo "usage: fullrender.sh <project dir> <total frames> [jobs]"; exit 1; }
mkdir -p frames work
pids=()
for ((i = 0; i < J; i++)); do
  a=$(( T * i / J )); b=$(( T * (i + 1) / J - 1 ))
  RESUME=1 node render.mjs frames "$a-$b" > "work/full$((i + 1)).log" 2>&1 &
  pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
for ((i = 1; i <= J; i++)); do echo "full$i: $(grep -ci 'err' "work/full$i.log") err | $(tail -n 1 "work/full$i.log")"; done
echo "frames: $(ls frames | wc -l) of $T"
