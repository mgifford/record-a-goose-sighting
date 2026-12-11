# Quality fixtures

These files are inputs to `tests/quality/`. They are intentionally excluded
from the repository-wide spelling, Markdown, and link checks so that broken
examples can be tested without failing the project checks.

Run these files through `tests/quality/` or the quality command with an
explicit `--files` argument. Do not treat a failure in this directory as a
documentation defect, and do not include the directory in a repository-wide
documentation sweep.
