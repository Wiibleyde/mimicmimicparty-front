with open("/tmp/front-protocol-step2.ts.orig", "r") as f:
    content = f.read()

replacements = [
    (
        '    | { type: "next" }\n'
        '    | { type: "lobby_ready"; payload: { ready: boolean } }\n',
        '    | { type: "next" }\n'
        '    | { type: "reveal_player"; payload: { playerId: string } }\n'
        '    | { type: "lobby_ready"; payload: { ready: boolean } }\n',
    ),
    (
        '    | "INVALID_PHASE"\n'
        '    | "INVALID_SESSION"\n',
        '    | "INVALID_PHASE"\n'
        '    | "INVALID_REVEAL_TARGET"\n'
        '    | "INVALID_SESSION"\n',
    ),
]

for old, new in replacements:
    count = content.count(old)
    assert count == 1, f"expected 1 occurrence, got {count} for: {old[:60]!r}"
    content = content.replace(old, new)

with open("src/lib/ws/protocol.ts", "w") as f:
    f.write(content)

print("OK, wrote", len(content), "bytes")
