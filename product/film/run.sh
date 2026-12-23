#!/bin/bash
# run.sh <tool id> [still|voice|film]. Needs S = a work folder with tts/ (kokoro-onnx, soundfile, model files) and this repository served on port 5252.
H=$(cd $(dirname $0) && pwd); S=${S:?}; s=$1; m=${2:-film}; W=$S/sfilm/$s; mkdir -p $W $S/lines; PY=$S/tts/v/bin/python
export FONT=$H/../lib/fonts/Geist-Variable.woff2 ART=$H/../../pictures/$s.webp
[ $s = spurlabs ] && ART=$H/../../pictures/hero.webp
export GROUND=$(python3 -c "import json;d=json.load(open('$H/../../data/registry.json'));k={t['id']:t['step'] for t in d['tools']}.get('$s','');print({'Deliver':'#ffd02f','Recover':'#ffd02f','Operate':'#b8dba8'}.get(k,'#bedcf6'))")
python3 $H/tour.py $s $W || exit 1
k=$(md5sum < $W/script.json); [ "$k" = "$(cat $W/voice.md5 2>/dev/null)" ] || { LINES=$S/lines $PY $H/voice.py $W/script.json $W --model $S/tts/kokoro-v1.0.onnx --voices $S/tts/voices-v1.0.bin 2>&1 | tail -1; echo "$k" > $W/voice.md5; }
[ $m = voice ] && exit
[ $m = still ] && { rm -f $W/s-*.jpg; STILLS=1 node $H/tour.cjs $s $W; exit; }
node $H/tour.cjs $s $W || exit 1
$PY $H/voice.py $W/script.json $W --mix
ffmpeg -v error -y -i $W/silent.mp4 -i $W/voice.wav -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart $W/tour.mp4 && ls -la $W/tour.mp4 | awk '{print $5}'
