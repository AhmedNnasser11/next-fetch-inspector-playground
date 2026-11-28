# next-fetch-inspector playground: try server-side fetch debugging in Next.js

A ready-to-run **Next.js 16** app for trying [**next-fetch-inspector**](https://github.com/AhmedNnasser11/next-fetch-inspector), the Network tab for server-side `fetch()` in Next.js.

It comes with a mock REST API and **21 scenarios**: GET / POST / PUT / PATCH / DELETE, covering successes, errors, timeouts, redirects and common mistakes. Click a button, then watch the request, the response and a ready-to-run cURL appear in the terminal and the dashboard.

![Playground page with success and error scenarios](./playground.png)

## Run it

```bash
git clone https://github.com/AhmedNnasser11/next-fetch-inspector-playground.git
cd next-fetch-inspector-playground
npm install
npm run dev          # starts the mock API on :4000 and Next.js on :3000
```

1. Open **http://localhost:3000** and click any scenario, or **▶ Run all scenarios**.
2. Watch the **terminal**: every server-side request, with headers, bodies, hints and cURL.
3. Open the **dashboard** with the `?token=…` link printed in the terminal. After the first time, `http://localhost:3000/fetch-inspector` is enough.

To try webpack instead of Turbopack: `npm run dev:webpack`.

![Dashboard cURL tab](./dashboard.png)

## Scenarios

| ✅ Success | ❌ Errors |
| --- | --- |
| `GET` list / one todo | `GET` 404, todo not found |
| `POST` create (201) | `POST` 422, validation |
| `PUT` replace | `POST` 415, **forgot `Content-Type`** (the inspector warns) |
| `PATCH` partial update | `PUT` / `DELETE` 404 |
| `DELETE` (204) | `GET` 401 wrong token · 500 · 429 rate limit |
| `GET` with a Bearer token (shown in the dashboard, masked in the terminal) | HTML returned instead of JSON |
| `POST` FormData (cURL uses `-F`) | Relative URL on the server |
| 301 redirect | API down (ECONNREFUSED) · timeout |

Also try **reloading the page**: the todo list is cached for 30 s, so the inspector shows `⚡ served by the Next.js cache`.

### Route Handlers from your terminal

```bash
curl localhost:3000/api/todos
curl -X POST localhost:3000/api/todos -H 'content-type: application/json' -d '{"title":"from curl"}'
curl -X PUT localhost:3000/api/todos/1 -H 'content-type: application/json' -d '{"title":"x","done":true}'
curl -X DELETE localhost:3000/api/todos/2
```

## Files

| File | What |
| --- | --- |
| `instrumentation.ts` | Turns the inspector on (development only) |
| `app/fetch-inspector/route.ts` | The dashboard |
| `app/actions/scenarios.ts` | The `fetch()` code for each scenario (Server Actions) |
| `app/page.tsx` | Server Component with a cached `fetch` |
| `app/api/todos/…` | Route Handlers |
| `scripts/mock-api.mjs` | Dependency-free mock API |

`next-fetch-inspector` is installed from `vendor/next-fetch-inspector-0.3.1.tgz` until it's published on npm. After that: `npm i -D next-fetch-inspector`.

---

## بالعربي

مشروع Next.js 16 جاهز تجرب عليه [next-fetch-inspector](https://github.com/AhmedNnasser11/next-fetch-inspector).

شغّله بـ `npm install` وبعدين `npm run dev`، وافتح `localhost:3000` واضغط على أي زرار. كل request هيظهر في الترمينال، وفي الـ dashboard كمان لو فتحته باللينك اللي فيه `?token=` واللي بيتطبع في الترمينال.

Built by [Ahmed Nasser](https://github.com/AhmedNnasser11) with Claude Opus 5.5. MIT License.
