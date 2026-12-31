"""Push narration timing into the page."""
import json,re
from pathlib import Path
T=Path(__file__).parent; J=(T/"timing.json").read_text("utf8"); d=json.loads(J)["duration"]
(T.parent/"assets/timing.js").write_text("window.TIMING="+J+";","utf8")
p=T.parent/"index.html"; (p).write_text((T/"index.template.html").read_text("utf8").replace("__DUR__",str(d)),"utf8"); print(d)
