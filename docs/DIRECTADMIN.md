# DirectAdmin on Ubuntu

## Update an existing Smile Mail installation

The [updater](../tools/update-directadmin.py) targets Smile Mail **2.2.0** on Roundcube **1.7.x**. It requires root access and Python 3. It resolves the DirectAdmin `public_html` symlink, verifies the release ZIP against its pinned SHA-256 and backs up both existing theme directories under `/root/smilemail-backup-*` before replacing them. It prepares both copies before the swap and attempts rollback if a swap fails.

The active theme and CustomBuild's `custom/roundcube/skins/smilemail` are updated. Existing configuration files, mail data and user preferences remain in place. Locally edited theme files are replaced; their previous copies remain in the backup. No mail services are restarted.

Download and inspect the updater, then run it through SSH:

```bash
script=$(mktemp)
curl -fsSL https://raw.githubusercontent.com/phsl-ofc/Smile-Mail/main/tools/update-directadmin.py -o "$script" && sudo python3 "$script"
rm -f -- "$script"
```

For a different application location, add `--roundcube /absolute/path/to/roundcube` to the Python command. Use the application root or its `public_html` entry point. Sign out, sign back in and refresh the browser with Ctrl+F5 after updating.

The updater is validated with temporary filesystem fixtures, including a failed second swap and restoration of both themes. It has not been executed against a live DirectAdmin server as part of these checks.

## First installation

Install this theme into an existing Roundcube 1.7.x installation. DirectAdmin may expose a symlink to Roundcube's `public_html` directory, so first locate the **application root containing `config`, `plugins` and `skins`**. The skin belongs under that application root.

1. Back up the existing Roundcube configuration, an existing `skins/smilemail`, and any CustomBuild override you will change.
2. Copy `skins/smilemail` to the active application's `skins` directory. Match the owner/group of the existing Elastic skin. Directories should be readable/executable by the web server (`755`); files should be readable (`644`). The web server does not need write access to the theme.
3. To retain the theme through CustomBuild updates, also place it at:

   ```text
   /usr/local/directadmin/custombuild/custom/roundcube/skins/smilemail
   ```

4. Update the existing `$config['skin']` assignment to `'smilemail'` in the active `config/config.inc.php`. To persist a default configuration override, use CustomBuild's supported file:

   ```text
   /usr/local/directadmin/custombuild/custom/roundcube/config.inc.php
   ```

   Preserve its existing settings. If a `skins_allowed` list is configured, add `smilemail` to that list.

5. Sign out and back in. An account with a saved skin preference must select Smile Mail under Settings → Preferences → User Interface.

A theme change does not require changing IMAP/SMTP settings, replacing Roundcube's database or restarting mail services. Use the backups to restore the previous skin/default if necessary.

Official references: [CustomBuild webmail customization](https://docs.directadmin.com/other-hosting-services/webmail/#how-to-customize-the-configuration-for-roundcube-or-squirrelmail), [Roundcube 1.7 installation layout](https://docs.directadmin.com/changelog/version-1.702.html#roundcube-installation-improvements).
