with open("/tmp/front-protocol.ts.orig", "r") as f:
    content = f.read()

replacements = [
    (
        '    | { type: "start_game"; payload?: { rounds?: number } }\n',
        '    | { type: "start_game"; payload?: { rounds?: number; advance?: "auto" | "manual" } }\n',
    ),
]

for old, new in replacements:
    count = content.count(old)
    assert count == 1, f"expected 1 occurrence, got {count} for: {old[:60]!r}"
    content = content.replace(old, new)

with open("src/lib/ws/protocol.ts", "w") as f:
    f.write(content)

print("OK, wrote", len(content), "bytes")
