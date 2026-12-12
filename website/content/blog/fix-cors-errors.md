---
title: CORS errors explained, and how to fix them properly
description: What the browser actually blocks, how to read each CORS console message, and the correct server fix for Express, Next.js, Nginx, FastAPI and Flask.
date: 2026-12-12
category: Guides
readingTime: 10
keywords: cors error, no access-control-allow-origin header, cors preflight, fix cors express, cors next.js route handler, nginx cors, fastapi cors, flask cors, cors credentials wildcard, vite proxy cors, no-cors mode
---

Your frontend on `http://localhost:5173` calls your API on `http://localhost:8000`, and the browser console says:

```text
Access to fetch at 'http://localhost:8000/api/users' from origin 'http://localhost:5173'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on
the requested resource.
```

The same request works in `curl`, Postman and your server logs. That's the first clue: CORS isn't a bug in your request. It's the browser enforcing a rule, and the fix almost always belongs on the **server**.

## What the browser is actually doing

Browsers follow the **same-origin policy**: JavaScript on one origin can't read responses from another origin unless that other origin says it's allowed. An origin is the combination of scheme, host and port:

| Page | Request to | Same origin? |
| --- | --- | --- |
| `http://localhost:5173` | `http://localhost:8000` | No, different port |
| `https://example.com` | `http://example.com` | No, different scheme |
| `https://example.com` | `https://api.example.com` | No, different host |
| `https://example.com/app` | `https://example.com/api` | Yes, paths don't matter |

CORS (Cross-Origin Resource Sharing) is the way a server opts in. It does that with response headers, mainly `Access-Control-Allow-Origin`.

Two things follow from this, and they explain most of the confusion:

1. **The server usually did receive the request.** For simple requests (defined below), the browser sends it, gets the response, then refuses to hand it to your JavaScript. Your server logs show a `200`, and the browser still reports an error.
2. **Only browsers enforce CORS.** `curl`, Postman, mobile apps and server-to-server calls ignore it. "It works in Postman" doesn't tell you anything about CORS.

CORS protects users, not your server: it stops a random website from reading a visitor's data from your API with their cookies. That's why the page can't switch it off.

## Simple requests and preflight requests

The browser treats requests in two ways.

A **simple request** is sent straight away. It must be `GET`, `HEAD` or `POST`, with only basic headers, and a `Content-Type` (if any) of `text/plain`, `multipart/form-data` or `application/x-www-form-urlencoded`.

Anything else triggers a **preflight**: before the real request, the browser sends an `OPTIONS` request asking for permission:

```http
OPTIONS /api/users HTTP/1.1
Origin: http://localhost:5173
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type, authorization
```

The server must answer with a successful status (usually `204`) and headers that permit that origin, method and those headers. Only then is the real `POST` sent.

Common things that cause a preflight:

- `Content-Type: application/json` (so nearly every JSON `POST`, `PUT` and `PATCH`)
- An `Authorization` header, or any custom header like `X-Request-Id`
- Methods `PUT`, `PATCH` and `DELETE`

That's why a `GET` can work while a `POST` to the same API fails: only the `POST` is preflighted, and the server has no `OPTIONS` handler.

## The headers that matter

| Header | Sent on | Purpose |
| --- | --- | --- |
| `Access-Control-Allow-Origin` | Every response | The origin allowed to read it, or `*` |
| `Access-Control-Allow-Methods` | Preflight response | Methods allowed, e.g. `GET, POST, PUT, DELETE` |
| `Access-Control-Allow-Headers` | Preflight response | Request headers allowed, e.g. `Content-Type, Authorization` |
| `Access-Control-Allow-Credentials` | Both | `true` to allow cookies and HTTP auth |
| `Access-Control-Max-Age` | Preflight response | Seconds the browser may cache the preflight |
| `Access-Control-Expose-Headers` | Actual response | Response headers JavaScript may read beyond the basic ones |
| `Vary: Origin` | Both | Tells caches the response depends on the `Origin` header |

`Access-Control-Allow-Origin` takes **one** origin or `*`. It can't be a list. To allow several origins, the server checks the request's `Origin` header against an allowlist and echoes back the matching one. When you do that, add `Vary: Origin`, or a CDN may cache a response for one origin and serve it to another.

`Access-Control-Expose-Headers` is the fix for a quieter symptom: the request succeeds but `response.headers.get('X-Total-Count')` returns `null`. Without exposing it, JavaScript only sees a short list of safe headers such as `Content-Type`.

## Reading the exact console message

Chrome's messages are specific. Match yours to the cause:

| Message contains | Cause |
| --- | --- |
| `No 'Access-Control-Allow-Origin' header is present` | Server didn't send the header at all, or the request errored before it was added |
| `Response to preflight request doesn't pass access control check` | The `OPTIONS` response is missing headers |
| `It does not have HTTP ok status` | The `OPTIONS` request got a 401, 404 or 500, often from auth middleware |
| `Request header field authorization is not allowed by Access-Control-Allow-Headers` | Add that header to `Access-Control-Allow-Headers` |
| `Method PUT is not allowed by Access-Control-Allow-Methods` | Add the method |
| `must not be the wildcard '*' when the request's credentials mode is 'include'` | You send cookies; echo the exact origin instead of `*` |
| `contains multiple values ... but only one is allowed` | Both your app and your proxy add the header |
| `Redirect is not allowed for a preflight request` | The URL redirects (often `http` to `https`, or a missing trailing slash) |

Firefox says the same things differently, for example `Cross-Origin Request Blocked ... (Reason: CORS header 'Access-Control-Allow-Origin' missing). Status code: 500.` Note the status code. It often reveals the real problem.

Your JavaScript only gets `TypeError: Failed to fetch`; the details are hidden from the page on purpose.

### The error that isn't a CORS problem

A crash on the server returns a `500` page from your framework's default error handler, which often doesn't include CORS headers. The browser then reports a CORS error, and you spend an hour on headers when the real bug is a null pointer. Check the server log, or open the request in the Network tab and look at the status. Fix the crash first.

Likewise, if the API isn't running, the console shows `net::ERR_CONNECTION_REFUSED`, which has nothing to do with CORS. If something else holds the port, see [freeing a busy port](/blog/fix-port-already-in-use).

## Cookies and credentials

By default, cross-origin `fetch` doesn't send cookies. To send them:

```js
fetch('https://api.example.com/me', { credentials: 'include' });
```

With axios, the equivalent is `withCredentials: true`. Then the server must follow stricter rules:

- `Access-Control-Allow-Credentials: true` on both the preflight and the actual response.
- `Access-Control-Allow-Origin` must be the exact origin, like `https://app.example.com`. `*` is rejected.
- `Access-Control-Allow-Headers` and `Access-Control-Allow-Methods` can't use `*` either; with credentials, `*` is treated as a literal header name. List them.

The cookie has its own rules. If the frontend and API are on different sites (different registrable domains, like `myapp.com` and `myapi.net`), the cookie needs `SameSite=None; Secure`, which means HTTPS. Some browsers also block third-party cookies entirely, so the most reliable setup is to serve the API from the same site, such as `api.myapp.com` or `myapp.com/api`.

## Fix it in Express

Use the `cors` package (`npm install cors`) and register it **before** your routes:

```js
import express from 'express';
import cors from 'cors';

const app = express();

const allowed = ['http://localhost:5173', 'https://app.example.com'];

app.use(cors({
  origin: allowed,            // echoes the request origin if it's in the list
  credentials: true,          // only if you use cookies
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
}));

app.use(express.json());
app.get('/api/users', (req, res) => res.json([{ id: 1 }]));

app.listen(8000);
```

Used with `app.use`, the package also answers `OPTIONS` preflights for every route, and it adds `Vary: Origin` when the origin is dynamic. Registering it first matters: middleware that runs earlier, like an auth check that returns `401`, would answer the preflight without CORS headers.

## Fix it in Next.js route handlers

In the App Router, a route handler needs to answer `OPTIONS` itself and add headers to its other responses:

```ts
// app/api/users/route.ts
const ALLOWED = new Set(['http://localhost:5173', 'https://app.example.com']);

function corsHeaders(origin: string | null): HeadersInit {
  if (!origin || !ALLOWED.has(origin)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',
  };
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) });
}

export async function GET(request: Request) {
  return Response.json([{ id: 1 }], { headers: corsHeaders(request.headers.get('origin')) });
}
```

If many routes need this, move the same logic into middleware (renamed `proxy.ts` in Next.js 16) with a matcher for `/api/:path*`. And if the only caller is your own Next.js frontend on the same domain, you don't need CORS at all.

## Fix it in Nginx

When Nginx sits in front of your app, you can add the headers there instead. Do it in one place only, or you'll get the "multiple values" error.

```nginx
# in the http { } block
map $http_origin $cors_origin {
    default                     "";
    "https://app.example.com"   $http_origin;
    "http://localhost:5173"     $http_origin;
}

server {
    listen 80;
    server_name api.example.com;

    location /api/ {
        if ($request_method = OPTIONS) {
            add_header Access-Control-Allow-Origin  $cors_origin always;
            add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
            add_header Access-Control-Allow-Headers "Content-Type, Authorization" always;
            add_header Access-Control-Allow-Credentials "true" always;
            add_header Access-Control-Max-Age 600 always;
            add_header Vary Origin always;
            return 204;
        }

        add_header Access-Control-Allow-Origin  $cors_origin always;
        add_header Access-Control-Allow-Credentials "true" always;
        add_header Vary Origin always;

        proxy_pass http://127.0.0.1:8000;
    }
}
```

Why it looks repetitive: an `add_header` inside the `if` block replaces, rather than adds to, the ones outside it, so the preflight block needs its own full set. The `always` flag makes Nginx add headers to error responses (4xx and 5xx) too, which keeps error responses readable by your frontend. When the origin isn't in the map, `$cors_origin` is empty, and Nginx skips headers with empty values.

## Fix it in Python

### FastAPI

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://app.example.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)

@app.get("/api/users")
def users():
    return [{"id": 1}]
```

The middleware handles preflights. Origins must match exactly: `http://localhost:5173/` with a trailing slash won't match, because a browser's `Origin` header never has one.

### Flask

```python
from flask import Flask, jsonify
from flask_cors import CORS   # pip install flask-cors

app = Flask(__name__)
CORS(app,
     origins=["http://localhost:5173", "https://app.example.com"],
     supports_credentials=True)

@app.get("/api/users")
def users():
    return jsonify([{"id": 1}])
```

## The dev-only option: a proxy

In development, you can avoid CORS entirely by making the browser think the API is on the same origin. The dev server forwards `/api` requests to your backend.

Vite (`vite.config.js`):

```js
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
});
```

webpack-dev-server 5:

```js
module.exports = {
  devServer: {
    proxy: [{ context: ['/api'], target: 'http://localhost:8000', changeOrigin: true }],
  },
};
```

Then call `fetch('/api/users')` with a relative URL. This is a good setup, often closer to production than CORS headers, but it only exists while the dev server runs. Your production build needs either the same arrangement in your real server (Nginx proxying `/api`) or proper CORS headers.

## Wrong fixes and why they don't work

**`mode: 'no-cors'`.** The console even suggests it, which is unfortunate. It doesn't disable CORS; it tells the browser you accept an **opaque response**. The request is sent, but `response.status` is `0`, `response.ok` is `false`, and the body is empty. You also can't send `Content-Type: application/json` in this mode. It's only useful for fire-and-forget requests where you never read the result.

**Disabling browser security.** Launching Chrome with `--disable-web-security` or installing an "Allow CORS" extension makes the error disappear on your machine only. Your users still get it.

**Adding CORS headers to the request.** Putting `Access-Control-Allow-Origin` in your `fetch` headers does nothing useful. They're response headers. Sending one as a request header just adds a non-simple header, which triggers a preflight and can make things worse.

**`Access-Control-Allow-Origin: *` everywhere.** Fine for a truly public, read-only API without cookies. It fails with credentials, and reflecting *any* origin back with credentials enabled lets any website read your users' data. Use an allowlist.

## Verify the fix with curl

Simulate the browser's preflight from the terminal:

```bash
curl -i -X OPTIONS http://localhost:8000/api/users \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type, authorization"
```

You want a `204` or `200` with headers along these lines (the exact method list depends on your config):

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET,POST,PUT,DELETE
Access-Control-Allow-Headers: Content-Type,Authorization
Access-Control-Allow-Credentials: true
Vary: Origin
```

Then check the real request carries the header too:

```bash
curl -i http://localhost:8000/api/users -H "Origin: http://localhost:5173"
```

Finally, in the browser, open DevTools, go to the **Network** tab, and reload with the cache disabled. Chrome lists the preflight as its own row. Click it and the actual request, and read the response headers of each. If the browser cached an old preflight (because of `Access-Control-Max-Age`), a hard reload with "Disable cache" ticked clears it.

## Quick reference

- [ ] Read the full console message and the status code in the Network tab.
- [ ] Rule out a server crash, redirect or refused connection first.
- [ ] Fix it on the server, in one layer only (app *or* proxy).
- [ ] Answer `OPTIONS` with `204` before any auth middleware.
- [ ] Echo an allowlisted origin and add `Vary: Origin`.
- [ ] List the methods and headers you actually use.
- [ ] Cookies: `credentials: 'include'`, `Allow-Credentials: true`, no `*`, `SameSite=None; Secure` across sites.
- [ ] Need a response header in JS? Add it to `Access-Control-Expose-Headers`.
- [ ] Dev only: proxy `/api` through Vite or webpack.
- [ ] Never ship `no-cors`, disabled web security, or reflect-any-origin with credentials.
