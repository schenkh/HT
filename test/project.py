"""Run: python3 test/project.py   Every stage must fail as handed out and pass with the reference solution."""
import pathlib, sys
root, bad = pathlib.Path(__file__).parent.parent, 0
for n in range(1, 6):
    src = (root / f"projects/claims/stage{n}.py").read_text()
    def run(extra=""):
        ns = {"__name__": "stage"}; exec(compile(src, f"stage{n}.py", "exec"), ns); exec(extra, ns)
        return ns["run_checks"]()
    blank, solved = run(), run((root / f"test/solutions/stage{n}.py").read_text())
    fails = [x for x, ok in solved if not ok]; free = [x for x, ok in blank if ok]
    print(f"stage {n}: {len(solved)} checks", "ok" if not fails and not free else f"BROKEN fails={fails} pass-when-empty={free}")
    bad += bool(fails or free)
sys.exit(bad > 0)
