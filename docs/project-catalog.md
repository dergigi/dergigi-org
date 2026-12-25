# Public project directory

The directory is maintained in `data/projects.json`. Its primary source is the public `projects.md` catalog in `dergigi/dergigi.github.io`, reviewed on 2026-12-25. That repository is read-only for this work; builds use the curated local JSON and do not depend on a sibling checkout.

## Coverage

40 entries in eight categories: 10 apps, 3 games, 3 books, 4 education projects, 3 podcasts, 6 sites, 4 code projects, and 7 contributions.

All established entries in the catalog are represented except OpenSats and Sovereign Engineering, which are excluded by request. No private/internal repositories or unlisted prototypes are included. Established public projects remain included even when their original descriptions call them experiments (for example Secret Satsa and Bitcoin Quotes). No Solutions is retained as a podcast, not as an organization entry.

Explicit additions: Pegasus and dergigi.com. Code Contributions is expanded into Sentinel for iOS, Bitcoin Improvement Proposals, and extended public key tools. Both the Nostr and historical Twitter versions of Quotable Satoshi are represented.

## Link verification

Checked HTTP responses, redirect destinations, and page titles on 2026-12-25. All selected destinations return HTTP 200 after redirects. A successful response alone does not establish that an old domain still belongs to the project; unrelated destinations are excluded.

- Bitcoin Quotes: original site returned 503; link to its public `dergigi/btc-quotes` repository.
- Quotable Satoshi: original repository returned 404; use `dergigi/quotable-satoshi-nostr-bot` for the Nostr version and `dergigi/QuotableSatoshi` for the historical Twitter bot.
- Value4Value: original domain serves unrelated betting content and the catalog's repository returns 404; link to the project's section in Gigi's original catalog.
- The Bitcoin Times: original domain has a certificate mismatch and another former domain redirects to unrelated content; link to Gigi's contribution, “Bitcoin's Eternal Struggle.”
- Reckless VR: original site redirects to an unrelated business; link to its historical section in Gigi's original catalog.
- Human B: the original portfolio URL now redirects to an image; use the film's official `humanb-film.com` website, also referenced in Gigi's public media catalog.
- Lightning Login: the original site is already marked offline in the catalog; the source repository redirects to `lightning-login/lnurl-auth-demo`.
- No Solutions redirects to the current podcast page at `soveng.com/podcast/`; njump.to intentionally selects among Nostr mirrors.

Recheck destinations when updating the catalog; external sites can change independently of this repository.
