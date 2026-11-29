# Turning the forms on

The enquiry form and the newsletter signup are built and tested. They will
not send anything until an API key exists on Vercel. Until then both say so
and point people at `info@getclickworks.com` — neither ever pretends a
submission went through.

**This cannot be done from a Claude session.** The key has to be typed into
Vercel by someone signed in to the account, and it should never be pasted
into a chat window.

---

## The short way — about five minutes, no DNS

Resend lets its built-in sender, `onboarding@resend.dev`, deliver to **the
email address that owns the Resend account**. So if the account is created
with `info@getclickworks.com`, mail reaches that inbox with no domain
verification and no DNS records at all.

1. **Sign up at resend.com using `info@getclickworks.com`.**
   It has to be that address. The whole shortcut rests on it.
2. **API Keys → Create API Key.** Name it `clickworks-website` and set the
   permission to **Sending access**, not full access. Copy the key — it is
   shown once.
3. **Vercel → the `clickworks-website` project → Settings → Environment
   Variables.** Add:

   | Name | Value | Environments |
   |---|---|---|
   | `RESEND_API_KEY` | the key you copied | Production, Preview, Development |

   Do **not** add `ENQUIRY_FROM` yet. Leaving it unset is what makes the
   site use `onboarding@resend.dev`, which is the sender this shortcut needs.
4. **Deployments → redeploy the latest one**, so the running deployment
   picks the variable up.

Then test: send yourself an enquiry from `/enquiry` and sign up in the
footer. Both should land in `info@getclickworks.com` within a minute.

### What you give up

Mail arrives **from `onboarding@resend.dev`**, not from your own domain. It
works, and it is fine for a few weeks, but it looks like what it is. It also
breaks if `contactEmail` in `lib/company.ts` is ever changed to an address
that does not own the Resend account.

---

## The proper way — add your domain when you have ten minutes

Do this when you want mail to come from `getclickworks.com`. Nothing above
is wasted; this replaces step 3's table with one extra row.

1. In Resend, **Domains → Add Domain → `getclickworks.com`**. Pick the EU
   region if offered.
2. Resend shows a set of DNS records — normally a DKIM `TXT`, and an `MX`
   and `TXT` for the return path. Add them at
   **IONOS → Domains & SSL → getclickworks.com → DNS**, exactly as given.

   **Do not touch the existing records.** Specifically:
   - Leave the apex `A` record alone — it points the site at Vercel.
   - Leave the `www` CNAME alone, for the same reason.
   - Leave the existing apex `MX` records alone. Deleting those stops mail
     arriving at `info@getclickworks.com`. If Resend asks for an `MX` on a
     subdomain such as `send.getclickworks.com`, that is a different host
     and does not affect the mailbox — add it.
3. Press **Verify** in Resend. DNS at IONOS can take up to a couple of
   hours; do not keep re-editing the records while waiting, as that makes
   any problem much harder to diagnose.
4. Once it shows **Verified**, add the second variable in Vercel and
   redeploy:

   | Name | Value | Environments |
   |---|---|---|
   | `ENQUIRY_FROM` | `Clickworks <enquiries@getclickworks.com>` | Production, Preview, Development |

`enquiries@getclickworks.com` does **not** need to be a real mailbox. It is
only the From address; replies go to whoever sent the form, because both
routes set `Reply-To` to their address.

---

## What you should receive

**Enquiry form**
- Subject: `Clickworks enquiry — <the service picked>`
- Reply-To: the enquirer, so hitting Reply answers them directly

**Newsletter signup**
- Subject: `Clickworks newsletter signup`
- Body states the address consented and how — keep these as the record of
  consent until there is a mailing list proper

---

## If it does not work

| What the form says | What it means |
|---|---|
| "not connected yet" | `RESEND_API_KEY` is not reaching the deployment. Recheck the variable and redeploy. |
| "We could not send that" | The key is there but Resend refused. Usually `ENQUIRY_FROM` was set to a domain that is not verified — remove it and redeploy, or finish verification. |

The real reason is always in the Vercel function logs: **Deployments → the
deployment → Logs**, filtered to `/api/enquiry` or `/api/newsletter`. The
routes deliberately keep the provider's message out of the page, because it
can name the sending domain and the state of the key.

---

## Notes

- **Free tier**: 3,000 emails a month, 100 a day. Far more than these forms
  will use.
- **Spam**: both forms carry a hidden honeypot that silently drops bots. If
  real spam starts getting through, the next step is a rate limit or a
  captcha.
- **Nothing is stored.** Both routes email the submission and keep no copy.
  The privacy policy says so. Putting enquiries or signups into a
  spreadsheet or a CRM is a change to that policy as well as to the code.
