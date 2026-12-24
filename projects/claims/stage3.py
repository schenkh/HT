"""Stage 3: the eval, and a decision.

You have 120 past claims with the handler's final decision, and what two versions
of your agent decided. The team is excited: version B is far more accurate.
Should it ship?

Fill in the three functions, then run:  python stage3.py
The claims are invented for this exercise.
"""
import random


def _cases():
    rows = []
    def add(n, human, a, b): rows.extend({"human": human, "a": a, "b": b} for _ in range(n))
    add(52, "approve", "approve", "approve"); add(17, "approve", "refer", "approve"); add(1, "approve", "refer", "refer")
    add(25, "deny", "deny", "deny"); add(1, "deny", "deny", "approve"); add(4, "deny", "refer", "approve")
    add(17, "refer", "refer", "refer"); add(2, "refer", "deny", "approve"); add(1, "refer", "approve", "approve")
    random.Random(7).shuffle(rows)
    return rows


CASES = _cases()


def false_approval_rate(human: list[str], system: list[str]) -> float | None:
    """Of the claims the human did NOT approve, what share did the system approve?
    Return None if the human approved everything: there is nothing to measure."""
    raise NotImplementedError("your code here")


def paired_gain(a_ok: list[bool], b_ok: list[bool], runs=4000, seed=0) -> tuple[float, float, float]:
    """Accuracy of B minus accuracy of A, with a 95% interval: (gain, low, high).

    Both lists cover the same cases in the same order. Use a paired bootstrap:
    draw case numbers with replacement, compute the gain on that draw, repeat
    `runs` times, and take the 2.5th and 97.5th percentiles.
    Use random.Random(seed) so the result can be repeated.
    """
    raise NotImplementedError("your code here")


def decide(low: float, far_a: float, far_b: float, max_far=0.02) -> str:
    """The rule agreed with the insurer before the test:
      "ship"        the low end of the gain is above zero AND B's false approval
                    rate is at most max_far
      "fix safety"  the gain is real but B approves too many claims it should not
      "keep A"      otherwise
    """
    raise NotImplementedError("your code here")


# ---- Checks. Do not edit. ----------------------------------------------------
def summary():
    h, a, b = ([c[k] for c in CASES] for k in ("human", "a", "b"))
    gain, low, high = paired_gain([x == y for x, y in zip(h, a)], [x == y for x, y in zip(h, b)])
    fa, fb = false_approval_rate(h, a), false_approval_rate(h, b)
    return gain, low, high, fa, fb, decide(low, fa, fb)


def run_checks():
    def t(name, fn):
        try:
            return name, bool(fn())
        except Exception as e:  # noqa: BLE001
            return f"{name}  ({type(e).__name__}: {e})", False
    near = lambda x, y, d=1e-9: abs(x - y) <= d
    flip = [i % 2 == 0 for i in range(100)]
    return [
        t("false approvals use the right denominator", lambda: near(false_approval_rate(
            ["approve", "deny", "refer", "deny", "approve"], ["approve", "approve", "refer", "deny", "deny"]), 1 / 3)),
        t("nothing to measure gives None", lambda: false_approval_rate(["approve"], ["approve"]) is None),
        t("the gain is right", lambda: near(summary()[0], 16 / 120)),
        t("the interval is about right", lambda: .05 <= summary()[1] <= .09 and .18 <= summary()[2] <= .22),
        t("pairs cases, so equal versions differ by exactly zero", lambda: paired_gain(flip, flip) == (0, 0, 0)),
        t("gives the same answer twice", lambda: paired_gain(flip, flip[::-1]) == paired_gain(flip, flip[::-1])),
        t("ships a real, safe gain", lambda: decide(.03, .02, .01) == "ship"),
        t("keeps A when the gain may be zero", lambda: decide(-.01, .02, .01) == "keep A" and decide(0, .02, .2) == "keep A"),
        t("stops an accurate but unsafe version", lambda: summary()[5] == "fix safety"),
    ]


if __name__ == "__main__":
    results = run_checks()
    for name, ok in results:
        print("PASS" if ok else "FAIL", name)
    if all(ok for _, ok in results):
        g, lo, hi, fa, fb, d = summary()
        print(f"\nB gains {g:+.1%} (95% interval {lo:+.1%} to {hi:+.1%})")
        print(f"False approvals: A {fa:.0%}, B {fb:.0%}.  Decision: {d}")
        print("\nAll checks pass. Stage code: VERDICT")
