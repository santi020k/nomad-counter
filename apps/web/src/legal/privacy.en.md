## What applies today

- Trips, thresholds and notes are saved only in your browser's storage. The site has no server that receives them.
- Your language and theme are saved the same way.
- There are no accounts, no sign-in, no email and no advertising. The pages load no third-party scripts and set no cookies.
- Cloudflare hosts the site. Like any host, it may process short-lived technical data, such as your IP address, browser and the page you asked for, to deliver the page and protect the service.
- When the project retired, the API was turned off and the account database was deleted, with the email addresses and synced trips in it.

## Your choices

- To delete everything, clear this site's data in your browser. You can also remove trips one by one in the travel log.
- To keep a copy, export a CSV first. The file is created in your browser.
- Leave sensitive tax, immigration or identity details out of trip notes.

## Contact

Ask privacy questions through [santi020k.com](https://santi020k.com/). The code is on [GitHub](https://github.com/santi020k/nomad-counter).

## Original policy

This is the policy of the app before it retired. It is kept for reference. Account sync, sign-in codes and email delivery no longer exist.

### Summary

Nomad Counter is guest-first. You can add trips, tracked countries, thresholds, and notes without signing in. In guest mode, that data stays in your browser storage unless you choose to save it to an account.

### Data you enter

The app may store country names, country codes, entry dates, exit dates, thresholds, warning ranges, and optional notes. These records are used to calculate calendar-day counts and residency-exposure summaries.

### Guest mode and local storage

Guest-mode trips and country settings are saved locally in your browser. Clearing browser storage, using another device, or switching browsers may remove or hide that local copy from you.

### Account sync

If you enter your email to sync data, Nomad Counter creates a short-lived one-time login code. Successful verification creates a session cookie and stores your travel records in the app database so they can sync across devices. Email is used for sign-in and account continuity, not advertising.

### Email delivery and local development

Production email-code delivery may use Resend when configured. Local development can expose a temporary dev code for testing, but that behavior is not intended for production auth. Resend receives the email address and sign-in code only to deliver the requested login message.

### No third-party sale or analysis

User travel records are not sold, shared for advertising, or used for commercial analysis. Third-party providers are limited to infrastructure and requested email delivery needed to operate the service.

### Infrastructure

Nomad Counter is designed for Cloudflare-native hosting and storage. Like most web services, hosting providers may process short-lived technical data such as IP address, user agent, request path, and error details to deliver the site, protect the service, and troubleshoot issues.
