
# Email options

## Option 1: mailto (no backend)
- Already wired: the **Email** button on each ticket opens your Mail app with the body filled from the ticket.

## Option 2: Serverless (Netlify + SendGrid)
1) `npm init -y && npm i @sendgrid/mail`
2) On Netlify → Site settings → Environment variables: add `SENDGRID_API_KEY`
3) Deploy. Then replace the Email button handler to call `sendReceiptServerless(ticket)` instead of `emailReceipt(ticket)`.
