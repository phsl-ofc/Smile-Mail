# DirectAdmin on Ubuntu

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
