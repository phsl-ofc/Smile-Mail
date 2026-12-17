import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile

spec = importlib.util.spec_from_file_location('updater', Path(__file__).with_name('update-directadmin.py'))
updater = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updater)


class UpdateTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='smilemail-update-test-')
        self.addCleanup(self.temporary.cleanup)
        self.base = Path(self.temporary.name)
        self.root = self.base / 'roundcube'
        self.custom = self.base / 'custombuild/custom/roundcube'
        self.source = self.base / 'package'
        self.backup = self.base / 'backup'
        self.write(self.root / 'config/config.inc.php', 'Existing configuration stays intact')
        self.write(self.root / 'program/include/iniset.php', "define('RCMAIL_VERSION', '1.7.7');")
        self.write(self.root / 'skins/elastic/meta.json', '{}')
        self.write(self.root / 'skins/smilemail/obsolete.js', 'old active file')
        self.write(self.custom / 'skins/smilemail/obsolete.js', 'old custom file')
        self.write(self.custom / 'config.inc.php', 'Existing CustomBuild configuration')
        self.write(self.root / 'mailbox-example', 'Message outside the skin')
        self.write(self.source / 'meta.json', json.dumps({'version': updater.VERSION, 'extends': 'elastic'}))
        self.write(self.source / 'styles/new.css', 'body { color: black; }')

    @staticmethod
    def write(path, text):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding='utf-8')

    @staticmethod
    def snapshot(path):
        return {p.relative_to(path).as_posix(): p.read_bytes() for p in path.rglob('*') if p.is_file()}

    def archive(self, extra=None):
        data = io.BytesIO()
        with zipfile.ZipFile(data, 'w') as package:
            for path in self.source.rglob('*'):
                if path.is_file():
                    package.write(path, 'skins/smilemail/' + path.relative_to(self.source).as_posix())
            if extra:
                package.writestr(extra, 'outside')
        return data.getvalue()

    def test_public_html_entry_resolves_application_root(self):
        (self.root / 'public_html').mkdir()
        self.assertEqual(updater.application_root(self.root / 'public_html'), self.root.resolve())

    @unittest.skipUnless(os.name == 'posix', 'Linux symlink behavior')
    def test_directadmin_symlink_resolves_to_application_root(self):
        (self.root / 'public_html').mkdir()
        entry = self.base / 'webmail'
        entry.symlink_to(self.root / 'public_html', target_is_directory=True)
        self.assertEqual(updater.application_root(entry), self.root.resolve())

    def test_wrong_roundcube_version_stops(self):
        self.write(self.root / 'program/include/iniset.php', "define('RCMAIL_VERSION', '1.6.0');")
        with self.assertRaises(ValueError):
            updater.application_root(self.root)
        self.assertFalse(self.backup.exists())

    def test_checksum_failure_does_not_extract(self):
        destination = self.base / 'unpacked'
        with self.assertRaisesRegex(ValueError, 'SHA-256'):
            updater.unpack(self.archive(), destination)
        self.assertFalse(destination.exists())

    def test_verified_zip_extracts_only_the_skin(self):
        data = self.archive('INSTALL.md')
        destination = self.base / 'unpacked'
        with patch.object(updater, 'SHA256', hashlib.sha256(data).hexdigest()):
            source = updater.unpack(data, destination)
        self.assertEqual(self.snapshot(source), self.snapshot(self.source))
        self.assertFalse((destination / 'INSTALL.md').exists())

    def test_unsafe_zip_path_stops(self):
        data = self.archive('skins/smilemail/../../../escaped.txt')
        with patch.object(updater, 'SHA256', hashlib.sha256(data).hexdigest()):
            with self.assertRaisesRegex(ValueError, 'inseguro'):
                updater.unpack(data, self.base / 'unpacked')
        self.assertFalse((self.base / 'escaped.txt').exists())

    def test_replaces_both_skins_and_preserves_backups_config_and_mail(self):
        config = (self.root / 'config/config.inc.php').read_bytes()
        custom_config = (self.custom / 'config.inc.php').read_bytes()
        updater.update(self.source, self.root, self.custom, self.backup)
        for target in (self.root / 'skins/smilemail', self.custom / 'skins/smilemail'):
            self.assertEqual(self.snapshot(target), self.snapshot(self.source))
            if os.name == 'posix':
                self.assertEqual(target.stat().st_mode & 0o777, 0o755)
                self.assertEqual((target / 'meta.json').stat().st_mode & 0o777, 0o644)
        self.assertEqual((self.backup / 'active/obsolete.js').read_text(), 'old active file')
        self.assertEqual((self.backup / 'custombuild/obsolete.js').read_text(), 'old custom file')
        self.assertTrue((self.backup / 'manifest.json').is_file())
        self.assertEqual((self.root / 'config/config.inc.php').read_bytes(), config)
        self.assertEqual((self.custom / 'config.inc.php').read_bytes(), custom_config)
        self.assertEqual((self.root / 'mailbox-example').read_text(), 'Message outside the skin')
        self.assertFalse(list(self.root.glob('skins/.smilemail-*')))
        self.assertFalse(list(self.custom.glob('skins/.smilemail-*')))

    def test_failed_second_promotion_restores_both_skins(self):
        active = self.snapshot(self.root / 'skins/smilemail')
        custom = self.snapshot(self.custom / 'skins/smilemail')
        rename = os.rename

        def fail_second_promotion(source, target):
            if Path(source).name.startswith('.smilemail-new-') and Path(target) == self.custom / 'skins/smilemail':
                raise OSError('Simulated rename failure')
            return rename(source, target)

        with patch.object(updater.os, 'rename', fail_second_promotion):
            with self.assertRaisesRegex(OSError, 'Simulated'):
                updater.update(self.source, self.root, self.custom, self.backup)
        self.assertEqual(self.snapshot(self.root / 'skins/smilemail'), active)
        self.assertEqual(self.snapshot(self.custom / 'skins/smilemail'), custom)
        self.assertEqual(self.snapshot(self.backup / 'active'), active)
        self.assertFalse(list(self.root.glob('skins/.smilemail-*')))
        self.assertFalse(list(self.custom.glob('skins/.smilemail-*')))

    def test_creates_missing_custombuild_copy(self):
        (self.custom / 'skins/smilemail').rename(self.custom / 'skins/other-theme')
        manifest = updater.update(self.source, self.root, self.custom, self.backup)
        self.assertEqual(self.snapshot(self.custom / 'skins/smilemail'), self.snapshot(self.source))
        self.assertIsNone(manifest['targets'][1]['backup'])
        self.assertEqual((self.custom / 'skins/other-theme/obsolete.js').read_text(), 'old custom file')


if __name__ == '__main__':
    unittest.main()
