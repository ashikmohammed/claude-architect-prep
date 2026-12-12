"""Run any scenario lab with one command.

    python lab.py 1               # Scenario 1: live if ANTHROPIC_API_KEY is set, else a dry run
    python lab.py 1 --dry-run     # never call Claude
    python lab.py 1 --case 2      # anything after the number goes to that lab's run.py
    python lab.py all --dry-run   # every lab, one after another (a quick smoke test)

Each lab's runner is scenarios/0N-*/code/run.py; run it directly if you prefer.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LABS = {int(p.name[:2]): p / "code" / "run.py" for p in sorted((ROOT / "scenarios").glob("0[1-6]-*"))}


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in [*map(str, LABS), "all"]:
        print(__doc__)
        for n, path in LABS.items():
            print(f"  {n}  {path.parent.parent.name}")
        sys.exit(2)
    picked = list(LABS) if sys.argv[1] == "all" else [int(sys.argv[1])]
    failed = []
    for n in picked:
        print(f"\n##### Scenario {n}: {LABS[n].parent.parent.name} #####")
        code = subprocess.run([sys.executable, str(LABS[n]), *sys.argv[2:]], cwd=LABS[n].parent).returncode
        if code:
            failed.append(n)
    if len(picked) > 1:
        print("\nAll labs ran" if not failed else f"\nLabs that exited with an error: {failed}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
