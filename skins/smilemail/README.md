# Smile Mail 2.2.1

A Gmail-inspired theme for Roundcube 1.7.x, extending the bundled Elastic skin.

Copy this directory to `skins/smilemail` inside an existing Roundcube installation. Keep `skins/elastic` installed and select Smile Mail in Settings → Preferences → User Interface. To set the default, update the existing `$config['skin']` assignment to `'smilemail'` in `config/config.inc.php`.

The theme provides light and dark appearance, a responsive Gmail-style inbox, an Android-style mobile drawer, native message actions, attachment cards and quick settings for list density. Messages open with one click; native checkboxes and stars preserve their behavior. Selecting messages exposes archive, spam, delete, read/unread, move and more actions. Desktop composition opens inside the current page, with minimize, expand and acknowledged draft saving on close; one composer is open at a time. Phones use full-screen composition. Folder shortcuts start with Inbox, followed by existing Drafts, Sent, Spam and Trash mailboxes. Authentication, HTML sanitization, IMAP/SMTP, uploads and compose options remain Roundcube's responsibility.

English and Portuguese labels are supplied for the custom controls. Native labels follow Roundcube's language setting. Density is saved locally; no mailbox data, passwords or authentication tokens are stored by the skin. Message names and attachment names are handled as text. Native suspicious-sender warnings remain visible.

For image signatures, the Signature button activates the native HTML editor and then inserts the selected identity's existing signature. Typed content uses Roundcube's own format conversion and confirmation. Configure the image in the identity's HTML signature. Text-only signatures retain their current format.

See LICENSE.md for attribution and license terms. Project: https://github.com/phsl-ofc/Smile-Mail
