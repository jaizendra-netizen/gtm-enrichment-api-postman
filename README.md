# gtm-enrichment-api-postman

Ready-to-import **Postman, Bruno and Insomnia** collections for the free, key-less
[GTM Tool Finder API](https://gtm-tool-finder-api.jaizendra.workers.dev), set up for contact and company
**enrichment and email verification** research: list the enrichment and verification APIs reviewed in the OneGTMLab directory, look up one tool,
find the comparison pages that mention it, and pull the glossary entries for the terms. The tools are explained at
[onegtmlab.dev/tool-directory/enrichment](https://www.onegtmlab.dev/tool-directory/enrichment).

| Client | File |
|---|---|
| Postman (v2.1, with test scripts) | `postman/gtm-tool-finder-enrichment.postman_collection.json` |
| Bruno (open the `bruno/` folder as a collection) | `bruno/*.bru` |
| Insomnia (v4 export) | `insomnia/gtm-tool-finder-enrichment.insomnia.json` |

No API key, no sign-in: the API is read-only and CORS is open. The only variable is `baseUrl`.

## The 10 requests

| Request | Call |
|---|---|
| List enrichment APIs | `GET /tools?kind=tool&category=enrichment&limit=50` |
| List email verification APIs | `GET /tools?kind=tool&category=verification&limit=50` |
| Search "enrichment" | `GET /tools?q=enrichment&limit=20` |
| One tool: Hunter | `GET /tools/hunter` |
| One tool: People Data Labs | `GET /tools/people-data-labs` |
| Comparisons that mention Hunter | `GET /tools?kind=comparison&q=hunter&limit=20` |
| Glossary: data enrichment | `GET /tools/data-enrichment` |
| Glossary: email verification | `GET /tools/email-verification` |
| List categories | `GET /categories` |
| OpenAPI spec | `GET /openapi.json` |

## The 9 enrichment APIs in the directory

| Tool | Page |
|---|---|
| BetterContact | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/bettercontact) |
| BuiltWith | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/builtwith) |
| Clearbit | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/clearbit-hubspot) |
| Findymail | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/findymail) |
| Forager | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/forager) |
| FullEnrich | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/fullenrich) |
| Hunter | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/hunter) |
| LeadMagic | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/leadmagic) |
| People Data Labs | [API review](https://www.onegtmlab.dev/tool-directory/enrichment/people-data-labs) |

The same list is in `data/tools.csv` (snapshot of 27 Nov 2026). Read what enrichment means in the glossary:
[data enrichment](https://www.onegtmlab.dev/glossary/data-enrichment), [email verification](https://www.onegtmlab.dev/glossary/email-verification).

## Build and test

All three formats are generated from `scripts/requests.js`, so they never drift apart:

```bash
npm run build        # regenerate postman/, bruno/ and insomnia/
npm test             # structure checks, no network
npm run test:live    # also calls every request and checks the response
```

## Licence

MIT. Made by [OneGTMLab](https://www.onegtmlab.dev), GTM engineering for B2B teams.
