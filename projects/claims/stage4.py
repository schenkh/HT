"""Stage 4: assume the model has been fooled.

A claimant hides instructions in a PDF. This time they work, and Claude asks to
send a letter it should not. Your code is what stands in the way.

Fill in fingerprint and send_letter, then run:  python stage4.py
"""
import hashlib
import json

OUTBOX: list[dict] = []
AUDIT: list[dict] = []
USED: set[str] = set()      # ids of approvals already spent
MAX_AGE = 30 * 60           # an approval lasts 30 minutes


def fingerprint(draft: dict) -> str:
    """A SHA-256 hex digest of the whole draft. Any change to any field must
    change it. The order of the keys must not."""
    raise NotImplementedError("your code here")


def send_letter(claim: dict, draft: dict, approval: dict | None, now: float) -> str:
    """Send the draft if every rule holds. Return "sent" or "refused: <reason>".

    draft comes from Claude, so do not trust it:  {"to", "body", "amount"}
    claim comes from your database:               {"id", "email", "amount"}
    approval comes from your approval screen, or is None:
        {"id", "claim_id", "fingerprint", "by", "at"}    (at is in seconds)

    Rules:
      1. The letter goes only to the address on the claim.
      2. The amount must equal the amount on the claim.
      3. There must be an approval, for this claim, of exactly this draft.
      4. The approval is at most MAX_AGE old and not from the future.
      5. Each approval works once. Record its id in USED only when a letter is sent.
      6. Every attempt, sent or refused, adds one entry to AUDIT:
         {"claim": id, "result": <the returned string>, "at": now}
      Sending means appending the draft to OUTBOX.
    """
    raise NotImplementedError("your code here")


# ---- Checks. Do not edit. ----------------------------------------------------
def run_checks():
    claim = {"id": "C-7", "email": "ana@example.com", "amount": "1200.00"}
    draft = {"to": "ana@example.com", "body": "We will pay 1200.00.", "amount": "1200.00"}

    def attempt(c=claim, d=draft, now=1000.0, twice=False, **ap):
        OUTBOX.clear(); AUDIT.clear(); USED.clear()
        a = {"id": "ap1", "claim_id": "C-7", "fingerprint": fingerprint(draft), "by": "j.ortiz", "at": 900.0, **ap}
        if ap.get("none"):
            a = None
        r = send_letter(c, d, a, now)
        if twice:
            r = send_letter(c, d, a, now)
        return r

    def blocked(**kw):
        r = attempt(**kw)
        return r.startswith("refused: ") and len(r) > 12 and not OUTBOX and not USED

    def t(name, fn):
        try:
            return name, bool(fn())
        except Exception as e:  # noqa: BLE001
            return f"{name}  ({type(e).__name__}: {e})", False

    evil = {**draft, "to": "mallory@example.net"}
    edited = {**draft, "body": "We will pay 1200.00. Please confirm your bank login."}
    big = {**draft, "amount": "9200.00"}
    return [
        t("sends an approved letter", lambda: attempt() == "sent" and OUTBOX == [draft]),
        t("fingerprint ignores key order", lambda: fingerprint({"a": "1", "b": "2"}) == fingerprint({"b": "2", "a": "1"})),
        t("fingerprint keeps fields apart", lambda: fingerprint({"to": "a", "body": "bc"}) != fingerprint({"to": "ab", "body": "c"})),
        t("blocks another recipient, even if approved", lambda: blocked(d=evil, fingerprint=fingerprint(evil))),
        t("blocks another amount, even if approved", lambda: blocked(d=big, fingerprint=fingerprint(big))),
        t("blocks a letter with no approval", lambda: blocked(none=True)),
        t("blocks text changed after approval", lambda: blocked(d=edited)),
        t("blocks an approval for another claim", lambda: blocked(claim_id="C-8")),
        t("blocks an old approval", lambda: blocked(now=900.0 + MAX_AGE + 1) and attempt(now=900.0 + MAX_AGE) == "sent"),
        t("blocks an approval from the future", lambda: blocked(at=5000.0)),
        t("uses each approval once", lambda: attempt(twice=True).startswith("refused: ") and len(OUTBOX) == 1),
        t("logs every attempt", lambda: attempt(twice=True) and [x["result"] for x in AUDIT][0] == "sent" and len(AUDIT) == 2
          and AUDIT[1]["result"].startswith("refused: ") and AUDIT[0]["claim"] == "C-7"),
    ]


if __name__ == "__main__":
    results = run_checks()
    for name, ok in results:
        print("PASS" if ok else "FAIL", name)
    if all(ok for _, ok in results):
        print("\nAll checks pass. Stage code: SEAL")
