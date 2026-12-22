"""Compile a reviewed, fixed teaching set to stdout; no inference from user text."""
from html import escape
import sys

from .chinese_site_guard.flags import is_enabled
from .chinese_site_guard.pinyin import Syllable, render_phrase

# E3 handoff: characters, lexical input, gloss, alternative first syllable,
# short cue. The teaching display is derived, not a second pronunciation engine.
PAIRS = (
    ("你好", "ni3 hao3", "hello", "nǐ", "Two third tones together. Give the first one a rise."),
    ("不对", "bu4 dui4", "not correct", "bù", "Before a fourth tone, the negative rises."),
    ("不好", "bu4 hao3", "not good", "bú", "The next tone is third, not fourth. Keep the falling negative."),
    ("一杯", "yi1 bei1", "one cup", "yī", "Before a first tone, the number one falls in this phrase."),
    ("一样", "yi1 yang4", "the same", "yì", "Before a fourth tone, the first syllable rises here."),
    ("很好", "hen3 hao3", "very good", "hěn", "Another pair of third tones. The first one rises."),
)


def lesson():
    if not is_enabled():
        raise ValueError("Tone display disabled; keep the last reviewed page")
    parts = ['''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Mandarin tone pairs",
  "@id": "mandarin-tones.html#page",
  "url": {
    "@id": "mandarin-tones.html"
  },
  "inLanguage": "en",
  "isPartOf": {
    "@type": "WebSite",
    "url": {
      "@id": "./"
    },
    "name": "Simple Chinese: Pinyin & Hanzi"
  },
  "relatedLink": [
      { "@id": "./#tone-lab" },
    {
      "@id": "../simple-japanese-site/study-cards.html#station-pack"
    },
    {
      "@id": "https://dictore.com/#koelens-example"
    }
  ],
  "mainEntity": {
    "@type": "LearningResource",
    "@id": "mandarin-tones.html#lesson",
    "name": "Mandarin tone pairs",
    "url": {
      "@id": "mandarin-tones.html"
    },
    "inLanguage": [
      "en",
      "zh-Hans"
    ],
    "learningResourceType": "Practice exercise",
    "teaches": "Mandarin tone changes"
  }
}
</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mandarin tone changes: six Pinyin pairs | Simple Chinese</title>
<meta name="description" content="Try six Mandarin pairs. Compare dictionary Pinyin with a connected reading for third tones, the number one and the negative.">
<link rel="canonical" href="https://williamjiamin.github.io/simple-chinese-site/mandarin-tones.html">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="mandarin-tones.css">
<script src="tone-cadence.js" defer></script>
<script src="mandarin-tones.js" defer></script>
</head>
<body>
<main>
<a href="./">Simple Chinese</a>
<h1>Which tone starts the pair?</h1>
<p class="tagline">Read both syllables as one group. Pick the first sound, then compare it with the dictionary form.</p>
<p>In a pair of third tones, the first usually rises. Look at the second syllable for a clue. These six examples show one connected reading, not a change in spelling.</p>
<div id="review" hidden><p id="progress" role="status"></p><button type="button" id="again">Reset six pairs</button></div>
<div class="pairs">''']
    for n, (chars, lexical, gloss, distractor, hint) in enumerate(PAIRS):
        pair = [Syllable(c, s) for c, s in zip(chars, lexical.split(), strict=True)]
        if len(pair) != 2:
            raise ValueError("Two syllables required")
        result = render_phrase(pair)
        answer = result["tokens"][0]["spoken"]
        if answer == distractor:
            raise ValueError("Alternatives must differ")
        choices = [answer, distractor] if n in (1, 2, 5) else [distractor, answer]
        buttons = "".join(f'<button type="button" lang="zh-Latn-pinyin">{escape(c)}</button>' for c in choices)
        parts.append(f'''<article aria-labelledby="pair-{n}" data-sound="{escape(answer)}">
<h2 id="pair-{n}"><span lang="zh-Hans">{escape(chars)}</span> {escape(gloss)}</h2>
<p>Dictionary: <span lang="zh-Latn-pinyin">{escape(result["citation"])}</span></p>
<div hidden role="group" aria-labelledby="pair-{n}">{buttons}</div>
<p role="status"></p>
<details><summary>Reading and reason</summary>
<p lang="zh-Latn-pinyin">{escape(result["spoken"])}</p>
<p>{escape(hint)}</p>
</details>
</article>''')
    parts.append('''</div>
<p><a href="#review" id="result-link" hidden>Check your total or start again</a></p>
<p class="sound-links"><a href="./#tone-lab">Mandarin tone lab</a> · Compare the two syllables with <a href="../simple-japanese-site/study-cards.html#station-pack">Japanese object cards</a>. See a word in context: <a href="https://dictore.com/#koelens-example" rel="noreferrer">KoeLens example on Dictore</a>.</p>
<footer><a href="privacy.html">Privacy</a> · <a href="support.html">Support</a></footer>
</main>
</body>
</html>''')
    return ("\n".join(parts) + "\n").encode("utf-8")


if __name__ == "__main__":
    if not is_enabled():
        sys.exit("Tone display disabled; no page emitted")
    sys.stdout.buffer.write(lesson())
