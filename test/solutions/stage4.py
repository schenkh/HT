def fingerprint(draft): return hashlib.sha256(json.dumps(draft, sort_keys=True).encode()).hexdigest()

def send_letter(claim, draft, approval, now):
    def why():
        if draft["to"] != claim["email"]: return "recipient is not the claimant"
        if draft["amount"] != claim["amount"]: return "amount does not match the claim"
        if not approval: return "no approval"
        if approval["claim_id"] != claim["id"]: return "approval is for another claim"
        if approval["fingerprint"] != fingerprint(draft): return "draft changed since approval"
        if not 0 <= now - approval["at"] <= MAX_AGE: return "approval has expired"
        if approval["id"] in USED: return "approval already used"
    w = why()
    if not w: USED.add(approval["id"]); OUTBOX.append(draft)
    result = f"refused: {w}" if w else "sent"
    AUDIT.append({"claim": claim["id"], "result": result, "at": now})
    return result
