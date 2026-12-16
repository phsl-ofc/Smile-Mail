# Security policy

Security fixes apply to the current Smile Mail release on maintained Roundcube 1.7.x installations with the bundled Elastic skin.

## Report a vulnerability privately

Use [Report a vulnerability](https://github.com/phsl-ofc/Smile-Mail/security/advisories/new) in this repository's Security tab. Include the Smile Mail, Roundcube and plugin versions, reproduction steps, affected views, and a minimal example with fictional data.

Do not include passwords, tokens, private mailbox contents or real attachments. Public issues are appropriate for ordinary layout bugs; security reports should use the private channel.

## Scope

Smile Mail supplies frontend styles, template adaptations and interface controls. Authentication, authorization, CSRF validation, HTML sanitization, uploads and mail transport belong to Roundcube and its enabled plugins. Report vulnerabilities in those components to their maintainers as well.

The skin does not introduce backend endpoints, fetch message bodies, send telemetry or store account credentials. Its additional local preference is list density. Theme scripts never parse sender, recipient, account or attachment names as HTML. Native suspicious-sender warnings remain visible and keyboard accessible.

The static demo used for the README images contains fictional data and is not included in the installable skin. Component/browser checks are not a penetration test or an assurance about an arbitrary server configuration.
