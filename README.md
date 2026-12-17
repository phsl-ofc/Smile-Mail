# Smile Mail

A **Gmail-inspired theme for Roundcube 1.7.x**, with light and dark appearance and a responsive interface for desktop and Android-style mobile screens.

Smile Mail extends Roundcube's Elastic skin. Your existing Roundcube installation handles your mailbox, authentication and message delivery.

On desktop, **Compose** opens a window inside the current page, keeping your inbox or message visible. Minimize or expand it without losing the editor. **Save and close** waits for Roundcube to confirm draft storage. One composer is open at a time; finish or save it before starting another. Phones retain full-screen composition.

The **Signature** button activates Roundcube's HTML editor when the selected sender's saved signature includes an image. Existing text uses the native conversion, including its confirmation; the native signature handler keeps one signature container. Configure the image in your Roundcube identity's HTML signature. Text-only signatures keep their current format.

![Smile Mail inbox in light mode](docs/examples/inbox-light.png)

## Screens

These are real renders of the theme in a **static interactive model**, with English labels and fictional messages, contacts and accounts. They demonstrate the interface; they are not captures of a connected mail server.

| Light inbox | Dark inbox |
| --- | --- |
| ![Light inbox](docs/examples/inbox-light.png) | ![Dark inbox](docs/examples/inbox-dark.png) |

| Sign in | Read a message |
| --- | --- |
| ![Sign in](docs/examples/login.png) | ![Message and attachments](docs/examples/message.png) |

| Compose inside the inbox | Quick settings |
| --- | --- |
| ![Compose window inside the inbox](docs/examples/compose-window.png) | ![Quick settings](docs/examples/quick-settings.png) |

| Mobile inbox | Mobile dark mode |
| --- | --- |
| <img src="docs/examples/mobile-inbox.png" width="280" alt="Android-style mobile inbox"> | <img src="docs/examples/mobile-dark.png" width="280" alt="Mobile message in dark mode"> |

## Features

- A wide inbox with a collapsible folder sidebar, compact message rows, checkboxes, stars and native pagination.
- One-click message and draft opening. Checkboxes, stars and modifier-key selection retain their native behavior.
- A selection toolbar for archive, spam, delete, read/unread, move and more. Archive and junk plugins are used when installed; configured destinations provide native move fallbacks. Missing destinations stay hidden.
- Clear read and unread states, including a distinct surface, sender underline and side indicator in dark mode.
- Quick settings for default, comfortable or compact density, light/dark appearance, and access to Roundcube settings.
- Inbox as the first top shortcut, in the position of Gmail's Primary tab, followed by existing Drafts, Sent, Spam and Trash mailboxes. Shortcuts show the active mailbox and native unread count. Missing mailboxes are hidden; the theme never creates folders or classifies your mail.
- An Android-style mobile search bar, folder drawer, floating Compose button and touch-sized reading and send controls.
- Attachment cards below the message, with the original Roundcube open/download actions.
- Reply, Reply all and Forward buttons below the message.
- English and Portuguese text for custom controls. Roundcube translates its own controls using the account's selected language.
- Local assets and icons. No external avatar, analytics or AI service is required by the theme.

## Requirements

- An installed, configured and maintained **Roundcube 1.7.x** instance. Component validation uses **Elastic 1.7.7**.
- The bundled **Elastic** skin must remain installed.
- Roundcube's `widescreen` layout. The theme handles the single-panel mobile presentation.
- PHP, IMAP, SMTP and database requirements are those of your Roundcube installation. Node.js is not required to serve the theme.

Roundcube 1.6.x is not a supported target. Plugin compatibility depends on the plugin and version. See the [review of reference issues](docs/REFERENCE-ISSUES.md) and [validation scope](docs/VALIDATION.md).

## Installation

Download `smilemail-roundcube-1.7.zip` and `SHA256SUMS.txt` from [Releases](https://github.com/phsl-ofc/Smile-Mail/releases). Verify the checksum before installing:

```bash
sha256sum --check SHA256SUMS.txt
```

Back up an existing `skins/smilemail` directory, then copy the archive's `skins/smilemail` into the application root that contains `config`, `plugins` and `skins`:

```text
roundcube/
  skins/
    elastic/
    smilemail/
      meta.json
      smilemail.js
      smilemail-mobile.js
      smilemail-compose.js
      styles/
      templates/
```

Sign in to Roundcube, open **Settings → Preferences → User Interface**, choose **Smile Mail**, and save. To make it the installation default, update the existing assignment in `config/config.inc.php`:

```php
$config['skin'] = 'smilemail';
```

If `skins_allowed` is restricted, add `smilemail` to the existing list. Existing users' saved skin preferences take precedence over the installation default. Sign out and back in after changes to templates or `meta.json`.

For DirectAdmin, see the [Ubuntu/DirectAdmin installation guide](docs/DIRECTADMIN.md). Do not replace your full Roundcube configuration with an example file.

An existing DirectAdmin installation can use the [updater with theme backups](tools/update-directadmin.py), which pins the 2.2.0 release checksum and preserves existing configuration. See the installation guide for the SSH command.

## Security and privacy

The skin preserves native Roundcube login forms, security tokens, sanitized message rendering, suspicious-sender warnings, editor controls and plugin containers. Added message/account/attachment text is inserted through text properties, not interpreted as HTML. The only additional preference stored by the production skin is list density; appearance uses Elastic's native preference.

Keep Roundcube and its plugins updated. A skin does not patch the PHP application, IMAP/SMTP server or an undisclosed vulnerability in another project. Report vulnerabilities through [GitHub private reporting](https://github.com/phsl-ofc/Smile-Mail/security/advisories/new); see [SECURITY.md](SECURITY.md).

## Checks

```bash
python3 tools/check.py
python3 tools/package.py
```

The first command validates source syntax, skin metadata, local assets, native integration contracts and the source manifest. The second creates the installation ZIP and its SHA-256 checksum. The [validation report](docs/VALIDATION.md) describes the browser checks and their limits.

## Credits and license

Smile Mail design and adaptations © 2026 SmileHost, **CC BY-SA 3.0**. Elastic templates and base skin © Aleksander Machniak and The Roundcube Dev Team, **CC BY-SA 3.0**. Open Sans is distributed under its included SIL Open Font License.

The [Ultimate Gmail Theme](https://github.com/anefzaoui/roundcube-ultimate-gmail-theme) and [HelloMail](https://github.com/dcwq/hellomail) were used as visual and issue-review references. See [NOTICE.md](NOTICE.md) and the full [license](LICENSE).

Gmail is a Google product and trademark. Smile Mail is an independent Roundcube theme and is not affiliated with or endorsed by Google.
