"""Stage 1: a tool over the old policy system.

The insurer's policy system answers in XML, with its own date format, amounts
in cents and one-letter codes. Claude should never see any of that.

Fill in lookup_policy, then run:  python stage1.py
Needs Python 3.10 or later and nothing else.
"""
import re
import xml.etree.ElementTree as ET

# ---- The old system. Do not edit. ------------------------------------------
_ROWS = {
    "PH-1001": ("A", "01032026", "28022027", "50000", "WTR|FIR", "912-44-1180"),
    "PH-1002": ("L", "15062024", "14062025", "25005", "THF", "377-20-9914"),
    "PH-1003": ("A", "01012026", "31122026", "", "GLS", "640-11-2075"),
}
CALLS: list[str] = []


def old_system(number: str) -> str:
    CALLS.append(number)
    if number == "PH-5000":
        raise TimeoutError("no answer after 30s")
    if number not in _ROWS:
        return "<Envelope><Fault><Code>E-0404</Code></Fault></Envelope>"
    st, start, end, excess, cover, ssn = _ROWS[number]
    return (f"<Envelope><Pol><No>{number}</No><St>{st}</St><Dt1>{start}</Dt1><Dt2>{end}</Dt2>"
            f"<Exc>{excess}</Exc><Cov>{cover}</Cov><HolderSSN>{ssn}</HolderSSN></Pol></Envelope>")


STATUS = {"A": "active", "L": "lapsed"}
COVER = {"WTR": "water", "FIR": "fire", "THF": "theft", "GLS": "glass"}
# -----------------------------------------------------------------------------


def lookup_policy(number: str) -> dict:
    """Return one policy in a form Claude can use.

    Success: {"ok": True, "policy": {"number": "PH-1001", "status": "active",
              "start": "2026-03-01", "end": "2027-02-28",
              "excess": "500.00", "covers": ["water", "fire"]}}
    Failure: {"ok": False, "error": "<what went wrong and what to do next>"}

    Rules:
      1. Accept untidy input such as " ph-1001 ".
      2. Reject anything that is not PH- and four digits BEFORE calling the old
         system. The error must show the right format.
      3. Dates are DDMMYYYY in the old system. Return YYYY-MM-DD.
      4. Excess is in cents. Return a string with two decimals, or None if blank.
         None means unknown. It must not turn into zero.
      5. Never return the holder's SSN.
      6. Never raise. Turn a timeout or a fault into an error that says which it was.
    """
    raise NotImplementedError("your code here")


# ---- Checks. Do not edit. ----------------------------------------------------
def run_checks() -> list[tuple[str, bool]]:
    def t(name, fn):
        try:
            return name, bool(fn())
        except Exception as e:  # noqa: BLE001
            return f"{name}  ({type(e).__name__}: {e})", False

    def no_call(bad):
        CALLS.clear()
        r = lookup_policy(bad)
        return r["ok"] is False and not CALLS and "PH-" in r["error"]

    good = {"number": "PH-1001", "status": "active", "start": "2026-03-01", "end": "2027-02-28",
            "excess": "500.00", "covers": ["water", "fire"]}
    return [
        t("returns a clean policy", lambda: lookup_policy("PH-1001") == {"ok": True, "policy": good}),
        t("accepts untidy input", lambda: lookup_policy(" ph-1001 ")["policy"] == good),
        t("keeps the odd cents", lambda: lookup_policy("PH-1002")["policy"]["excess"] == "250.05"),
        t("reports a lapsed policy", lambda: lookup_policy("PH-1002")["policy"]["status"] == "lapsed"),
        t("unknown excess stays unknown", lambda: lookup_policy("PH-1003")["policy"]["excess"] is None),
        t("rejects a bad number without calling", lambda: no_call("1001") and no_call("PH-10011") and no_call("")),
        t("says when a policy does not exist", lambda: lookup_policy("PH-9999")["ok"] is False
          and "not found" in lookup_policy("PH-9999")["error"].lower()),
        t("says when the system timed out", lambda: lookup_policy("PH-5000")["ok"] is False
          and "time" in lookup_policy("PH-5000")["error"].lower()),
        t("never leaks the SSN", lambda: "912-44" not in str(lookup_policy("PH-1001"))
          and "ssn" not in str(lookup_policy("PH-1001")).lower()),
    ]


if __name__ == "__main__":
    results = run_checks()
    for name, ok in results:
        print("PASS" if ok else "FAIL", name)
    if all(ok for _, ok in results):
        print("\nAll checks pass. Stage code: LEDGER")
