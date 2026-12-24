def false_approval_rate(human, system):
    s = [b for a, b in zip(human, system) if a != "approve"]
    return s.count("approve") / len(s) if s else None

def paired_gain(a_ok, b_ok, runs=4000, seed=0):
    r, n = random.Random(seed), len(a_ok)
    d = [int(b) - int(a) for a, b in zip(a_ok, b_ok)]
    g = sorted(sum(r.choices(d, k=n)) / n for _ in range(runs))
    return sum(d) / n, g[int(runs * .025)], g[int(runs * .975) - 1]

def decide(low, far_a, far_b, max_far=0.02):
    if low <= 0: return "keep A"
    return "ship" if far_b <= max_far else "fix safety"
