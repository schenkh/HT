def _date(s): return f"{s[4:]}-{s[2:4]}-{s[:2]}"

def lookup_policy(number):
    number = number.strip().upper()
    if not re.fullmatch(r"PH-[0-9]{4}", number):
        return {"ok": False, "error": "Not a policy number. Use PH- and four digits, such as PH-1001."}
    try:
        root = ET.fromstring(old_system(number))
    except TimeoutError:
        return {"ok": False, "error": "The policy system timed out. Try again, or ask a handler."}
    p = root.find("Pol")
    if p is None:
        return {"ok": False, "error": f"Policy {number} not found. Check the number with the claimant."}
    g = lambda k: p.findtext(k) or ""
    c = g("Exc")
    return {"ok": True, "policy": {"number": g("No"), "status": STATUS[g("St")], "start": _date(g("Dt1")), "end": _date(g("Dt2")),
            "excess": f"{int(c) // 100}.{int(c) % 100:02d}" if c else None, "covers": [COVER[x] for x in g("Cov").split("|")]}}
