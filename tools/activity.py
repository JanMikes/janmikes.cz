#!/usr/bin/env python3
"""Refresh the "last 12 months" GitHub activity strip in index.html.

Fetches the contribution calendar with the GitHub CLI (`gh auth login` first)
and rewrites everything between the activity markers in index.html.

    python3 tools/activity.py [github-login]
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

LOGIN = sys.argv[1] if len(sys.argv) > 1 else "janmikes"
INDEX = Path(__file__).resolve().parent.parent / "index.html"

QUERY = """
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}
"""

STEP, BAR, HEIGHT = 3, 1.6, 48

# Products shown in colour on the hero horizon: (label, colour, repositories).
# Everything else (other repositories, reviews, private work) is "other work".
PRODUCTS = [
    ("MySpeedPuzzling", "#f47b6b", {"MySpeedPuzzling/myspeedpuzzling.com", "MySpeedPuzzling/instagram-studio"}),
    ("Agentic", "#38bdf8", {"gtfo-ai/platform"}),
    ("Sendvery", "#34d399", {"JanMikes/Sendvery"}),
    ("wboost", "#fbbf24", {"TheDevs-cz/wboost"}),
]
OTHER = ("other work", "#7c5cff")

REPO_QUERY = """
query($login: String!, $from: DateTime!, $to: DateTime!, $after: String) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      commitContributionsByRepository(maxRepositories: 100) {
        repository { nameWithOwner }
        contributions(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { occurredAt commitCount } }
      }
    }
  }
}
"""


def fetch_days(login):
    out = subprocess.run(
        ["gh", "api", "graphql", "-f", f"query={QUERY}", "-f", f"login={login}"],
        check=True, capture_output=True, text=True,
    ).stdout
    weeks = json.loads(out)["data"]["user"]["contributionsCollection"]["contributionCalendar"]["weeks"]
    days = [d for w in weeks for d in w["contributionDays"]]
    return days[-365:]


def gql(query, **variables):
    args = ["gh", "api", "graphql", "-f", f"query={query}"]
    for k, v in variables.items():
        if v is not None:
            args += ["-f", f"{k}={v}"]
    return json.loads(subprocess.run(args, check=True, capture_output=True, text=True).stdout)["data"]


def fetch_products(login, days):
    """Commits per product per day: {date: [count per PRODUCTS entry]}."""
    span = {"from": days[0]["date"] + "T00:00:00Z", "to": days[-1]["date"] + "T23:59:59Z"}
    repos = [r["repository"]["nameWithOwner"] for r in gql(REPO_QUERY, login=login, **span)["user"]["contributionsCollection"]["commitContributionsByRepository"]]
    out = {}
    for name in repos:
        idx = next((i for i, (_, _, rs) in enumerate(PRODUCTS) if name in rs), None)
        if idx is None:
            continue
        after = None
        while True:
            rows = gql(REPO_QUERY, login=login, after=after, **span)["user"]["contributionsCollection"]["commitContributionsByRepository"]
            row = next(r for r in rows if r["repository"]["nameWithOwner"] == name)
            for n in row["contributions"]["nodes"]:
                out.setdefault(n["occurredAt"][:10], [0] * len(PRODUCTS))[idx] += n["commitCount"]
            page = row["contributions"]["pageInfo"]
            if not page["hasNextPage"]:
                break
            after = page["endCursor"]
    return out


def render(days, products):
    counts = [d["contributionCount"] for d in days]
    peak = max(counts) or 1
    total, active = sum(counts), sum(1 for c in counts if c)
    summary = f"{total:,} contributions · active on {active} of {len(counts)} days"

    bars = []
    for i, (day, c) in enumerate(zip(days, counts)):
        x, data = i * STEP, f'data-d="{day["date"]}" data-c="{c}"'
        per = products.get(day["date"])
        if c and per and any(per):
            data += f' data-p="{",".join(str(v) for v in per)}"'
        if c == 0:
            bars.append(f'<rect class="a0" x="{x}" y="{HEIGHT - 1}" width="{BAR}" height="1" {data}/>')
            continue
        h = max(2.0, HEIGHT * math.sqrt(c / peak))  # sqrt keeps quiet days visible
        bars.append(f'<rect class="a1" x="{x}" y="{HEIGHT - h:.1f}" width="{BAR}" height="{h:.1f}" {data}/>')

    shown = [(label, colour) for k, (label, colour, _) in enumerate(PRODUCTS) if any(v[k] for v in products.values())] + [OTHER]
    legend = "".join(f'<span><i style="background:{colour}"></i>{label}</span>' for label, colour in shown)
    return (
        f'<figcaption class="year__head"><span class="year__title">Building in public</span>'
        f'<span class="year__what">Every line is one day of my code: <b>{total:,}</b> changes on <a href="https://github.com/{LOGIN}">GitHub</a> in the last 365&nbsp;days.</span>'
        f'<span class="year__legend" aria-hidden="true" data-colours="{",".join(c for _, c, _ in PRODUCTS)},{OTHER[1]}">{legend}</span>'
        f'<span class="year__readout" data-summary="{summary}">{summary}</span></figcaption>\n'
        f'          <svg class="pulse" viewBox="0 0 {len(counts) * STEP} {HEIGHT}" preserveAspectRatio="none" '
        f'role="img" aria-label="{total:,} GitHub contributions in the last 365 days, on {active} of them">'
        + "".join(bars) + "</svg>"
    )


def main():
    html = INDEX.read_text()
    days = fetch_days(LOGIN)
    block = render(days, fetch_products(LOGIN, days))
    new, n = re.subn(
        r"(<!-- activity:start -->).*?(<!-- activity:end -->)",
        lambda m: f"{m.group(1)}\n          {block}\n          {m.group(2)}",
        html, flags=re.S,
    )
    if n != 1:
        sys.exit("activity markers not found in index.html")
    INDEX.write_text(new)
    print("index.html: activity strip updated")


if __name__ == "__main__":
    main()
