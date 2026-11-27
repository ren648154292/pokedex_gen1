import base64
import json
import sys

src, sha, msg, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]

with open(src, "rb") as f:
    content = base64.b64encode(f.read()).decode("ascii")

payload = {"message": msg, "content": content, "sha": sha}

with open(out, "w", encoding="utf-8") as f:
    json.dump(payload, f)

print("payload written")
