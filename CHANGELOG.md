# Changelog

## 2.2.1 — 2026-12-16

- Fixed native compose header widths, recipient controls and editor sizing, including TinyMCE and plain text inside the desktop window.
- Kept the original Send control and removed duplicate draft actions created by Elastic's toolbar cloning.
- Restored the attachment picker by moving the native toolbar controls outside their popup wrapper; native upload and attachment serialization remain intact.
- Open messages and drafts with one click while preserving checkbox, modifier-key and star behavior. Reading view now follows the native frame location after navigation.
- Added selected-message actions for archive, spam, delete, read/unread, move and more. Installed archive and junk plugins take precedence; configured-folder fallbacks use native move commands. Unavailable destinations are hidden.
- Fixed star hit areas and filled/outline states for the native nested flag icon, with keyboard activation and accessible state in light and dark appearance.
- Added regressions using the complete Elastic compose template and native list widget, including simulated attachment uploads, native command requests, star persistence and responsive selection controls.

## 2.2.0 — 2026-12-16

- Added a desktop compose window inside the current page for new mail, replies, forwards and existing drafts, using the native Roundcube form and editor.
- Added minimize, expand, subject-aware window titles and appearance synchronization without reloading the editor.
- Kept native attachments, compose options and serialized MDN/DSN fields in the same document as the form.
- Save and close waits for a successful native draft acknowledgement. Save failures and newer edits keep the composer open; native sent-copy recovery remains available.
- Preserved full-page mobile compose and kept an already-open desktop draft usable when the viewport narrows.
- Added native editor and draft-lifecycle regression checks and updated the English compose example.
- The signature button now activates the native HTML editor when the selected identity has an image signature, preserving typed content and the existing signature container. Conversion failure restores the plain-text format flag and allows retry; text-only signatures retain their original format.

## 2.1.1 — 2026-12-16

- Added Inbox as the first mailbox tab, in the position of Gmail's Primary tab, with native INBOX navigation, active state and unread count.
- Kept the complete Inbox label readable alongside the other folder shortcuts.
- Added regressions for the first tab, unread count, active state and returning from another folder.

## 2.1.0 — 2026-12-16

- Added desktop quick settings for density, native light/dark appearance and full settings access.
- Added comfortable and compact message densities while preserving the default inbox layout.
- Improved unread-message contrast and visible status indicators in dark mode.
- Added native reply actions below messages and improved desktop typography.
- Added English text for custom controls and language-aware empty reading text.
- Preserved visible, keyboard-accessible native suspicious-sender warnings.
- Kept HTML mail on Elastic's readable light surface in dark mode, with matching text/link colors.
- Added regression checks for malicious-looking names, native warning markup, HTML formatting and plugin navigation entries.
- Prepared the first public Smile Mail repository, with English documentation and fictional example images.
