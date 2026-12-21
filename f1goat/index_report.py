"""Portable index report and CSV. No CDN, external scripts or server."""

import csv
import json
from pathlib import Path

from . import report
from .index import KEYS, WEIGHTS, rank


def csv_export(data, path):
    drivers = {d["ref"]: d for d in data["drivers"]}
    ranks = {k:{ref:i for i,(ref,_) in enumerate(rank(data["drivers"],weights),1)}
             for k,weights in WEIGHTS.items()}
    def number(x):
        return f"{x:.3f}".replace(".",",") if x is not None else ""
    with path.open("x", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream, delimiter=";")
        writer.writerow(["Rang","Coureur","Index","Eerste seizoen","Laatste seizoen",
                         "Race","Kwalificatie","Piektempo","Mindere auto",
                         "Finishes","GP's met kwalificatieduel","GP's met tempo","Finishes mindere auto",
                         "Rang gemeenschappelijke basis","Rang nadruk tempo",
                         "Rang nadruk kwalificatie","Rang nadruk mindere auto","driverRef","Cijfer op 10","GP's met rondetijden"])
        for i,(ref,value) in enumerate(rank(data["drivers"],WEIGHTS["basis"]),1):
            d = drivers[ref]
            parts = [d["parts"][k] for k in KEYS]
            writer.writerow([i,d["name"],number(value),d["seasons"][0][0],d["seasons"][-1][0],
                             *(number(.6*p[0]+.4*p[1]) if p else "" for p in parts),
                             *(d["n"][k] for k in KEYS),
                             *(ranks[k].get(ref) for k in list(WEIGHTS)[1:]),ref,number(value/1000),d["timed_gps"]])


def _safe(data):
    raw = json.dumps(data,ensure_ascii=False,separators=(",",":"),allow_nan=False)
    return raw.replace("&",r"\u0026").replace("<",r"\u003c").replace(">",r"\u003e")


def export(db, data, path: Path):
    # Reuse the standalone race report in an isolated DOM, retaining its styles.
    css = report._PAGE.split("<style>",1)[1].split("</style>",1)[0]
    css = css.replace(":root{",":host{").replace("body{",":host{")
    markup, js = report._PAGE.split("<body>",1)[1].split("<script>",1)
    markup = markup.replace("%%ARCHIVE%%",_safe(report._data(db)))
    js = js.split("</script>",1)[0].replace("document.getElementById","root.getElementById")
    template = Path(__file__).with_name("index_template.htm").read_text(encoding="utf-8")
    page = (template.replace("%%RACE_STYLE%%",css).replace("%%RACE_JS%%",js)
            .replace("%%DATA%%",_safe(data)).replace("%%RACE_BODY%%",markup))
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open("x",encoding="utf-8") as file:
        file.write(page)
