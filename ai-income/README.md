# Orphan AI Income Workbench

A Node/Express application providing 200 specialist AI-assisted work profiles, a human-reviewed deliverable generator, starter service catalogue, client pipeline, and local income records.

## AI activation
Set `GEMINI_API_KEY` as a secret environment variable in Render. Optional `GEMINI_MODEL` defaults to `gemini-2.5-flash`. Never commit API keys. AI generation returns drafts only; a human must review all outputs before client delivery.

## Limitations
- The 200 profiles are specialist configurations, not 200 independent autonomous workers.
- No guaranteed earnings, clients, or automatic payment collection.
- Client pipeline and ledger data are browser-local and not shared or cloud-backed.
- No payment credentials should be entered into the app.
- Free hosting may sleep when idle; provider API quotas and costs apply.

## Run
`npm install && npm start`
