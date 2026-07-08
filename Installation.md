# k6 Local Setup Guide

This guide gets k6 installed and running locally with a live dashboard, so you
can watch test results visually instead of just reading terminal text.

---

## Step 1: Install Homebrew (skip if already installed)

Check first:

```bash
brew --version
```

If not installed:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

On Intel Macs, Homebrew installs to `/usr/local` (no extra PATH setup needed,
unlike M1/M2 Macs).

---

## Step 2: Install k6

```bash
brew install k6
```

Verify:

```bash
k6 version
```

You should see something like `k6 v0.5x.x`.

---

## Step 3: Create your project folder

```bash
mkdir ~/k6-learning
cd ~/k6-learning
```

This is where all your test scripts will live. Keep this separate from your
TAPPN repo for now — it's your practice space.

---

## Step 4: Write your first test script

Create a file called `practice-test.js` in this folder (Claude Code will
generate the actual content — see the prompt in the next section). This will hit
a free public test API (`https://reqres.in`) so you're not touching TAPPN yet.

---

## Step 5: Run it with the live dashboard (no Docker needed)

Modern k6 (which Homebrew installs) has a **built-in web dashboard** — no need
for the Docker/xk6-dashboard setup from the article, that was the older way of
doing it. Just run:

```bash
K6_WEB_DASHBOARD=true k6 run practice-test.js
```

This will print something like:

```
web dashboard: http://127.0.0.1:5665
```

Open that URL in your browser **while the test is running** — you'll see live
graphs: virtual users over time, requests/sec, response time percentiles, error
rate.

---

## Step 6: Export a shareable HTML report

To save the dashboard as a static HTML file you can open later or share with
your team:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report.html k6 run practice-test.js
```

After the run finishes, `report.html` will be in your folder — open it directly
in a browser. This is your "test report" deliverable.

---

## (Optional) Step 7: Docker + xk6-dashboard (the method from the article)

Only do this if you specifically want the exact setup from the Medium article
(more configurable, more setup). You'll need Docker Desktop for Mac installed
first.

```bash
docker pull ghcr.io/grafana/xk6-dashboard:0.6.1

docker run --platform linux/amd64 -it -p 5665:5665 \
  -v $(pwd)/:/src ghcr.io/grafana/xk6-dashboard:0.6.1 \
  run --out 'dashboard=period=2s' /src/practice-test.js
```

**For learning, skip this — Step 5/6 (built-in dashboard) gives you the same
core experience with far less setup.** Come back to this later if you want more
advanced Grafana-style customization.

---

## What to do next

1. Run through Steps 1–6 with a practice script (Claude Code prompt below).
2. Once comfortable reading the dashboard/report, repeat the same process
   pointing at your actual TAPPN dev/throwaway Supabase project instead of the
   public test API.
