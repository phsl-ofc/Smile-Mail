from pathlib import Path
import hashlib
import json
import re
import subprocess
import tempfile

root = Path(__file__).resolve().parent.parent
skin = root / 'skins/smilemail'
meta = json.loads((skin / 'meta.json').read_text(encoding='utf-8'))
assert meta['extends'] == 'elastic'
assert meta['name'] == 'Smile Mail'
assert meta['config']['supported_layouts'] == ['widescreen']
assert meta['config']['dark_mode_support'] is True
assert not list(skin.rglob('*.php'))
checks = 5
for source in sorted(skin.rglob('*.js')):
    subprocess.run(['node', '--check', str(source)], check=True)
    script = source.read_text(encoding='utf-8')
    for sink in ('innerHTML', 'outerHTML', 'insertAdjacentHTML', 'document.write', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'postMessage('):
        assert sink not in script, f'Unexpected script capability: {source.name}: {sink}'
    assert not re.search(r'rcmail\.(?:command|confirm_dialog|send_message|http_post|html_editor)\s*=', script)
    checks += 12
for source in sorted(skin.rglob('*.html')):
    html = source.read_text(encoding='utf-8')
    for script in re.findall(r'<script\b[^>]*>(.*?)</script>', html, re.S | re.I):
        if not script.strip():
            continue
        with tempfile.TemporaryDirectory(prefix='smilemail-check-') as directory:
            path = Path(directory) / 'inline.js'
            path.write_text(script, encoding='utf-8')
            subprocess.run(['node', '--check', str(path)], check=True)
        checks += 1
for source in sorted((skin / 'styles').glob('*.css')):
    css = source.read_text(encoding='utf-8')
    assert css.count('{') == css.count('}'), f'Unbalanced CSS: {source.name}'
    for match in re.findall(r'url\(\s*[\'\"]?([^\'\")]+)', css):
        if match.startswith(('data:', '#')):
            continue
        assert not re.match(r'(?:[a-z]+:)?//', match), f'External CSS resource: {match}'
        path = (source.parent / match.split('?')[0]).resolve()
        assert path.is_relative_to(skin.resolve()) and path.is_file(), f'Missing or escaping asset: {match}'
        checks += 1
login = (skin / 'templates/login.html').read_text(encoding='utf-8')
assert 'name="loginform"' in login and '<roundcube:form' in login and 'method="post"' in login
assert '<form' not in login.lower()
message = (skin / 'templates/message.html').read_text(encoding='utf-8')
for native in ('messageSummary', 'messageHeaders', 'messageBody', 'messageAttachments'):
    assert f'name="{native}"' in message
assert message.index('name="messageBody"') < message.index('name="messageAttachments"')
menu = (skin / 'templates/includes/menu.html').read_text(encoding='utf-8')
assert '<roundcube:container name="taskbar" id="taskmenu"' in menu
for inherited in ('compose.html', 'includes/mail-menu.html', 'includes/footer.html'):
    assert not (skin / 'templates' / inherited).exists(), f'Unexpected native override: {inherited}'
checks += 11
manifest = (root / 'checksums.sha256').read_text(encoding='ascii').splitlines()
expected = set()
for line in manifest:
    digest, relative = line.split('  ', 1)
    path = (root / relative).resolve()
    assert path.is_relative_to(skin.resolve()) and not path.is_symlink() and path.is_file()
    assert hashlib.sha256(path.read_bytes()).hexdigest() == digest, f'Source checksum mismatch: {relative}'
    expected.add(path)
    checks += 1
assert expected == {p.resolve() for p in skin.rglob('*') if p.is_file()}
assert (root / 'LICENSE').read_text(encoding='utf-8').startswith('Creative Commons Legal Code')
assert (skin / 'fonts/OFL-OpenSans.txt').is_file()
for image in re.findall(r'docs/examples/([\w-]+\.png)', (root / 'README.md').read_text(encoding='utf-8')):
    assert (root / 'docs/examples' / image).is_file(), f'Missing README image: {image}'
    checks += 1
print(json.dumps({'passed':True, 'checks':checks, 'version':meta['version']}))
