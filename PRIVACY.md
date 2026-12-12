# Privacy — SeedCheck

SeedCheck is a static site. It has no backend of its own and no third-party analytics.

## What leaves your browser

Only when **you** run a search or diagnostics probe:

| Destination | Data sent | Why |
|---|---|---|
| `api.elsevier.com` | Your Scopus API key (and optional institutional token), search query | Scopus API |
| `api.clarivate.com` | Your Web of Science API key, search query | WoS Starter API |
| Your optional proxy URL | Same headers/query as above, forwarded to Elsevier/Clarivate only | Bypass CORS |
| `api.crossref.org`, NCBI, OpenAlex | DOIs / PMIDs (later milestones) | Seed metadata |

API keys are **never** written to the URL, exported reports, or this repository.

## Local storage

- By default, keys stay in **memory** and disappear when you close the tab.
- If you opt in, keys may be stored in **`localStorage`** on this device. Use **Clear keys** to remove them.
- A local IndexedDB cache of counts/queries may be added later; it will never store API keys.

## What we do not do

- No advertising, no third-party trackers.
- No shared public proxy (each user deploys their own if needed).
- No scraping of publisher websites.
