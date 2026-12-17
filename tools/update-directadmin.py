#!/usr/bin/env python3
import argparse
from datetime import datetime
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import sys
import tempfile
import urllib.request
import uuid
import zipfile

VERSION = '2.2.1'
URL = 'https://github.com/phsl-ofc/Smile-Mail/releases/download/v2.2.1/smilemail-roundcube-1.7.zip'
SHA256 = '43b4a86e633892155b6f5772ed0de283f5c2638d8f79275fc0fef02c5ab2be49'


def application_root(candidate):
    root = Path(candidate).resolve(strict=True)
    if root.name == 'public_html':
        root = root.parent
    if not (root / 'config/config.inc.php').is_file() or not (root / 'skins/elastic').is_dir():
        raise ValueError('Raiz do Roundcube/Elastic nao encontrada. Use --roundcube /caminho/da/aplicacao.')
    version = (root / 'program/include/iniset.php').read_text(encoding='utf-8')
    if not re.search(r'''RCMAIL_VERSION['"]\s*,\s*['"]1\.7(?:[.\-'"])''', version):
        raise ValueError('Esta atualizacao requer Roundcube 1.7.x.')
    if (root / 'skins').is_symlink():
        raise ValueError('Diretorio skins personalizado por link simbolico; revise o caminho manualmente.')
    return root


def unpack(data, destination):
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise ValueError('SHA-256 incorreto. Nenhum tema foi substituido.')
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        if len(archive.infolist()) > 1000 or sum(entry.file_size for entry in archive.infolist()) > 20_000_000:
            raise ValueError('Pacote excede o tamanho permitido.')
        for entry in archive.infolist():
            path = PurePosixPath(entry.filename)
            mode = entry.external_attr >> 16
            if path.is_absolute() or '..' in path.parts or '\\' in entry.filename or stat.S_ISLNK(mode):
                raise ValueError('Caminho inseguro no pacote.')
            if path.parts[:2] != ('skins', 'smilemail'):
                continue
            target = Path(destination).joinpath(*path.parts)
            if entry.is_dir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(archive.read(entry))
    source = Path(destination) / 'skins/smilemail'
    meta = json.loads((source / 'meta.json').read_text(encoding='utf-8'))
    if meta.get('version') != VERSION or meta.get('extends') != 'elastic':
        raise ValueError('Versao ou estrutura do tema incorreta.')
    return source


def copy_owned(source, destination, owner=None):
    shutil.copytree(source, destination, symlinks=True, dirs_exist_ok=True)
    for original in [source] + list(source.rglob('*')):
        copied = destination / original.relative_to(source)
        info = original.lstat()
        if owner is not None:
            copied.chmod(0o755 if copied.is_dir() else 0o644)
        if hasattr(os, 'chown'):
            os.chown(copied, *(owner or (info.st_uid, info.st_gid)), follow_symlinks=False)


def remove_temporary(path, parent, prefix):
    if path.parent != parent or not path.name.startswith(prefix) or path.is_symlink():
        raise ValueError('Limpeza recusada fora do diretorio temporario esperado.')
    if path.exists():
        shutil.rmtree(path)


def update(source, root, custom, backup):
    active = root / 'skins/smilemail'
    targets = [(active, 'active', root / 'skins/elastic'), (custom / 'skins/smilemail', 'custombuild', None)]
    if not active.is_dir():
        raise ValueError('Smile Mail nao esta instalado. Este comando atualiza uma instalacao existente.')
    for target, _, _ in targets:
        if target.parent.is_symlink() or target.is_symlink() or (target.exists() and not target.is_dir()):
            raise ValueError('Destino deve ser um diretorio real: ' + str(target))
    if active.resolve() == targets[1][0].resolve():
        raise ValueError('Os destinos ativo e CustomBuild devem ser distintos.')
    backup.mkdir(mode=0o700, parents=True, exist_ok=False)
    records = []
    manifest = {'version': VERSION, 'sha256': SHA256, 'targets': []}
    try:
        for target, name, reference in targets:
            existed = target.exists()
            if existed:
                copy_owned(target, backup / name)
            target.parent.mkdir(parents=True, exist_ok=True)
            reference = reference or (target if existed else target.parent)
            info = reference.stat()
            stage = Path(tempfile.mkdtemp(prefix='.smilemail-new-', dir=target.parent))
            record = {'target': target, 'stage': stage, 'previous': target.parent / ('.smilemail-old-' + uuid.uuid4().hex), 'installed': False, 'moved': False}
            records.append(record)
            copy_owned(source, stage, owner=(info.st_uid, info.st_gid))
            manifest['targets'].append({'path': str(target), 'backup': name if existed else None})
        (backup / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
        for record in records:
            if record['target'].exists():
                os.rename(record['target'], record['previous'])
                record['moved'] = True
            os.rename(record['stage'], record['target'])
            record['installed'] = True
    except BaseException:
        failures = []
        for record in reversed(records):
            try:
                if record['installed']:
                    os.rename(record['target'], record['stage'])
                if record['moved']:
                    os.rename(record['previous'], record['target'])
            except OSError as error:
                failures.append(str(error))
        if failures:
            raise RuntimeError('Restauracao incompleta. Preserve os diretorios .smilemail-old-* e o backup: ' + str(backup)) from None
        raise
    finally:
        for record in records:
            remove_temporary(record['stage'], record['target'].parent, '.smilemail-new-')
    for record in records:
        remove_temporary(record['previous'], record['target'].parent, '.smilemail-old-')
    return manifest


def main():
    parser = argparse.ArgumentParser(description='Atualiza o Smile Mail existente no DirectAdmin com backup.')
    parser.add_argument('--roundcube', default='/var/www/html/roundcube')
    args = parser.parse_args()
    if not hasattr(os, 'geteuid') or os.geteuid() != 0:
        raise ValueError('Execute com sudo python3 ou como root em Ubuntu/Linux.')
    import fcntl
    os.umask(0o077)
    custombuild = Path('/usr/local/directadmin/custombuild')
    if not custombuild.is_dir():
        raise ValueError('CustomBuild do DirectAdmin nao encontrado.')
    with open('/root/.smilemail-update.lock', 'a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Outra atualizacao do Smile Mail esta em andamento.') from None
        root = application_root(args.roundcube)
        custom = (custombuild / 'custom/roundcube').resolve()
        print('Roundcube: ' + str(root), flush=True)
        print('Baixando e verificando Smile Mail ' + VERSION + '...', flush=True)
        request = urllib.request.Request(URL, headers={'User-Agent': 'Smile-Mail-Updater/' + VERSION})
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read(5_000_001)
        with tempfile.TemporaryDirectory(prefix='smilemail-download-') as temporary:
            source = unpack(data, temporary)
            backup = Path('/root') / ('smilemail-backup-' + datetime.now().strftime('%Y%m%d-%H%M%S') + '-' + uuid.uuid4().hex[:8])
            print('Backup: ' + str(backup), flush=True)
            update(source, root, custom, backup)
        print('Smile Mail ' + VERSION + ' atualizado no tema ativo e no CustomBuild.')
        print('Backup: ' + str(backup))
        print('Saia do webmail, entre novamente e atualize o navegador com Ctrl+F5.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as error:
        print('Falha: ' + str(error), file=sys.stderr)
        sys.exit(1)
