# Smile Mail 2.1.1

A Gmail-inspired theme for Roundcube 1.7.x, extending the bundled Elastic skin.

Copy this directory to `skins/smilemail` inside an existing Roundcube installation. Keep `skins/elastic` installed and select Smile Mail in Settings → Preferences → User Interface. To set the default, update the existing `$config['skin']` assignment to `'smilemail'` in `config/config.inc.php`.

The theme provides light and dark appearance, a responsive Gmail-style inbox, an Android-style mobile drawer, native message actions, attachment cards and quick settings for list density. Folder shortcuts start with Inbox, followed by existing Drafts, Sent, Spam and Trash mailboxes. Authentication, HTML sanitization, IMAP/SMTP, uploads and compose options remain Roundcube's responsibility.

English and Portuguese labels are supplied for the custom controls. Native labels follow Roundcube's language setting. Density is saved locally; no mailbox data, passwords or authentication tokens are stored by the skin. Message names and attachment names are handled as text. Native suspicious-sender warnings remain visible.

See LICENSE.md for attribution and license terms. Project: https://github.com/phsl-ofc/Smile-Mail
