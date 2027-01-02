# Atlas visual intelligence

The Next.js application serves the private editorial desk at `/studio/intelligence` and the public study index at `/studies`. Search and Visual Culture link to it. The existing public studio, catalog and homepage remain independent. No public route imports private fixture data. With no private directory the archive is empty and the editor API denies access.

## Local setup

Use Node 22.16 or a compatible later release with node:sqlite and FTS5. Node 22.16 emits an experimental SQLite warning. Install the repository dependencies with `npm ci`. Install current FFmpeg and ffprobe on PATH for video. Use one protected, persistent local disk shared by the web process and workers, outside the application and every static document root. Restrict access to the service account. Do not put the database on a network share.

PowerShell example for a new local session

```powershell
$env:ATLAS_PRIVATE_DIR = Join-Path $env:LOCALAPPDATA 'Navrine/Atlas'
$env:ATLAS_EDITOR_TOKEN = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
Set-Clipboard -Value $env:ATLAS_EDITOR_TOKEN
npm run dev -- --hostname 127.0.0.1
```

Paste the editor token into the desk. Keep this token private. Lock clears the in-memory editor session. Configure a persistent high-entropy key with a secret manager for actual use. There is one shared editor role. Require HTTPS, an identity-aware access proxy for the desk and API, request limits, redaction of Authorization headers and restricted network access in production. Rotate the key on personnel changes. Do not use NEXT_PUBLIC variables for credentials.

On first connection `src/intelligence/store.ts` applies an additive, idempotent SQLite v1 migration under a write lock. It creates private references, normalized media and thumbnails, workflow records, error logs, a reservation ledger, an explicit public study projection, the FTS5 index and aggregate counters. In WAL mode use a SQLite-aware backup, or stop all processes and copy the entire directory including sidecars. Rehearse restores. Keep local samples, access keys, prompts and database backups outside Git.

## Import and synchronize

1. Use a permissioned export of the intended collection, a post URL or your own media. The importer never fetches URLs or uses Instagram cookies. A full account export may contain unrelated saves. Select the intended collection before importing. Use the same collection name on later runs.
2. Upload a JSON file containing `saved_saved_media` records with `string_map_data["Saved on"].href` or `string_list_data[0].href`. An array of objects with `url`, `creator`, `caption` and `published` works too. Limits are 5 MB and 5,000 rows. The export is an additive sync. Missing rows are retained. A saved timestamp is never treated as a publication date.
3. Link-only entries wait for media. Select a reference and use **Attach authorized media** or reimport its URL with media. One post per upload, carousel slides in file order. Leave the URL empty for original work. The API requires a Content-Length and a request below 64 MiB. Keep the request under 20 normalized frames. Use JPEG, PNG, WebP, MP4, MOV or WebM. The video path samples six chronological frames per clip up to ten minutes and removes its temporary copy. Audio and original video are not archived. Very short cuts may be missed.
4. Verify permission before choosing a remote provider. Repeated post codes and identical normalized media reuse stored work. To avoid invalidating previous reviews, conflicting replacements for a post are refused. Import substantially changed work as a new study without the original URL. Search private metadata and DNA under References. The queue lists 80 jobs at a time. Filter it by state, for example review, to find work that needs a decision. Select an older reference to inspect its own jobs.

### Import a folder

`npm run import:folder -- <directory> --authorized --collection navrine` reads media already on disk. Use one folder per post, named with the post's shortcode. Files are read in numeric order. `cover.*` is ignored when other media exists and `*_thumb.*` is always ignored. An optional `post.json` supplies `creator`, `caption` and `published`. Videos share the frames left after stills, at most six each and 20 per post. Reruns skip posts that already have media and update their metadata. `--authorized` is your confirmation that you may process the files. Nothing leaves the machine and every new job waits at the manual provider.

## Run production

The default provider is **manual**. Open a job and use **Show brief** to inspect the schema or production prompt. Supply the structured JSON or the original image and the responsible operator or model. Keep source previews private. The manual path uses the same schema validation, similarity checks, review and approval gates. Set vision and image providers independently in Settings before import or a new concept run. A plan produces three to five directions with different subjects, compositions, narratives and requested changes.

The web process can process one eligible step at a time via **Process next step**. For continuous operation start `npm run worker` with the same server environment in a second process. Use `npm run worker -- --once` for a scheduled tick. The worker requires the source checkout and tsx from devDependencies. Use a process supervisor. The worker reads process environment directly, so export settings explicitly to both services. The manual provider waits for operator input. Refresh the desk to see worker updates.

| Server environment | Meaning |
| --- | --- |
| ATLAS_PRIVATE_DIR, ATLAS_EDITOR_TOKEN | Absolute private path and at least 32 characters of random secret |
| ATLAS_ALLOW_REMOTE | Only `yes` allows remote calls |
| ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY | Only set keys for authorized services |
| ATLAS_ANTHROPIC_VISION, ATLAS_ANTHROPIC_VISION_CENTS | Claude model for analysis, concepts and QA, and its reservation. Anthropic does not generate images |
| ATLAS_OPENAI_VISION, ATLAS_GEMINI_VISION | Account-enabled multimodal JSON models |
| ATLAS_OPENAI_IMAGE, ATLAS_GEMINI_IMAGE | Account-enabled image models |
| ATLAS_OPENAI_VISION_CENTS, ATLAS_OPENAI_IMAGE_CENTS | Positive integer reservation per request for each enabled OpenAI stage |
| ATLAS_GEMINI_VISION_CENTS, ATLAS_GEMINI_IMAGE_CENTS | Corresponding Gemini reservations |
| ATLAS_DAILY_CENTS | Positive daily reservation ceiling, zero by default |
| ATLAS_RPM | Shared rolling requests per minute, default 4 |
| ATLAS_ATTEMPTS | Attempts per image and maximum tries per provider stage, default 2, range 1–8 |
| ATLAS_THRESHOLD | Score needed to reach human review, default 90 |
| ATLAS_AUTO_APPROVE | Set to `yes` on the server and worker to approve passing drafts automatically. Defaults to editor review. |
| ATLAS_PUBLISH | Only `yes` permits the explicit publish action |

Adapters live in one table in `src/intelligence/providers.ts`. To add a service, add its name to `engines` in `model.ts` and an entry with a `vision` or `image` function. The Anthropic adapter uses the Messages API with a JSON schema and discards any response that did not end normally. The OpenAI adapter expects Chat Completions vision with JSON object output and [image generations](https://developers.openai.com/api/docs/guides/image-generation) returning base64. Gemini uses [generateContent](https://ai.google.dev/gemini-api/docs/image-generation) with inline WebP, JSON text and inline image output. Select models that support these formats. Analyze and evaluate transmit normalized previews. The planning model sees DNA, creative direction and recent feedback including notes. The image provider receives a text prompt. Keep personal data out of captions and feedback, and review data processing terms before enabling any remote provider.

Every remote attempt reserves its configured amount transactionally before dispatch. Failed calls count. Reservations reset at UTC midnight and are estimates, not measured charges. Set conservative worst-case reservations, independent provider limits and billing alerts. Manual tools have separate billing. The queue stores completed stages, enforces a three-minute claim lease and retries transient failures with exponential delay. When the daily limit is reached, jobs stay queued and resume after 00:00 UTC. An expired lease, missing configuration or exhausted tries need explicit Retry, which opens a new set of tries under the same daily limit. To move waiting work to another provider, choose providers in Settings, then use **Move to** on one job or **Move all manual jobs**. Verify provider-side results before retrying a timed-out call. No guarantee of exactly-once remote billing is possible. Disable remote access and stop workers to pause new spending.

## Editorial gates

A reference must qualify before planning. Each candidate is compared with stored reference and output frames using a 64-bit difference hash and a local spatial color and histogram embedding. Hamming distances at most 5 or cosine similarity at least 0.975 block publication. These engineered descriptors do not reliably catch transformed copies. Review composition and narrative independently. A corrected attempt is not compared with the attempts it replaces, except for exact repeats. The smallest dimension must be at least 1,024 pixels.

The seven scores have weights of 20% aesthetic quality, 15% realism, 20% originality, 15% alignment, 10% composition, 10% cultural accuracy and 10% editorial usefulness. Any critical defect or a total below the threshold (90 by default) causes regeneration within the attempt limit, then rejection. These numbers support editorial judgment. Inspect claims, attribution, cultural context, rights, typography, product geometry, visible text, and every public field including the prompt. A separate public credit is optional. Never put a private reference name or URL into public copy.

Automatic approval applies at evaluation and still requires a passing score with no critical defects, duplicate or size failures. Open the private Approved tab to inspect results. Each decision is recorded in the private generation record. Edits and withdrawals return to review. With automatic approval disabled, approve each passing draft in the desk. Publication always requires a separate explicit action when server publication is enabled. Withdraw removes the public row, events, search entry, sitemap listing and image access. Previously cached public images may remain for five minutes. Private material remains for review. Platform-specific drafts are prepared for editors. Nothing sends social posts.

## Discovery and operation

The archive combines weighted FTS5 with related concepts from each study and a small synonym vocabulary. This supports term expansion and related studies without a hosted vector database. It is not neural text retrieval. Per-study pages include canonical URLs, structured data and WebP sizes. Local saves, search referrals, page views and 20-second engagement counters inform subsequent briefs alongside recent decisions, notes, originality and reserved cost. No raw search logs, account identifiers or tracker cookies are needed. Events are approximate and can be manipulated. Do not use them for compensation.

The deployment target needs a persistent Node server and worker. Run `npm run build`. For standalone output copy public assets and static chunks into the generated standalone tree as described in the [Next.js output guide](https://nextjs.org/docs/app/api-reference/config/next-config-js/output). Inspect existing public assets before packaging. Never stage private files there. Check video support, runtime versions and backup policy on the actual host. Start with publishing disabled and an isolated directory. Roll back by stopping workers and restoring the previous build while retaining a database backup. No production environment is modified by setup or tests.

The single-host design uses indexed queue claims and content-addressed media. The originality pass scans descriptors linearly and private DNA search scans reference JSON. Monitor CPU, disk, queue wait, retries and ledger amounts before large imports. For higher volume partition workers and replace linear comparisons with an indexed retrieval service validated against the same rejection suite. Enforce a storage and deletion policy for private material and logs before team use.

## Verification

Run `npm run test:engine`. Set `TEST_VIDEO=1` to include FFmpeg sampling. Tests use temporary stores, generated fixtures and injected provider responses. No paid calls are required. Run `npm run build` and smoke-test the existing routes, the locked editor, then an authorized import. Confirm private media returns 401 without the key and a review candidate returns 404 on the public image route. Do not use production for a publishing test.

## Legacy media and proof history

The Next.js proxy blocks both legacy reference directories, `/images/instagram/` and `/images/signals/`. Exclude these directories from any static upload or CDN, purge previously cached copies, and keep imports outside the web root. A CDN serving files directly can bypass the application. New imports go only to the protected database.

During a manual render enter the actual prompt used for that attempt. The private generation record shows these prompts and previous rejected previews. Automated image jobs capture the compiled request prompt. Check any externally modified prompt against the plan before approval. The public study contains the reusable prompt from the approved concept. The private attempt log remains internal.
