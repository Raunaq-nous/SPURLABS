#!/bin/bash
# publish.sh: puts every finished film on the site (films/<id>.mp4, .vtt and a poster), then rebuilds. Needs S, as run.sh does.
R=$(cd $(dirname $0)/../.. && pwd); mkdir -p $R/films/screen; for W in $S/sfilm/*/; do s=$(basename $W); [ -s $W/film.md5 ] || continue
  cp $W/tour.mp4 $R/films/$s.mp4; cp $W/captions.vtt $R/films/$s.vtt; t=$(python3 -c "import json;v=json.load(open('$W/voice.json'));print(round(v['scenes'][1]['start']+2.5,1))"); ffmpeg -v error -y -ss $t -i $W/tour.mp4 -frames:v 1 -vf scale=1280:-1 -q:v 4 $R/films/$s.jpg; ffmpeg -v error -y -i $R/films/$s.jpg -q:v 82 $R/films/screen/$s.webp; done
cd $R && python3 build.py && ls films/*.mp4 | wc -l && du -sh films
