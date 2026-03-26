#!/usr/bin/env python3
"""
DX-Chat Build Plan Hourly Updater
Updates dx-chat-plan.html with current task status from Paperclip.
Designed to run via cron: 0 * * * * /usr/bin/python3 /path/to/update-build-plan.py
"""
import json, re, urllib.request, urllib.error
from datetime import datetime, timezone
from pathlib import Path

API_BASE = "http://127.0.0.1:3100"
COMPANY_ID = "3b28e38d-dd9e-4a86-be22-da5c4345ad89"
BUILD_PLAN = Path(__file__).parent.parent / "dx-chat-plan.html"

def fetch(path):
    try:
        with urllib.request.urlopen(f"{API_BASE}{path}", timeout=10) as r:
            return json.loads(r.read())
    except Exception as e:
        print(f"[warn] API fetch failed: {e}")
        return None

def main():
    now = datetime.now(timezone.utc).strftime("%B %d, %Y %H:%M UTC")

    # Fetch all issues
    issues = fetch(f"/api/companies/{COMPANY_ID}/issues?limit=100") or []

    by_status = {}
    for i in issues:
        s = i.get("status", "")
        by_status.setdefault(s, []).append(i)

    done_count = len(by_status.get("done", []))
    in_progress = by_status.get("in_progress", [])
    in_review = by_status.get("in_review", [])
    blocked = by_status.get("blocked", [])
    todo = by_status.get("todo", [])
    backlog = by_status.get("backlog", [])

    # Phase 1: 17 core build tasks — permanently complete
    p1_done = 17

    # Phase 2 DX-Chat improvements (post-MVP, tracked explicitly)
    # xAI, model picker, CORS fix, Haiku migration, input fix, theme fix, session mgmt
    p2_done = 7
    # BAC-85 UI polish is in_review — count it if done
    bac85 = next((i for i in issues if i.get("identifier") == "BAC-85"), None)
    if bac85 and bac85.get("status") == "done":
        p2_done += 1

    active_titles = []
    for i in in_progress + in_review:
        active_titles.append(f"{i.get('identifier','')} {i.get('title','')[:40]}")

    status_summary = (
        f"Phase 1 ✅ {p1_done}/17 · "
        f"Phase 2 🔄 {p2_done} shipped"
    )
    if in_review:
        status_summary += f" · {len(in_review)} in review"
    if blocked:
        status_summary += f" · {len(blocked)} blocked"

    banner_text = (
        f"<strong>Live Tracker — Last updated: {now}</strong>"
        f" &nbsp;·&nbsp; Phase 1: {p1_done}/17 tasks ✅"
        f" &nbsp;·&nbsp; Phase 2: {p2_done} improvements shipped"
    )
    if in_review:
        banner_text += f" · {len(in_review)} in review"
    if blocked:
        banner_text += f" · {len(blocked)} blocked"
    banner_text += " &nbsp;·&nbsp; Updated hourly by CEO agent"

    html = BUILD_PLAN.read_text(encoding="utf-8")

    # Update banner
    html = re.sub(
        r'<strong>Live Tracker — Last updated:.*?</strong>.*?(?=</div>)',
        banner_text,
        html, flags=re.DOTALL
    )

    # Update footer
    html = re.sub(
        r'Last Updated [^·]+·',
        f'Last Updated {now} &nbsp;·&nbsp;',
        html
    )

    # Update header meta status
    html = re.sub(
        r'<strong>Status:</strong>[^<]*',
        f'<strong>Status:</strong> {status_summary}',
        html
    )

    # Update header meta last updated
    html = re.sub(
        r'<strong>Last Updated:</strong>[^<]*',
        f'<strong>Last Updated:</strong> {now} — Live Tracker',
        html
    )

    # Update stats: Phase 2 shipped
    html = re.sub(
        r'(<div class="stat-card" style="--accent-color:#3b82f6">\s*<div class="stat-num c-blue">)\d+(</div>\s*<div class="stat-label">Phase 2 Shipped)',
        rf'\g<1>{p2_done}\g<2>',
        html
    )

    # Update stats: In Review
    html = re.sub(
        r'(<div class="stat-card" style="--accent-color:#f59e0b">\s*<div class="stat-num c-amber">)\d+(</div>\s*<div class="stat-label">In Review)',
        rf'\g<1>{len(in_review)}\g<2>',
        html
    )

    BUILD_PLAN.write_text(html, encoding="utf-8")
    print(f"[{now}] Build plan updated — P1:{p1_done}/17 P2:{p2_done} shipped, {len(in_review)} in review, {len(blocked)} blocked")

if __name__ == "__main__":
    main()
