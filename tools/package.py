from pathlib import Path
import hashlib
import json
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parent.parent
version = json.loads((root / 'skins/smilemail/meta.json').read_text(encoding='utf-8'))['version']
subprocess.run([sys.executable, str(root / 'tools/check.py')], check=True)
out = root / 'dist'
out.mkdir(exist_ok=True)
archive = out / 'smilemail-roundcube-1.7.zip'
files = sorted(p for p in (root / 'skins/smilemail').rglob('*') if p.is_file())
files += [root / name for name in ('LICENSE','NOTICE.md','SECURITY.md','CHANGELOG.md','checksums.sha256')]
files += [root / 'docs/DIRECTADMIN.md']
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as output:
    for path in files:
        entry = zipfile.ZipInfo(path.relative_to(root).as_posix(), (2026,12,16,0,0,0))
        entry.compress_type = zipfile.ZIP_DEFLATED
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        output.writestr(entry, path.read_bytes())
    entry = zipfile.ZipInfo('INSTALL.md', (2026,12,16,0,0,0))
    entry.compress_type = zipfile.ZIP_DEFLATED
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    output.writestr(entry, f'''# Smile Mail {version}

A Gmail-inspired theme for Roundcube 1.7.x. Keep the bundled Elastic skin installed.

Back up an existing skins/smilemail directory, then copy this archive's skins/smilemail to the Roundcube application root containing config, plugins and skins.

Choose Smile Mail under Settings → Preferences → User Interface. To set the installation default, update the existing config/config.inc.php assignment to $config['skin'] = 'smilemail';. Add smilemail to an existing skins_allowed list if one is configured. Sign out and back in after installation.

For DirectAdmin on Ubuntu, see docs/DIRECTADMIN.md. Complete documentation and English interface examples: https://github.com/phsl-ofc/Smile-Mail

License: CC BY-SA 3.0; see LICENSE and NOTICE.md. Security reports: https://github.com/phsl-ofc/Smile-Mail/security/advisories/new
''')
with zipfile.ZipFile(archive) as output:
    assert output.testzip() is None
    assert len(output.namelist()) == len(files) + 1
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
(out / 'SHA256SUMS.txt').write_bytes((digest + '  ' + archive.name + '\n').encode('ascii'))
print(json.dumps({'file':str(archive),'bytes':archive.stat().st_size,'files':len(files)+1,'sha256':digest}))
