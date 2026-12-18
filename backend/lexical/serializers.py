import re
from rest_framework import serializers
from .models import Word


class WordSerializer(serializers.Serializer):
    word = serializers.CharField()
    definition = serializers.CharField(allow_blank=True, default="")
    part_of_speech = serializers.CharField(allow_blank=True, default="")
    phonetic = serializers.CharField(allow_blank=True, allow_null=True, default="")
    synonyms = serializers.ListField(child=serializers.CharField(), allow_null=True, default=list)
    antonyms = serializers.ListField(child=serializers.CharField(), allow_null=True, default=list)
    examples = serializers.ListField(child=serializers.CharField(), allow_null=True, default=list)
    is_saved = serializers.BooleanField(read_only=True)

    def create(self, validated_data):
        return Word.objects.create(**validated_data)


def clean(text):
    if not text:
        return text
    text = text.replace("{bc}", ": ")
    # link-style tokens: keep the first argument -> {sx|reserved|reserved:1|} => reserved
    text = re.sub(r"\{(?:sx|d_link|a_link|i_link|et_link|mat|dxt)\|([^|}]*)[^}]*\}", r"\1", text)
    # everything else ({wi}, {/wi}, {it}, {sc}, {qword}, {ma}, {ds||1||}) => remove
    text = re.sub(r"\{[^}]*\}", "", text)
    
    return text.strip()


def map_vis(vis):
    
    return [
        {
            "text": clean(v["t"]),
            "author": v.get("aq", {}).get("auth"),
        }
        for v in vis
    ]


def map_sense(sense):
    text, examples = None, []
    for kind, content in sense.get("dt", []):
        if kind == "text":
            text = clean(content)
        elif kind == "vis":
            examples = map_vis(content)
    
    return {
        "number": sense.get("sn"),
        "definition": text,
        "examples": examples,
    }


def map_senses(defs):
    senses = []
    for d in defs:
        for group in d.get("sseq", []):
            for kind, content in group:
                if kind == "sense":
                    senses.append(map_sense(content))
                elif kind == "bs":  # binding substitution wraps a sense
                    senses.append(map_sense(content["sense"]))
    
    return senses


def map_synonym_notes(syns):
    out = []
    for s in syns:
        text, examples = "", []
        for kind, content in s.get("pt", []):
            if kind == "text":
                text += content
            elif kind == "vis":
                examples += [clean(v["t"]) for v in content]
        out.append({
            "label": s.get("pl"),
            "explanation": clean(text),
            "examples": examples,
        })
    
    return out


def map_entry(raw):
    meta = raw.get("meta", {})
    hwi = raw.get("hwi", {})
    
    return {
        "id": meta.get("id"),
        "uuid": meta.get("uuid"),
        "source": meta.get("src"),
        "stems": meta.get("stems", []),
        "offensive": meta.get("offensive"),
        "headword": hwi.get("hw", "").replace("*", ""),
        "pronunciations": [
            {
                "spelling": p.get("mw"),
                "audio_id": p.get("sound", {}).get("audio"),
            }
            for p in hwi.get("prs", [])
        ],
        "part_of_speech": raw.get("fl"),
        "senses": map_senses(raw.get("def", [])),
        "short_definitions": raw.get("shortdef", []),
        "derived_words": [
            {"word": u["ure"].replace("*", ""), "part_of_speech": u.get("fl")}
            for u in raw.get("uros", [])
        ],
        "synonym_notes": map_synonym_notes(raw.get("syns", [])),
        "quotes": [
            {
                "text": clean(q["t"]),
                "author": q.get("aq", {}).get("auth"),
                "source": clean(q.get("aq", {}).get("source")),
                "date": q.get("aq", {}).get("aqdate"),
            }
            for q in raw.get("quotes", [])
        ],
        "etymology": " ".join(clean(c) for k, c in raw.get("et", []) if k == "text"),
        "first_known_use": clean(raw.get("date")),
    }

def _map_thesaurus_entry(raw):
    meta = raw.get("meta", {})
    return {
        "id": meta.get("id"),
        "uuid": meta.get("uuid"),
        "source": meta.get("src"),
        "stems": meta.get("stems", []),
        "offensive": meta.get("offensive"),
        "headword": raw.get("hwi", {}).get("hw", "").replace("*", ""),
        "part_of_speech": raw.get("fl"),
        "synonyms": meta.get("syns", []),
        "antonyms": meta.get("ants", []),
        "short_definitions": raw.get("shortdef", []),
    }

def MWSerializer(raw):

    if not raw:
        return {"found": False, "entries": [], "suggestions": []}

    if all(isinstance(item, str) for item in raw):
        return {"found": False, "entries": [], "suggestions": raw}

    entries = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        if item.get("meta", {}).get("src") == "coll_thes":
            entries.append(_map_thesaurus_entry(item))
        else:
            entries.append(map_entry(item))

    return {"found": True, "entries": entries, "suggestions": []}