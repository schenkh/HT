def wilson(good, n, z=1.96):
    if not n: return 0.0, 1.0
    p, d = good / n, 1 + z * z / n
    m, s = (p + z * z / (2 * n)) / d, z / d * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return m - s, m + s

def ready(log, bar=0.95):
    out = []
    for k in sorted({x["type"] for x in log}):
        m = [x["match"] for x in log if x["type"] == k and x["match"] is not None]
        if wilson(sum(m), len(m))[0] >= bar: out.append(k)
    return out

def should_pause(recent, bar=0.95): return wilson(sum(recent), len(recent))[1] < bar
