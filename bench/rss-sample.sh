#!/bin/bash
# Sample peak RSS of the cache action processes while a label is active.
# Started detached (setsid) by the benchmark workflow; the label file is
# switched by the timer steps around each measured action.
dir=$1
while true; do
    label=$(cat "$dir/rss.label" 2>/dev/null || echo idle)
    if [ "$label" != idle ]; then
        max=$(ps -eo rss=,args= 2>/dev/null |
            grep -E "save/index.js|restore/index.js|save-only/index.js|restore-only/index.js|dist/bun/index.js|fast-cache-action" |
            grep -v grep |
            awk '{ if ($1 > m) m = $1 } END { print m + 0 }')
        echo "$label $max" >> "$dir/rss.log"
    fi
    sleep 0.1
done
