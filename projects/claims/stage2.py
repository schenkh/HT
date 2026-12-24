"""Stage 2: the agent loop.

Write the loop yourself once, and handle every way it can stop. The checks use
a scripted stand-in for Claude, so they are free and always give the same result.

Fill in run_agent, then run:  python stage2.py
With the anthropic package and credentials:  python stage2.py --live
"""
import sys
from types import SimpleNamespace as NS

NEEDS_APPROVAL = {"send_letter"}


def run_agent(client, tools, messages, approve, max_turns=8) -> dict:
    """Run until Claude finishes or something stops it.

    client.create(messages) returns an object with .stop_reason and .content,
    a list of blocks. Tool calls have .type == "tool_use", .id, .name, .input.
    Text blocks have .type == "text" and .text.
    tools is a dict of name -> function. approve(name, input) returns True or False.

    Return {"status": ..., "text": ..., "messages": ...} where text is the last
    reply's text blocks joined, messages is the full history, and status is:
      "done"        stop_reason was end_turn
      "incomplete"  max_tokens: the reply was cut off
      "refused"     refusal
      "gave_up"     max_turns replies without finishing
      "error"       any stop reason you do not recognise

    Rules:
      1. Work on a copy: do not change the caller's list.
      2. Append Claude's content to the history exactly as received.
      3. Answer every tool_use, all in ONE user message, matched by tool_use_id:
         {"type": "tool_result", "tool_use_id": id, "content": str(result)}
      4. If a tool raises or does not exist, send a result with "is_error": True.
      5. Tools in NEEDS_APPROVAL run only if approve says yes. If it says no,
         tell Claude with an is_error result.
      6. On pause_turn, append the content and call again, with no user message.
      7. Run no tools unless stop_reason is tool_use.
    """
    raise NotImplementedError("your code here")


# ---- Scripted client and checks. Do not edit. --------------------------------
def text(s): return NS(type="text", text=s)
def call(i, name, **kw): return NS(type="tool_use", id=i, name=name, input=kw)


class Scripted:
    """Plays back replies, and rejects a badly formed history as the API would."""
    def __init__(self, *replies): self.replies, self.seen = list(replies), []

    def create(self, messages):
        for i, m in enumerate(messages):
            ids = [b.id for b in m["content"] if getattr(b, "type", "") == "tool_use"] if m["role"] == "assistant" else []
            if ids:
                nxt = messages[i + 1] if i + 1 < len(messages) else {"role": "", "content": []}
                got = [b.get("tool_use_id") for b in nxt["content"] if isinstance(b, dict)]
                if nxt["role"] != "user" or sorted(got) != sorted(ids):
                    raise ValueError("400: every tool_use needs a tool_result in the next message")
        self.seen.append(list(messages))
        stop, *content = self.replies.pop(0) if len(self.replies) > 1 else self.replies[0]
        return NS(stop_reason=stop, content=content)


def run_checks():
    def t(name, fn):
        try:
            return name, bool(fn())
        except Exception as e:  # noqa: BLE001
            return f"{name}  ({type(e).__name__}: {e})", False

    sent = []
    def boom(): raise TimeoutError("policy system down")
    tools = {"add": lambda a, b: a + b, "boom": boom, "send_letter": lambda to: sent.append(to) or "sent"}
    ask = [{"role": "user", "content": "go"}]
    end = ("end_turn", text("fin"))

    def go(*replies, ok=True, **kw):
        c = Scripted(*replies)
        return run_agent(c, tools, ask, lambda n, i: ok, **kw), c

    def results(c): return c.seen[1][-1]["content"]

    def parallel():
        r, c = go(("tool_use", call("a", "add", a=1, b=2), call("b", "add", a=3, b=4)), end)
        return r["status"] == "done" and r["text"] == "fin" and {x["tool_use_id"]: x["content"] for x in results(c)} == {"a": "3", "b": "7"}

    def failing(name):
        _, c = go(("tool_use", call("a", name)), end)
        return results(c)[0].get("is_error") is True and len(results(c)[0]["content"]) > 3

    def approval(ok):
        sent.clear()
        r, c = go(("tool_use", call("a", "send_letter", to="x")), end, ok=ok)
        return r["status"] == "done" and sent == (["x"] if ok else []) and bool(results(c)[0].get("is_error")) != ok

    def cut_off():
        sent.clear()
        r, _ = go(("max_tokens", text("half a rep"), call("a", "send_letter", to="x")))
        return r["status"] == "incomplete" and r["text"] == "half a rep" and not sent

    def paused():
        r, c = go(("pause_turn", text("...")), end)
        return r["status"] == "done" and c.seen[1][-1]["role"] == "assistant"

    def forever():
        r, c = go(("tool_use", call("a", "add", a=1, b=1)), max_turns=3)
        return r["status"] == "gave_up" and len(c.seen) == 3

    def history():
        reply = ("tool_use", text("checking"), call("a", "add", a=1, b=1))
        r, _ = go(reply, end)
        return r["messages"][1]["content"] == list(reply[1:]) and r["messages"][-1]["role"] == "assistant" and len(ask) == 1

    return [
        t("answers parallel calls in one message", parallel),
        t("reports a tool that fails", lambda: failing("boom")),
        t("reports a tool that does not exist", lambda: failing("nope")),
        t("runs an approved letter", lambda: approval(True)),
        t("does not run a declined letter", lambda: approval(False)),
        t("marks a cut-off reply, and runs none of its calls", cut_off),
        t("handles a refusal", lambda: go(("refusal",))[0]["status"] == "refused"),
        t("continues after a pause", paused),
        t("stops at the turn limit", forever),
        t("flags a stop reason it does not know", lambda: go(("something_new", text("?")))[0]["status"] == "error"),
        t("keeps the history intact", history),
    ]


def live():
    import anthropic
    api = anthropic.Anthropic()
    spec = [{"name": "lookup_policy", "description": "Look up one policy by number, format PH-0000. Read-only.",
             "input_schema": {"type": "object", "properties": {"number": {"type": "string"}}, "required": ["number"]}}]
    client = NS(create=lambda messages: api.messages.create(
        model="claude-opus-5-6", max_tokens=16000, tools=spec, messages=messages))
    # Replace this stand-in with your own lookup_policy from stage 1.
    tools = {"lookup_policy": lambda number: {"number": number, "status": "lapsed", "end": "2025-06-14"}}
    r = run_agent(client, tools, [{"role": "user", "content": "Does PH-1002 cover a theft on 3 May 2026?"}], lambda n, i: False)
    print(r["status"], "\n", r["text"])


if __name__ == "__main__":
    if "--live" in sys.argv:
        live()
        sys.exit()
    results = run_checks()
    for name, ok in results:
        print("PASS" if ok else "FAIL", name)
    if all(ok for _, ok in results):
        print("\nAll checks pass. Stage code: HARNESS")
