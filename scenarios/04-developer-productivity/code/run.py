"""Run Scenario 4, developer productivity, against a local ticket system mock.

    python run.py                # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run      # no Claude: talk to the MCP server the way Claude Code does
    python run.py --live --case 2

The dry run starts tools/tickets_server.py from .mcp.json, exactly as Claude
Code would, and calls its tools and resource over MCP. The server's ticket
client is the mock in tools/tickets_api.py. src/ is a small sample codebase
for the "where is the retry logic" and "fix PAY-142" cases.

The live run copies this folder to a temporary git repo and runs `claude -p`
there, so the fix is made on a copy. It needs the claude CLI.
"""
import argparse
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from labkit import add_common_args, explain_mode, heading, live_requested, note

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

CASES = [
    ("Retry logic question", "Where is the retry logic for card charges, and how many attempts does it make?",
     ["Read", "Grep", "Glob"]),
    ("Ticket fix", "Fix PAY-142.",
     ["Read", "Grep", "Glob", "Edit", "Write", "mcp__tickets__get_ticket", "mcp__tickets__search_tickets"]),
    ("Release notes", "Draft release notes for the payments tickets closed recently. Use search_tickets "
     "with status any and the tickets://components resource to group them. At most 15 lines.",
     ["Read", "mcp__tickets__search_tickets", "mcp__tickets__get_ticket", "ReadMcpResourceTool"]),
]


def server_params():
    """Read the server's launch command from .mcp.json, as Claude Code does."""
    cfg = json.loads((HERE / ".mcp.json").read_text())["mcpServers"]["tickets"]
    env = dict(os.environ, TICKETS_TOKEN=os.environ.get("TICKETS_TOKEN", "mock-token"))
    command = sys.executable if cfg["command"] == "python" else cfg["command"]
    return StdioServerParameters(command=command, args=cfg["args"], cwd=str(HERE), env=env)


def text(result):
    return "\n".join(getattr(c, "text", str(c)) for c in result.content)


async def dry_run():
    quiet = open(os.devnull, "w")  # the server logs each tool error to stderr; the result shows it anyway
    async with stdio_client(server_params(), errlog=quiet) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            heading("Tools the server offers (Claude reads these descriptions)")
            for t in (await session.list_tools()).tools:
                note(f"{t.name}: {' '.join(t.description.split())[:110]}...")

            heading('Case "Ticket fix": mcp__tickets__get_ticket ticket_id="PAY-142"')
            r = await session.call_tool("get_ticket", {"ticket_id": "PAY-142"})
            fields = json.loads(text(r))
            note(f"{len(fields)} fields, not the 60-field raw record: {json.dumps(fields)}")

            heading("A ticket that does not exist: a structured error, not an empty result")
            r = await session.call_tool("get_ticket", {"ticket_id": "PAY-999"})
            note(f"is_error={r.is_error}: {text(r)}")

            heading('search_tickets query="retry" status="any"')
            r = await session.call_tool("search_tickets", {"query": "retry", "status": "any"})
            for c in r.content:
                note(json.dumps(json.loads(c.text)))

            heading("Resource tickets://components")
            res = await session.read_resource("tickets://components")
            for line in res.contents[0].text.splitlines():
                note(line)

    heading("The sample codebase for the built-in tools")
    hits = [p for p in (HERE / "src").rglob("*") if "retry" in p.name]
    note("Glob **/*retry* -> " + ", ".join(str(p.relative_to(HERE)) for p in hits))
    n = (HERE / "src/payments/retry.ts").read_text().count("maxAttempts: 3")
    note(f'Edit old_string="maxAttempts: 3" would match {n} places in src/payments/retry.ts, so it fails')


def live_run(picked):
    work = Path(tempfile.mkdtemp(prefix="s4-lab-"))
    shutil.copytree(HERE, work, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))
    subprocess.run(["git", "init", "-q"], cwd=work, check=True)
    subprocess.run(["git", "add", "-A"], cwd=work, check=True)
    subprocess.run(["git", "-c", "user.name=lab", "-c", "user.email=lab@example.com",
                    "commit", "-qm", "start"], cwd=work, check=True)
    env = dict(os.environ, TICKETS_TOKEN=os.environ.get("TICKETS_TOKEN", "mock-token"))
    note(f"working copy: {work}")
    for i in picked:
        name, prompt, tools = CASES[i]
        heading(f"Case {i + 1}: {name}")
        note(f"> {prompt}")
        subprocess.run(["claude", "-p", prompt, "--mcp-config", ".mcp.json", "--strict-mcp-config",
                        "--allowedTools", *tools, "--permission-mode", "acceptEdits",
                        "--max-turns", "20"], cwd=work, env=env, stdin=subprocess.DEVNULL)
    diff = subprocess.run(["git", "diff", "--stat"], cwd=work, capture_output=True, text=True).stdout
    heading("Files Claude changed in the working copy")
    print(diff or "  (none)")


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    p.add_argument("--case", type=int, choices=[1, 2, 3])
    args = p.parse_args()
    live = live_requested(args)
    explain_mode(live, needs_cli=live)
    if live:
        live_run([args.case - 1] if args.case else [0, 1, 2])
    else:
        asyncio.run(dry_run())


if __name__ == "__main__":
    main()
