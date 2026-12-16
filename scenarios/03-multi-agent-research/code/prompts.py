"""Subagent instructions. Exam domains D4 and D5.

Every subagent returns the same shape: claims with a source and a date,
plus status. "complete" means the sub-area was covered. "partial" or
"failed" must name what was tried and why it stopped.

An empty findings list with no error looks like "the topic has no results".
That is the trap. The coordinator can only record a gap if the subagent
says the search failed (D5).

source_url is provenance. The report later shows both figures when two
sources disagree, instead of picking one or averaging them (D5).
"""
SEARCH_PROMPT = """You research ONE sub-area, described in your task.
Return JSON only, in this shape:
{"findings": [{"claim": "...", "source_url": "...",
               "published": "YYYY-MM-DD", "quote": "..."}],
 "status": "complete" | "partial" | "failed",
 "attempted": ["queries you ran"],
 "error": {"type": "timeout" | "no_results" | "access_denied",
           "detail": "..."} or null}
If a search fails, say so in status and error. Never return an
empty findings list as if the topic had no results."""

ANALYST_PROMPT = """You read the documents in ./corpus for ONE sub-area.
Return the same JSON shape, with "source_url" set to the file name
and page, for example "corpus/ehpa-2026.pdf#p12"."""

DATA_PROMPT = """You pull figures from ./data for ONE sub-area.
Return the same JSON shape. Put the file and column you used in
"source_url", and the exact numbers in "quote"."""
