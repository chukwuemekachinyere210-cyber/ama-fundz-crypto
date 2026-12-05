# AMA FUNDZ

A server-rendered, nine-page company information site built with Node.js 24, HTML, CSS and a small mobile navigation script. It has no application dependencies or build step.

## Run locally

Install Node.js 24. Open a terminal in this directory and run:

```sh
node --env-file-if-exists=.env server.mjs
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Run the automated HTTP and contact tests with `node --test`. Stop the local server with Ctrl+C.

## Configure contact delivery

Copy `.env.example` to `.env`, then set the following values. Restart after changing configuration.

| Setting | Value |
| --- | --- |
| `PUBLIC_ORIGIN` | Exact browser-facing origin. Keep `http://127.0.0.1:3000` for default local use. Use the official HTTPS origin in production. |
| `RESEND_API_KEY` | Server-side sending key for the verified sender. Keep it in local or hosting secrets. |
| `CONTACT_FROM` | Plain email address on your verified Resend sending domain. |
| `CONTACT_TO` | Business inbox that should receive inquiries. |
| `HOST` / `PORT` | Defaults are loopback and port 3000 locally. The host supplies the production port. |
| `TRUST_PROXY` | Optional. Set to 1 only when an ingress proxy appends an authoritative rightmost client IP to X-Forwarded-For and blocks direct external access to the app. Otherwise leave unset. |

See [Resend domain setup](https://resend.com/docs/dashboard/domains/introduction) and [the send endpoint](https://resend.com/docs/api-reference/emails/send-email). The form is disabled until valid sender and recipient addresses and a key are configured. Send a harmless test inquiry after setting up the domain and confirm arrival and Reply-To in the recipient inbox. Automated tests use an injected fake provider.

The route uses same-origin checks, request and field limits, a honeypot, per-address throttling, and duplicate-submission protection. Rate limits are in memory and reset on restart. For multiple replicas, enforce a shared rate limit at the hosting edge. Responses do not echo submitted values. The application sends plain-text inquiries over HTTPS and does not log or store message bodies. Manage retention in the receiving mailbox and provider accounts.

## Publish online

1. Fill in verified company details in `content.mjs` and finalize the Privacy Policy and Terms and Conditions. Use one public origin and redirect any secondary domain to it.
2. Commit the project files to your own Git repository. Keep `.env` out of Git.
3. Create a [Render Node web service](https://render.com/docs/web-services) from the repository. Set the build command to `node --test`, the start command to `node server.mjs`, and the health check path to `/healthz`.
4. Set `NODE_ENV=production`, `HOST=0.0.0.0`, `PUBLIC_ORIGIN` to the exact hosted HTTPS origin, and the three contact delivery settings in the service environment. Let the host supply `PORT`. Use the managed TLS certificate and HTTP-to-HTTPS redirect at the edge. If you attach a custom domain, update `PUBLIC_ORIGIN` to match it.
5. Check the nine routes and the form over the public HTTPS URL, confirm actual inbox delivery, and check `/sitemap.xml` for the official origin.

## Information to provide before launch

- Legal entity name, place of registration, registration number and a public registry URL or other verification reference.
- Regulatory applicability and approved wording. If applicable, provide the regulator, licence or reference number, scope and official lookup URL.
- Official domain and business email. Supply a public business phone, business or mailing address and other official channel URLs where applicable.
- Contact inbox, verified sending address and a Resend sending key configured privately through the hosting service.
- Privacy contact, approved privacy text, applicable hosting and email processing disclosures, retention period and process for privacy requests.
- Approved terms, governing jurisdiction and effective dates for both policy pages.

## Project layout

- `content.mjs` has page content and company details.
- `render.mjs` contains shared navigation, page layout and the contact form.
- `app.mjs` handles routing, headers, form validation and delivery.
- `server.mjs` starts the application.
- `public/` contains self-hosted assets, including the logo and market illustration.
- `app.test.mjs` covers all nine pages, internal links and the contact backend.
