# Beaume

**Beaume reads a client's case file on the lawyer's own computer and shows every fact copied word for word, with its exhibit and page.
Nothing is made up, and nothing from the file leaves the computer.**

<p align="center">
  <img src="docs/images/demo.png" alt="Beaume demo on a fictitious case file: passages copied from the exhibits on the left, the exhibit page with the passage highlighted on the right" width="900">
</p>

[Live demo](https://mathieuballotma-sketch.github.io/Beaume-/demo/) · [Measured results (French)](preuves/RESULTATS.md) ·
[Version française](README.md)

> Beaume is a research prototype for French lawyers. No lawyer has used it yet. All figures below are internal measurements on
> fully fictitious case files.

## What it does

- Reads every exhibit of a case file (PDF, Word, e-mails), page by page, locally.
- Shows the relevant passages **copied verbatim**, each with its exhibit and page.
- Opens the exhibit page with the passage highlighted.
- Says what it did not read and what the lawyer must still check.
- The lawyer checks and decides. Beaume helps reading; it gives no legal advice.

## Measured results

The table counts the key facts of each fictitious case file that Beaume puts in front of the lawyer, with their exhibit.
Brackets give a 95 % confidence interval.

| Case file | Size | Role | 2 Dec 2026 | 4 Dec 2026 |
|---|---|---|---|---|
| L1 | 41 exhibits, 88 pages | tuning | 32 / 44 | **35 / 44** [65 % ; 89 %] |
| L3 | 35 exhibits, 94 pages | tuning | 21 / 67 | **24 / 67** [25 % ; 48 %] |
| L2 | 33 exhibits, 89 pages | validation | 31 / 78 | **36 / 78** [36 % ; 57 %] (measured 3 Dec) |

- No fact found by the earlier version was lost.
- The intervals overlap, so the gain is not yet demonstrated on any single case file.
- Known weak spots: facts without a date or an amount, table rows, and disagreements between exhibits.

## How it is proven

- **Fictitious files.** All case files are fully fictitious.
- **Sealed answers.** The list of key facts is written by a separate session and sealed with a SHA-256 hash before Beaume's first run.
  The hashes are published.
- **Pre-registered criteria.** Every trial is pre-registered in a hash-chained log.
- **Independent checker.** An independent checker returns numbers only.
- **Limits.** The key facts were written by another AI session, not by a lawyer. The program and the evaluation files stay private,
  so third parties cannot reproduce these measurements yet.

## Contact

Lawyers interested in a pilot, or in a test on a fictitious case file: contact address coming soon. Please send no real case file.

Content published from December 2026: all rights reserved. Versions published up to 29 November 2026 remain under AGPL-3.0 in the
repository history (tag `archive-octobre-2026`).
