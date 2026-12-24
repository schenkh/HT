def run_agent(client, tools, messages, approve, max_turns=8):
    messages, said = list(messages), ""
    def finish(status): return {"status": status, "text": said, "messages": messages}
    def run(b):
        try:
            if b.name not in tools: raise KeyError(f"no tool called {b.name}")
            if b.name in NEEDS_APPROVAL and not approve(b.name, b.input): raise PermissionError("a person declined this action")
            return {"type": "tool_result", "tool_use_id": b.id, "content": str(tools[b.name](**b.input))}
        except Exception as e:
            return {"type": "tool_result", "tool_use_id": b.id, "content": f"{type(e).__name__}: {e}", "is_error": True}
    for _ in range(max_turns):
        r = client.create(messages)
        messages.append({"role": "assistant", "content": r.content})
        said = "".join(b.text for b in r.content if b.type == "text")
        if r.stop_reason == "tool_use":
            messages.append({"role": "user", "content": [run(b) for b in r.content if b.type == "tool_use"]})
        elif r.stop_reason != "pause_turn":
            return finish({"end_turn": "done", "max_tokens": "incomplete", "refusal": "refused"}.get(r.stop_reason, "error"))
    return finish("gave_up")
