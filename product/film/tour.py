"""scripts/<slug>.txt -> script.json (for the voice) and plan.json (for the camera).
    first line   Name | opening words on screen | closing words on screen | #/start
    = Title      a new screen.   Plain line: spoken.   > act: happens while the line above it is spoken, spread evenly (or at @0.3)
    acts         go #/hash . click X . point X . type X = words . slide X = 0..1 . drag X = Y . zoom X = 1.6 . wide . scroll 400|top|end . key Enter . wait 1
    ~ word = say it like this.   X is the visible words of the thing (add " #2" for the second) or css:selector"""
import json, re, sys
from pathlib import Path
SAY = {"SPURLABS": "Spur Labs", "SharePoint": "Share Point", "PDFs": "P D Fs", "PDF": "P D F", "Qualtrics": "Kwoltrix", "ArchiMate": "Archie Mate"}
slug, out = sys.argv[1], Path(sys.argv[2]); L = [x.rstrip() for x in (Path(__file__).parent / "scripts" / f"{slug}.txt").read_text().splitlines() if x.strip()]
name, op, end, start = [x.strip() for x in L[0].split("|")]; say, sc = dict(SAY), [dict(title="", lines=[], acts=[])]
for x in L[1:]:
    if x[0] == "=": sc.append(dict(title=x[1:].strip(), lines=[], acts=[]))
    elif x[0] == "~": a, b = x[1:].split("="); say[a.strip()] = b.strip()
    elif x[0] == ">":
        m = re.match(r"> ?(?:@([\d.]+) )?(\w+) ?(.*)", x); f, d, r = m.groups(); a = dict(do=d, line=len(sc[-1]["lines"]) - 1, frac=float(f) if f else None)
        if d in ("type", "drag"): r, a["text"] = r.split(" = ", 1)
        if d in ("slide", "zoom") and " = " in r: r, v = r.split(" = "); a["val"] = float(v)
        a["arg"] = r.strip(); sc[-1]["acts"].append(a)
    else: sc[-1]["lines"].append(x)
sc.append(dict(title="", lines=[sc[-1]["lines"].pop()], acts=[])) if not any(l[:1] == "!" for l in L) else None
for s in sc:
    for i in range(-1, len(s["lines"])):
        g = [a for a in s["acts"] if a["line"] == i]
        for k, a in enumerate(g): a["frac"] = a["frac"] if a["frac"] is not None else (k + .15) / len(g)
json.dump(dict(name=name, open=op, end=end, start=start, scenes=sc), open(out / "plan.json", "w"), indent=1)
json.dump(dict(voice={"bf_emma": .55, "am_michael": .45}, speed=.99, say=say, scenes=[dict(id=str(i), lead=.5 if i else .7, tail=.55 if 0 < i < len(sc) - 1 else .5 if i == 0 else 1.6, lines=[[l, 1, .28] for l in s["lines"]]) for i, s in enumerate(sc)]), open(out / "script.json", "w"), indent=1)
print(slug, len(sc) - 2, "screens", sum(len(l.split()) for s in sc for l in s["lines"]), "words")
