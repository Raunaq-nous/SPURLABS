"""Bundle src/ and data/registry.json into one self-contained index.html."""
import json, pathlib, re
root = pathlib.Path(__file__).parent; src = root / 'src'
data = json.loads((root / 'data' / 'registry.json').read_text(encoding='utf-8'))
films = {}
for f in sorted((root / 'films').glob('*.vtt')):  # a film is on the site once films/<id>.mp4, .jpg and .vtt exist
    if (f.with_suffix('.mp4')).exists(): h, m, s = re.findall(r'--> (?:(\d+):)?(\d+):([\d.]+)', f.read_text())[-1]; films[f.stem] = round(int(h or 0) * 3600 + int(m) * 60 + float(s) + 2)
js = 'window.Spur=window.Spur||{};window.Spur.DATA=' + json.dumps(data, ensure_ascii=False) + ';window.Spur.FILMS=' + json.dumps(films) + ';\n' + '\n'.join('try{\n' + (src / f).read_text(encoding='utf-8') + '\n}catch(e){console.warn(e)}' for f in ['ascii.js', 'engine.js', 'site.js'])
html = (src / 'index.template.html').read_text(encoding='utf-8').replace('{{CSS}}', (src / 'styles.css').read_text(encoding='utf-8')).replace('{{JS}}', js.replace('</script', '<\\/script'))
(root / 'index.html').write_text(html, encoding='utf-8'); print('built index.html', len(html.encode()), 'bytes')
