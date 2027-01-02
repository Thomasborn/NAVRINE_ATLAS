'use client';
import { useEffect, useState, type FormEvent } from 'react';
import {
  axes,
  engines,
  imageEngines,
  settingsSchema,
  type Job,
  type Report,
  type Settings,
  type Reference,
} from '@/intelligence/model';
import css from './desk.module.css';

const api = '/api/intelligence';
async function request(key: string, params = '', body?: FormData) {
  const res = await fetch(api + params, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + key },
    body,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
function Frame({ token, id, alt }: { token: string; id: string; alt: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let live = true,
      src = '';
    fetch(api + '?media=' + id, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((blob) => {
        if (live) {
          src = URL.createObjectURL(blob);
          setUrl(src);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [token, id]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} /> : <span>Loading preview…</span>;
}
const label = (r: Reference) =>
  r.creator || r.caption.slice(0, 36) || r.url.split('/').at(-2) || r.id.slice(0, 8);
function Pairs({ values }: { values: object }) {
  return (
    <dl>
      {Object.entries(values).map(([k, v]) => (
        <div key={k}>
          <dt>{k.replace(/([A-Z])/g, ' $1')}</dt>
          <dd>{Array.isArray(v) ? v.join(' · ') : String(v)}</dd>
        </div>
      ))}
    </dl>
  );
}
const tabs = ['References', 'Import', 'Queue', 'Approved', 'Settings'] as const;
const editable = [
  'title',
  'description',
  'analysis',
  'technique',
  'materials',
  'culture',
  'motion',
  'aesthetic',
  'series',
  'alt',
  'seoTitle',
  'seoDescription',
  'instagram',
  'pinterest',
  'threads',
] as const;
export default function Desk() {
  const [token, setToken] = useState('');
  const [tab, setTab] = useState<(typeof tabs)[number]>('References');
  const [data, set] = useState<Report>();
  const [selected, select] = useState<Reference>();
  const [jobId, choose] = useState('');
  const [offset, page] = useState(0);
  const [q, query] = useState('');
  const [state, filter] = useState('');
  const [settings, configure] = useState<Settings>(() => settingsSchema.parse({}));
  const [busy, lock] = useState(false);
  const [message, status] = useState('');
  const [prompt, setPrompt] = useState('');
  const job = data?.jobs.find((j) => j.id === jobId);
  async function load(key = token, search = q, start = offset, ref = selected?.id, only = state) {
    const next: Report = await request(
      key,
      '?q=' +
        encodeURIComponent(search) +
        '&offset=' +
        start +
        (ref ? '&ref=' + ref : only ? '&state=' + only : ''),
    );
    set(next);
    page(start);
    query(search);
    filter(only);
    select(next.refs.find((r) => r.id === ref));
  }
  async function run(fn: () => Promise<void>) {
    lock(true);
    status('');
    try {
      await fn();
    } catch (e) {
      status(e instanceof Error ? e.message : 'Connection failed');
    } finally {
      lock(false);
    }
  }
  function submit(action: string, form?: FormData, j?: Job) {
    const body = form || new FormData();
    body.set('action', action);
    if (['import', 'plan', 'assign', 'assign-all'].includes(action))
      body.set('settings', JSON.stringify(settings));
    body.set('id', j?.id || selected?.id || '');
    body.set('version', String(j?.updated));
    if (j) body.set('stage', j.stage);
    void run(async () => {
      const reply = await request(token, '', body);
      status(reply.message);
      setPrompt('');
      if (action === 'import') {
        setTab('References');
        await load(token, '', 0, reply.id || '');
      } else await load();
    });
  }
  function open(j: Job) {
    choose(j.id);
    setPrompt('');
    setTab('Queue');
  }
  function change(t: (typeof tabs)[number]) {
    if (t === 'Import') select(undefined);
    setTab(t);
    choose('');
    setPrompt('');
    status('');
    if (t === 'Approved' || t === 'Queue' || (tab === 'Approved' && t === 'References'))
      void run(() => load(token, '', 0, '', t === 'Approved' ? 'approved' : ''));
  }
  function onForm(e: FormEvent<HTMLFormElement>, action: string, j?: Job) {
    e.preventDefault();
    submit(action, new FormData(e.currentTarget), j);
  }
  if (!data)
    return (
      <section className={'shell ' + css.desk}>
        <div className={css.login}>
          <small>Navrine Atlas / Private</small>
          <h1>Editorial desk</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const key = String(new FormData(e.currentTarget).get('key'));
              void run(async () => {
                await load(key);
                if (window.location.hash === '#approved') {
                  await load(key, '', 0, '', 'approved');
                  setTab('Approved');
                }
                setToken(key);
              });
            }}
          >
            <label>
              Editor access key
              <input type="password" name="key" required autoComplete="current-password" />
            </label>
            <button disabled={busy} className={css.primary}>
              Enter studio →
            </button>
          </form>
          <p role="status">{message}</p>
        </div>
      </section>
    );
  const ref = [...data.refs, ...data.comparisons].find((r) => r.id === job?.ref);
  const controls = (
    <details open={tab === 'Settings'}>
      <summary>
        Creative direction · {settings.count} concepts · {settings.vision} / {settings.image}
      </summary>
      <div className={css.line}>
        {(['vision', 'image'] as const).map((k) => (
          <label key={k}>
            {k === 'vision' ? 'Analysis, concepts & QA' : 'Image generation'}
            <select value={settings[k]} onChange={(e) => configure({ ...settings, [k]: e.target.value })}>
              {(k === 'image' ? imageEngines : engines).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Concepts
          <select
            value={settings.count}
            onChange={(e) => configure({ ...settings, count: Number(e.target.value) })}
          >
            {[3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Editorial direction
        <textarea
          placeholder="What should change in this edition?"
          value={settings.direction}
          onChange={(e) => configure({ ...settings, direction: e.target.value })}
        />
      </label>
      <p>Change at least three dimensions</p>
      <div className={css.axes}>
        {axes.map((a) => (
          <label key={a}>
            <input
              type="checkbox"
              checked={settings.axes.includes(a)}
              onChange={(e) =>
                configure({
                  ...settings,
                  axes: e.target.checked ? [...settings.axes, a] : settings.axes.filter((v) => v !== a),
                })
              }
            />
            {a}
          </label>
        ))}
      </div>
      <p>
        Applies to new imports and concept runs in this session. Remote vision sends private previews to the
        selected provider.
      </p>
    </details>
  );
  const queue = (
    <div>
      {data.jobs.map((j) => (
        <button className={css.row} key={j.id} aria-pressed={jobId === j.id} onClick={() => open(j)}>
          <span>
            {j.concept?.title || j.ref.slice(0, 10)}
            <small>
              {j.stage} · {j.attempt}/{data.attempts}
            </small>
          </span>
          <span>{j.state}</span>
        </button>
      ))}
      {!data.jobs.length && <p>No jobs in this view.</p>}
    </div>
  );
  return (
    <section className={'shell ' + css.desk}>
      <header>
        <div>
          <small>Navrine Atlas / Private</small>
          <h1>Editorial desk</h1>
        </div>
        <div>
          <small>
            {data.autoApprove ? 'Auto-approval on' : 'Editor approval'} · {data.threshold}/100
            {data.publishing ? '' : ' · Private only'}
          </small>
          <small>
            Reserved today · {data.costs} / {data.limit}¢
          </small>
          <button onClick={() => void run(() => load())}>Refresh</button>
          <button
            disabled={busy}
            onClick={() => {
              setToken('');
              set(undefined);
              select(undefined);
              choose('');
              status('');
              setTab('References');
              setPrompt('');
              query('');
              page(0);
              filter('');
              configure(settingsSchema.parse({}));
            }}
          >
            Lock
          </button>
        </div>
      </header>
      <nav>
        {tabs.map((t) => (
          <button aria-pressed={t === tab} key={t} disabled={busy} onClick={() => change(t)}>
            {t}
          </button>
        ))}
      </nav>
      <p role="status">{busy ? 'Working…' : message}</p>
      <fieldset disabled={busy}>
        {tab === 'Approved' && (
          <div className={css.proofs}>
            {data.jobs
              .filter((j) => j.state === 'approved' && j.frame)
              .map((j) => (
                <button key={j.id} onClick={() => open(j)}>
                  <Frame token={token} id={j.frame!.id} alt={j.concept!.alt} />
                  <small>
                    {j.approval?.by === 'automatic' ? 'Auto-approved' : 'Editor approved'} · {j.screen?.total}
                    /100
                  </small>
                  <h2>{j.concept?.title}</h2>
                  <p>{j.concept?.description}</p>
                </button>
              ))}
            {!busy && !data.jobs.some((j) => j.state === 'approved') && <p>No approved drafts yet.</p>}
          </div>
        )}
        {tab === 'Import' && (
          <div className={css.split}>
            <aside>
              <h2>Import a reference</h2>
              <p>
                Use one post per upload. Select carousel images in order, a reel, or a screen recording. A
                saved-post JSON export adds links only. Reimport the post URL with media to start analysis.
              </p>
              <p>64 MiB per request · 20 frames · 10 min per video</p>
            </aside>
            <form onSubmit={(e) => onForm(e, 'import')}>
              <label>
                Collection
                <input name="collection" defaultValue={selected?.collection || 'Navrine'} />
              </label>
              <label>
                Original post URL
                <input
                  type="url"
                  name="url"
                  defaultValue={selected?.url || ''}
                  placeholder="https://www.instagram.com/p/…"
                />
              </label>
              <div className={css.line}>
                <label>
                  Creator
                  <input name="creator" defaultValue={selected?.creator} />
                </label>
                <label>
                  Published
                  <input name="published" type="date" />
                </label>
              </div>
              <label>
                Caption and hashtags
                <textarea name="caption" defaultValue={selected?.caption} />
              </label>
              <label>
                Images or video
                <input
                  multiple
                  type="file"
                  name="media"
                  accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm"
                />
              </label>
              <label>
                Or saved posts
                <input type="file" name="export" accept=".json" />
              </label>
              {controls}
              <label>
                <input type="checkbox" required name="consent" value="yes" /> I have permission to process
                these references with the selected providers.
              </label>
              <button className={css.primary}>Import privately</button>
            </form>
          </div>
        )}
        {tab === 'References' && (
          <div className={css.split}>
            <aside>
              <form
                className={css.line}
                onSubmit={(e) => {
                  e.preventDefault();
                  const s = String(new FormData(e.currentTarget).get('q'));
                  void run(() => load(token, s, 0, ''));
                }}
              >
                <input
                  style={{ flex: 1 }}
                  name="q"
                  aria-label="Search references and DNA"
                  defaultValue={q}
                  placeholder="Search references and DNA"
                />
                <button>Find</button>
              </form>
              <small>{data.total} references</small>
              {data.collections.map((c) => (
                <p key={c.name}>
                  {c.name} · {c.total - c.media} links without media · {c.media - c.dna} awaiting DNA · synced{' '}
                  {new Date(c.synced).toLocaleString()}
                </p>
              ))}
              {data.refs.map((r) => (
                <button
                  key={r.id}
                  className={css.row}
                  aria-pressed={selected?.id === r.id}
                  onClick={() => void run(() => load(token, q, offset, r.id))}
                >
                  <span>
                    {label(r)}
                    <small>
                      {r.collection} · {new Date(r.synced).toLocaleDateString()}
                    </small>
                  </span>
                  {r.dna ? 'DNA' : r.frames.length ? r.frames.length + ' frames' : 'Link'}
                </button>
              ))}
              {offset > 0 && (
                <button onClick={() => void run(() => load(token, q, offset - 24, ''))}>Previous</button>
              )}
              {offset + 24 < data.total && (
                <button onClick={() => void run(() => load(token, q, offset + 24, ''))}>Next</button>
              )}
            </aside>
            <div>
              {selected ? (
                <>
                  <small>Synced {new Date(selected.synced).toLocaleString()}</small>
                  <h2>{label(selected)}</h2>
                  <p>
                    {selected.url} {selected.published}
                  </p>
                  <p>{selected.caption}</p>
                  <div className={css.frames}>
                    {selected.frames.map((f, i) => (
                      <figure key={i}>
                        <Frame token={token} id={f.id} alt={'Frame ' + (i + 1)} />
                        <figcaption>
                          {f.second !== undefined ? f.second.toFixed(2) + 's' : f.width + ' × ' + f.height}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  {!selected.frames.length && (
                    <button onClick={() => setTab('Import')}>Attach authorized media</button>
                  )}
                  {selected.dna && (
                    <details open>
                      <summary>Visual DNA</summary>
                      <Pairs values={selected.dna} />
                    </details>
                  )}
                  {selected.dna?.qualified && (
                    <>
                      {controls}
                      <button onClick={() => submit('plan')}>Start another concept run</button>
                    </>
                  )}
                  <h2>Production</h2>
                  {queue}
                </>
              ) : (
                <>
                  <h2>{data.total ? 'Select a reference' : 'Start a private collection'}</h2>
                  <p>Import authorized work, inspect its visual principles and develop new studies.</p>
                  <button className={css.primary} onClick={() => change('Import')}>
                    Import references →
                  </button>
                </>
              )}
            </div>
          </div>
        )}
        {tab === 'Queue' && (
          <div className={css.split}>
            <aside>
              <button onClick={() => submit('tick')} className={css.primary}>
                Process next step
              </button>
              <label>
                Show
                <select
                  value={state}
                  onChange={(e) => {
                    const only = e.target.value;
                    choose('');
                    void run(() => load(token, '', 0, '', only));
                  }}
                >
                  <option value="">All · {data.states.reduce((n, s) => n + s.n, 0)}</option>
                  {data.states.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state} · {s.n}
                    </option>
                  ))}
                  {state && !data.states.some((s) => s.state === state) && (
                    <option value={state}>{state} · 0</option>
                  )}
                </select>
              </label>
              {queue}
            </aside>
            <div>
              {job ? (
                <div key={job.id + job.updated}>
                  <small>
                    {job.stage} /{' '}
                    {job.approval?.by === 'automatic' && job.state === 'approved'
                      ? 'Auto-approved'
                      : job.state}
                  </small>
                  <h2>{job.concept?.title || 'Reference analysis'}</h2>
                  <p>{job.error || (job.state !== 'review' && job.reason)}</p>
                  <div className={css.frames}>
                    {ref?.frames.map((f, i) => (
                      <Frame token={token} key={i} id={f.id} alt="Source" />
                    ))}
                    {job.frame && <Frame token={token} id={job.frame.id} alt="Candidate" />}
                  </div>
                  {job.concept && (
                    <details>
                      <summary>Concept & distribution drafts</summary>
                      <Pairs values={job.concept} />
                    </details>
                  )}
                  <details>
                    <summary>Generation record</summary>
                    <Pairs
                      values={{
                        reference: job.ref,
                        providers: job.provenance,
                        prompts: job.renderPrompts?.map((p) => 'Attempt ' + p.attempt + ' · ' + p.text) || [],
                        attempt: job.attempt,
                        tries: job.tries,
                      }}
                    />
                    {job.history.map((h, i) => (
                      <details key={i}>
                        <summary>
                          Previous attempt {i + 1} · {h.screen.total}/100
                        </summary>
                        <div className={css.frames}>
                          <Frame token={token} id={h.asset} alt="Earlier candidate" />
                        </div>
                        <p>
                          {h.screen.critical.join(', ')} {h.screen.critique}
                        </p>
                      </details>
                    ))}
                  </details>
                  {job.screen && (
                    <>
                      <h2>
                        {job.screen.total} / 100 · needs {data.threshold}
                      </h2>
                      <Pairs
                        values={{
                          ...job.screen.scores,
                          critical: job.screen.critical,
                          critique: job.screen.critique,
                          similarity: job.screen.nearest.toFixed(3),
                          hashDistance: job.screen.distance,
                        }}
                      />
                    </>
                  )}
                  {(job.state === 'error' || (job.state === 'queued' && job.error)) && (
                    <button onClick={() => submit('retry', undefined, job)}>Retry step</button>
                  )}
                  {['error', 'manual', 'queued'].includes(job.state) &&
                    (job.settings.vision !== settings.vision || job.settings.image !== settings.image) && (
                      <button onClick={() => submit('assign', undefined, job)}>
                        Move to {settings.vision} / {settings.image}
                      </button>
                    )}
                  {['queued', 'manual'].includes(job.state) &&
                    job.settings[job.stage === 'render' ? 'image' : 'vision'] === 'manual' && (
                      <form onSubmit={(e) => onForm(e, 'manual', job)}>
                        <button
                          type="button"
                          onClick={() =>
                            void run(async () => setPrompt((await request(token, '?brief=' + job.id)).brief))
                          }
                        >
                          Show {job.stage} brief
                        </button>
                        {prompt && (
                          <textarea readOnly aria-label="Production brief" rows={8} value={prompt} />
                        )}
                        {job.stage === 'render' ? (
                          <label>
                            Original output
                            <input
                              required
                              type="file"
                              name="media"
                              accept="image/png,image/jpeg,image/webp"
                            />
                          </label>
                        ) : (
                          <label>
                            Structured response
                            <textarea required rows={7} name="content" />
                          </label>
                        )}
                        {job.stage === 'render' && (
                          <label>
                            Actual prompt used (private)
                            <textarea name="actualPrompt" rows={4} />
                          </label>
                        )}
                        <label>
                          Operator or model credit
                          <input required name="credit" />
                        </label>
                        <button className={css.primary}>Submit {job.stage} result</button>
                      </form>
                    )}
                  {job.concept && ['approved', 'review'].includes(job.state) && (
                    <details>
                      <summary>Edit article & social drafts</summary>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const body = new FormData(e.currentTarget);
                          body.set(
                            'content',
                            JSON.stringify({ ...job.concept, ...Object.fromEntries(body) }),
                          );
                          submit('edit', body, job);
                        }}
                      >
                        {editable.map((k) => (
                          <label key={k}>
                            {k}
                            <textarea name={k} defaultValue={job.concept![k]} />
                          </label>
                        ))}
                        <button>Save and return to review</button>
                      </form>
                    </details>
                  )}
                  {['review', 'approved', 'rejected', 'published'].includes(job.state) && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const action = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)
                          ?.value;
                        if (
                          action === 'publish' &&
                          !window.confirm('Publish this reviewed study and its image publicly on Atlas?')
                        )
                          return;
                        if (action) {
                          const payload = new FormData(e.currentTarget);
                          if (action === 'publish') payload.set('note', String(payload.get('credit') || ''));
                          submit(action, payload, job);
                        }
                      }}
                    >
                      {job.state !== 'published' && (
                        <label>
                          Private editorial note · required for rejection
                          <input name="note" />
                        </label>
                      )}
                      {job.state === 'review' && (
                        <button className={css.primary} value="approve">
                          Approve draft
                        </button>
                      )}
                      {job.state === 'approved' && data.publishing && (
                        <>
                          <label>
                            Public image credit · optional
                            <input name="credit" />
                          </label>
                          <button className={css.primary} value="publish">
                            Publish to Atlas
                          </button>
                        </>
                      )}
                      {['review', 'approved'].includes(job.state) && <button value="reject">Reject</button>}
                      {job.state !== 'published' && job.attempt < data.attempts && (
                        <button value="regenerate">Regenerate</button>
                      )}
                      {job.state === 'published' && (
                        <>
                          <a href={'/studies/' + job.id}>Open study →</a>{' '}
                          <button value="withdraw">Withdraw</button>
                        </>
                      )}
                    </form>
                  )}
                </div>
              ) : (
                <p>Select a job to compare assets and review production notes.</p>
              )}
            </div>
          </div>
        )}
        {tab === 'Settings' && (
          <div className={css.split}>
            <aside>
              <h2>Production</h2>
              <Pairs values={data.providers} />
              <p>
                Server limits · {data.attempts} attempts · {data.limit}¢ daily · score {data.threshold} to
                pass. API keys and ceilings are set on the server.
              </p>
            </aside>
            <div>
              {controls}
              {(settings.vision !== 'manual' || settings.image !== 'manual') && (
                <button
                  onClick={() => {
                    if (window.confirm('Send every job waiting for manual input to the selected providers?'))
                      submit('assign-all');
                  }}
                >
                  Move all manual jobs to {settings.vision} / {settings.image}
                </button>
              )}
              <h2>Reserved cost · 30 days</h2>
              {data.spend.length ? (
                data.spend.map((s) => (
                  <p key={s.stage}>
                    {s.stage} · {s.calls} calls · {s.cents}¢
                  </p>
                ))
              ) : (
                <p>No provider calls.</p>
              )}
              <h2>Discovery signals</h2>
              {data.events.map((e) => (
                <p key={e.id + e.kind}>
                  {e.id.slice(0, 8)} / {e.kind} · {e.n}
                </p>
              ))}
              <h2>Worker errors</h2>
              {data.errors.length ? (
                data.errors.map((e, i) => (
                  <p key={i}>
                    {new Date(e.at).toLocaleString()} · {e.message}
                  </p>
                ))
              ) : (
                <p>No errors recorded.</p>
              )}
            </div>
          </div>
        )}
      </fieldset>
    </section>
  );
}
