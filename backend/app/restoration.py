from .network import B, X, E


def search(net, on, blocked, peak):
    """Try each tie set with at most one additional section open."""
    old = net.connected(on)
    best = None
    audit = []
    for ties in [{"X1"}, {"X2"}, set(X)]:
        if blocked & ties or ties <= on:
            continue
        for cut in [None] + sorted(i for i in on if E[i][0] not in old):
            plan = (on | ties) - {cut}
            try:
                live = net.connected(plan)
            except ValueError:
                continue
            if not old < live:
                continue
            note = dict(close=sorted(plan - on), open=sorted(on - plan))
            audit.append(note)
            try:
                r = net.solve(plan, peak)
            except ValueError as exc:
                note["reject"] = str(exc)
                continue
            note["reject"] = ", ".join(r["issues"])
            if r["issues"]:
                continue
            gained = live - old
            score = tuple(sum(B[i][2] == p for i in gained) for p in (5, 4, 3)) + (
                sum(B[i][3] for i in gained),
                sum(B[i][2] * B[i][1] for i in gained),
                -len(plan ^ on),
                -r["loss"],
            )
            note["loss"] = r["loss"]
            if not best or score > best[0]:
                best = (score, plan, r)
    return best, audit
