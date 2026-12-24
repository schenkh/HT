"""Stage 5: from shadow mode to live.

For four weeks the agent ran in shadow: it decided, a handler decided without
seeing its answer, and only the handler's decision counted. The director asks
which claim types can now go straight through.

Fill in the three functions, then run:  python stage5.py
"""
from math import sqrt

# (claim type, times the agent matched the handler, claims reviewed, not reviewed yet)
_LOG = [("water", 198, 200, 10), ("fire", 12, 12, 0), ("theft", 129, 150, 5), ("glass", 397, 400, 60)]
SHADOW = [{"type": k, "match": m} for k, good, n, wait in _LOG
          for m in [True] * good + [False] * (n - good) + [None] * wait]


def wilson(good: int, n: int, z=1.96) -> tuple[float, float]:
    """The 95% Wilson interval for a rate: (low, high).

    p = good / n
    middle = (p + z²/2n) / (1 + z²/n)
    spread = z / (1 + z²/n) * sqrt(p(1-p)/n + z²/4n²)

    With no data, return (0.0, 1.0): the rate could be anything.
    """
    raise NotImplementedError("your code here")


def ready(log: list[dict], bar=0.95) -> list[str]:
    """Claim types whose LOW end is at or above the bar, sorted by name.
    match is None when no handler has reviewed the claim yet. Leave those out:
    they are neither right nor wrong."""
    raise NotImplementedError("your code here")


def should_pause(recent: list[bool], bar=0.95) -> bool:
    """After launch, handlers recheck a random sample. Pause automation when even
    the HIGH end of the interval is below the bar. One unlucky miss should not
    stop the line."""
    raise NotImplementedError("your code here")


# ---- Checks. Do not edit. ----------------------------------------------------
def run_checks():
    def t(name, fn):
        try:
            return name, bool(fn())
        except Exception as e:  # noqa: BLE001
            return f"{name}  ({type(e).__name__}: {e})", False
    near = lambda x, y: abs(x - y) < .001
    return [
        t("interval for 8 of 10", lambda: near(wilson(8, 10)[0], .490) and near(wilson(8, 10)[1], .943)),
        t("12 of 12 is not proof of 95%", lambda: near(wilson(12, 12)[0], .758)),
        t("no data means no knowledge", lambda: wilson(0, 0) == (0.0, 1.0)),
        t("picks the types that have earned it", lambda: ready(SHADOW) == ["glass", "water"]),
        t("a type with no reviews is not ready", lambda: ready([{"type": "flood", "match": None}] * 500) == []),
        t("a stricter bar removes water", lambda: ready(SHADOW, .97) == ["glass"]),
        t("keeps going after one miss", lambda: should_pause([True] * 19 + [False]) is False),
        t("pauses when quality has dropped", lambda: should_pause([True] * 15 + [False] * 5) is True),
        t("does not pause before any rechecks", lambda: should_pause([]) is False),
    ]


if __name__ == "__main__":
    results = run_checks()
    for name, ok in results:
        print("PASS" if ok else "FAIL", name)
    if all(ok for _, ok in results):
        print(f"\nReady to automate: {', '.join(ready(SHADOW))}. Everything else stays with a handler.")
        print("\nAll checks pass. Stage code: HARBOR")
