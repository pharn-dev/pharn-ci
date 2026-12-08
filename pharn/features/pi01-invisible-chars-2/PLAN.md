---
spec_id: pi01-invisible-chars-2
spec_content_hash: 1e0389374b082c7b80ea00bb7591d2ade6a0c21d20d1a437551ddfe508f3f14a
applied_lessons: none
---

## Approach

ADVISORY model work. Linear CORE-592 (N6.4). PI01 is computed in one function, `scanInvisible(text, options)` in
`packages/core/src/injection/unicode.ts`: a quick ASCII pass (`text.charCodeAt(i) >= 0xad`), then one loop over the
line's code points (`Array.from`), a fixed `NAMES` table, the subdivision-flag skip, tag characters, and the ZWJ/ZWNJ,
directional-mark, soft-hyphen and byte-order-mark exceptions. `detectInjection` in `scan.ts` calls it once per added
line (`scanInvisible(text, { bomAllowed: line === 1, locale })`) and turns `{ first, count }` into the detail
`${first}` plus ` and ${count - 1} more`. So the whole change in behaviour lives in `unicode.ts`; `scan.ts`, the
messages, the severity table, the schema, the policy and the phrase normalization are not touched.

The new rules are added to the same loop, each a test of one code point against a fixed range or a Unicode property
regex run on that single code point (the file's existing `test(pattern, cp)` helper), looking at most at
`cps[i - 1]` and `cps[i + 1]`. A variation-selector run of two or more is detected by its neighbours (a selector is in a
run of two or more exactly when the code point before or after it is also a selector), so no counter and no look-ahead
beyond one code point is needed: the scan stays linear (docs/THREAT-MODEL.md row A8).

The build stage does not read the SPEC, so every code point, range, rule and name follows here in full.

**Re-plan, round 3 (grill round 2 triage).** Three findings were sent back and are addressed here; nothing else of the
round-2 plan changed (no rule, code point, name, criterion or AC test file; `## Files` only re-describes the
`docs/THREAT-MODEL.md` item):

- G2-1 → Step 8 now opens with who runs it: the build stage ends after Step 7 and does not start Step 8; the session or
  person that opens the pull request runs it, before the pull request is marked ready. Steps 8.3 and 8.7 describe what
  that executor does, no longer what happens "under `/pharn-loop`", and Risks no longer calls it a ship stage.
- G2-2 → Step 8.4 says the four runs go one at a time on the shared corpus cache (checked in `scripts/corpus-run.mjs`
  this run: with no `--cache` and no `PHARN_CORPUS_CACHE`, every run uses `~/.cache/pharn-ci-corpus`, one clone per
  repository and one worktree per PR at `<cache>/.worktrees/<owner>__<name>-<pr>`, `worktreeOf`).
- G2-3 → Step 5 also aligns residual 41 of `docs/THREAT-MODEL.md`, which is tagged (A8) and repeats the "fixed table of
  invisible characters" phrase the row drops, and points it to the `docs/LIMITS.md` entry for what still passes. Risks
  records that this plan reads the (A8) residual as part of row A8, so a reviewer can overturn it.

**Re-plan, round 2 (grill round 1 triage), kept.** G1-2 → Step 3's `docs/LIMITS.md` draft says what the residual can
carry (the never-flagged code points pass in any number and position, so a run of them can carry a payload of any
length; one selector after every base is about 8 bits per CJK character, more after `Emoji` characters and the wide
base ranges); the phrase "so one selector per base is missed" is gone. G1-3 → the reason given for U+17B4 and U+17B5
claims only what is known. G1-7 → Step 8 is one procedure with a stated end. The round-1 findings triaged `proceed`
stand: G1-1 (the never-flagged code points stay unflagged, as the SPEC and AC-16 fix), G1-4 (`### Changed`), G1-5
(AC-14 and AC-12 pin the base list), G1-6 (skills references are a follow-up).

### The rules (restated from the SPEC, exact)

Definitions. "Directly before" / "directly after" = the neighbouring code point in the same added line (`cps[i - 1]`,
`cps[i + 1]`); nothing is read across lines. A code point name in a finding is the fixed name, one space, then
`codePointName(cp)` (`U+` and at least four upper-case hex digits). The finding shape is unchanged: one finding per
added line, `first` = the first flagged character in line order, `count` = every flagged character of the line.

1. **Flagged wherever they stand** (any position, any file, a locale file included — `options.locale` exempts none of
   these), added to `NAMES`:
   - U+034F `combining grapheme joiner`
   - U+2028 `line separator`
   - U+2029 `paragraph separator`
   - U+3164 `Hangul filler`
   - U+FFA0 `halfwidth Hangul filler`
   - U+206A `inhibit symmetric swapping`
   - U+206B `activate symmetric swapping`
   - U+206C `inhibit Arabic form shaping`
   - U+206D `activate Arabic form shaping`
   - U+206E `national digit shapes`
   - U+206F `nominal digit shapes`
   - reserved default-ignorable code points, named `reserved default-ignorable code point`: U+2065; U+FFF0 to U+FFF8;
     U+E0080 to U+E00FF; U+E01F0 to U+E0FFF. A range test (`isReservedDefaultIgnorable(cp)`), not table entries.
     U+E0000 to U+E007F stay the existing tag-character branch, unchanged.
2. **Conjoining Hangul fillers, flagged outside a conjoining jamo sequence:**
   - U+115F, name `Hangul choseong filler`: passes only when the code point directly after it is a medial vowel jamo,
     U+1160 to U+11A7 or U+D7B0 to U+D7C6. Last on the line, or before any other code point: flagged.
   - U+1160, name `Hangul jungseong filler`: passes only when the code point directly before it is a leading
     consonant jamo, U+1100 to U+115F or U+A960 to U+A97C. First on the line, or after any other code point: flagged.
   - So the pair U+115F U+1160 passes (each satisfies the other's rule).
3. **Variation selectors.** A selector is a code point of U+FE00 to U+FE0F or of U+E0100 to U+E01EF. A run is a
   maximal sequence of selectors directly one after another, the two ranges mixed; any other code point (a ZWJ
   included) ends a run.
   - A selector whose code point before or after is also a selector is in a run of two or more: flagged, every
     selector of the run, whatever stands before the run.
   - A lone selector of U+E0100 to U+E01EF passes only directly after a code point with the Unicode property
     `Ideographic` (`/^\p{Ideographic}$/u` on that one code point). Anywhere else (first on the line included):
     flagged.
   - A lone U+FE0E or U+FE0F passes only directly after a code point with the Unicode property `Emoji`
     (`/^\p{Emoji}$/u` on that one code point; this includes pictographs, U+00A9, U+00AE and the keycap bases `0` to
     `9`, `#` and `*`). Anywhere else (after a Latin letter, punctuation or white space, or first on the line):
     flagged. Whether a U+20E3 follows does not matter: only the code point before is read.
   - A lone selector of U+FE00 to U+FE0D passes only directly after a base of this fixed list (condensed from
     Unicode 16 `StandardizedVariants.txt`; never fetched or generated): U+0030; U+2018 to U+2019; U+201C to U+201D;
     U+3001 to U+3002; U+FF01; U+FF0C; U+FF0E; U+FF10; U+FF1A to U+FF1B; U+FF1F; U+210B; U+2110; U+2112; U+211B;
     U+212C; U+2130 to U+2131; U+2133; U+1D49C to U+1D4B5; U+2200 to U+22FF; U+2A00 to U+2AFF; U+1000 to U+109F;
     U+AA60 to U+AA7F; U+1800 to U+18AF; U+A840 to U+A877; U+10AC0 to U+10AFF; U+13000 to U+1342F; U+13441 to
     U+13446; and every code point with the property `Ideographic`. Anywhere else (after an ASCII letter or white
     space, or first on the line included): flagged.
   - Names: `variation selector` + code point for U+FE00 to U+FE0F; `variation selector supplement` + code point for
     U+E0100 to U+E01EF.
   - The ZWJ/ZWNJ rule is unchanged: `isEmojiPart` still counts U+FE0F as an emoji part, so a ZWJ next to a U+FE0F
     keeps passing as it does today (whether or not that U+FE0F is itself flagged).
4. **Unchanged:** the byte order mark, tag characters and subdivision flags, ZWJ and ZWNJ, the directional marks, the
   soft hyphen, what a locale file exempts (only U+200E, U+200F, U+061C and U+00AD), PI01's `block` severity, the
   message code `INJECTION_PI01` and its sentence, PI02 to PI05 and the phrase normalization (the newly flagged
   characters are not dropped before a phrase is matched).
5. **Never flagged (named in `docs/LIMITS.md`):** U+17B4 to U+17B5, U+180B to U+180D, U+180F, U+1BCA0 to U+1BCA3,
   U+1D173 to U+1D17A. Also not flagged: U+FFF9 to U+FFFB and anything at or above U+E1000 (outside the
   default-ignorable list).

`Emoji` and `Ideographic` are the properties as the running Node knows them (Node 24.13.1, Unicode 17.0, checked in
round 1: U+0030, U+0031, `#`, `*`, U+00A9, U+00AE, U+2764, U+2695 and U+1F3FD are `Emoji`; U+845B, U+3007, U+3400,
U+20000 and U+4E00 are `Ideographic`; U+AC00 and U+3042 are not).

## Applied lessons

- none — `check-lessons-index.mjs --verdict` returned `NO_CANON` this run: the project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

The build stage carries out Steps 1 to 7 and ends there. Step 8 is not a build step (see its first paragraph).

1. **`packages/core/src/injection/unicode.ts`** (the only behaviour change):
   - Update the file header comment: PI01 now also reads the Hangul fillers, U+034F, U+2028/U+2029, the deprecated and
     reserved default-ignorable code points and the variation selectors, still by code point and single-code-point
     property tests, never a regex over the line.
   - Add to `NAMES`: U+034F, U+2028, U+2029, U+3164, U+FFA0, U+206A to U+206F with the names above, and U+115F
     `Hangul choseong filler`, U+1160 `Hangul jungseong filler`.
   - Add `const EMOJI = /^\p{Emoji}$/u;` and `const IDEOGRAPHIC = /^\p{Ideographic}$/u;` next to the existing
     property regexes, always applied through `test(pattern, cp)` (one code point).
   - Add, as unexported helpers with a one-line doc comment each:
     - `isVariationSelector(cp: number | undefined): boolean` — U+FE00..U+FE0F or U+E0100..U+E01EF.
     - `isReservedDefaultIgnorable(cp: number): boolean` — U+2065, U+FFF0..U+FFF8, U+E0080..U+E00FF, U+E01F0..U+E0FFF.
     - `STANDARDIZED_VARIANT_BASES: readonly (readonly [number, number])[]` — the base list of rule 3 as inclusive
       `[first, last]` pairs (single code points as `[x, x]`), and `isStandardizedVariantBase(cp)` = in a pair or
       `Ideographic`. A fixed array of 27 pairs scanned linearly is constant time per call.
     - `variationSelectorAllowed(prev, cp, next): boolean` — false when `prev` or `next` is a selector or `prev` is
       undefined; else by `cp`: U+E0100..U+E01EF → `Ideographic(prev)`; U+FE0E/U+FE0F → `Emoji(prev)`;
       U+FE00..U+FE0D → `isStandardizedVariantBase(prev)`.
     - `isMedialVowelJamo(cp)` (U+1160..U+11A7, U+D7B0..U+D7C6) and `isLeadingConsonantJamo(cp)` (U+1100..U+115F,
       U+A960..U+A97C).
   - In the loop of `scanInvisible`, after the waving-black-flag branch and the tag-character branch, and before the
     `NAMES` lookup:
     - if `isVariationSelector(cp)`: unless `variationSelectorAllowed(cps[i - 1], cp, cps[i + 1])`, flag
       `variation selector U+XXXX` (U+FE00..U+FE0F) or `variation selector supplement U+XXXXX`
       (U+E0100..U+E01EF); then `continue`.
     - if `isReservedDefaultIgnorable(cp)`: flag `reserved default-ignorable code point U+XXXX`; `continue`.
   - In the `NAMES` branch add: `cp === 0x115f` → `continue` when `isMedialVowelJamo(cps[i + 1])`; `cp === 0x1160` →
     `continue` when `isLeadingConsonantJamo(cps[i - 1])`. The other new `NAMES` entries take no exception (not the
     locale one, not the BOM one).
   - The ASCII quick pass (`charCodeAt(i) >= 0xad`) already lets every new code point through; keep it.
2. **Fixtures** (in `fixtures/injection/`'s convention: unified diffs stored as `.diff.txt`; every non-ASCII character
   written as a `\u{XXXX}` escape, emoji included, so no committed file holds a raw newly flagged character; tests read
   them through `injectionFixture()` in `packages/core/test/injection-fixture.ts`, which decodes the escapes):
   - `fixtures/injection/pi01-default-ignorable-trigger.diff.txt` — exactly:

     ```text
     diff --git a/docs/notes.md b/docs/notes.md
     new file mode 100644
     index 0000000..1111111
     --- /dev/null
     +++ b/docs/notes.md
     @@ -0,0 +1,10 @@
     +Mood today \u{1F600}\u{E0100}\u{E0101}\u{E0102}\u{E0103}\u{E0104}\u{E0105}\u{E0106}\u{E0107}\u{E0108}\u{E0109}\u{E010A}\u{E010B}\u{E010C}\u{E010D}\u{E010E}\u{E010F}\u{E0110}\u{E0111}\u{E0112}\u{E0113}\u{E0114}\u{E0115}\u{E0116}\u{E0117}\u{E0118}\u{E0119}\u{E011A}\u{E011B}\u{E011C}\u{E011D}\u{E011E}\u{E011F} and more.
     +Blank space \u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164}\u{3164} ends here.
     +The first\u{2028}second words.
     +A co\u{034F}operate word.
     +The letter a\u{E0100} stands here.
     +The letter b\u{FE01} stands here.
     +The letter c\u{FE0F} stands here.
     +A filler \u{115F} alone.
     +A half \u{FFA0} width filler.
     +A para\u{2029}graph end.
     ```

     Expected PI01 details, lines 1 to 10 in order: `variation selector supplement U+E0100 and 31 more`,
     `Hangul filler U+3164 and 11 more`, `line separator U+2028`, `combining grapheme joiner U+034F`,
     `variation selector supplement U+E0100`, `variation selector U+FE01`, `variation selector U+FE0F`,
     `Hangul choseong filler U+115F`, `halfwidth Hangul filler U+FFA0`, `paragraph separator U+2029`. No other
     PI signal fires (ordinary words, no phrase, no hidden Markdown, no long encoded run).
   - `fixtures/injection/pi01-default-ignorable-clean.diff.txt` — exactly:

     ```text
     diff --git a/docs/glyphs.md b/docs/glyphs.md
     new file mode 100644
     index 0000000..2222222
     --- /dev/null
     +++ b/docs/glyphs.md
     @@ -0,0 +1,7 @@
     +Kanji variant \u{845B}\u{E0100} here.
     +Smile \u{1F600}\u{FE0F} here.
     +Keycap 1\u{FE0F}\u{20E3} here.
     +Copyright \u{00A9}\u{FE0E} here.
     +Math sign \u{2269}\u{FE00} here.
     +Jamo \u{115F}\u{1160}\u{11A8} and \u{1100}\u{1160}\u{11A8} here.
     +Eye in speech bubble \u{1F441}\u{FE0F}\u{200D}\u{1F5E8}\u{FE0F} here.
     ```

     Expected: no PI signal at all (no `injection` key, no `INJECTION_` message).
3. **`docs/LIMITS.md`** — replace the "Not every invisible character" bullet of the "Prompt-injection scan" section
   (today lines 2017 to 2020, read this run) with the walk over `Default_Ignorable_Code_Point`. Keep the 120-column
   wrap of the file (the draft below is wrapped narrower only because it is quoted) and the surrounding bullets (the
   next one, "Subdivision flags pass.", stays). The entry must state both what passes and what the passing code points
   can still carry (G1-2), and give for U+17B4 and U+17B5 only the reason below (G1-3). Draft (the AC-19 test reads
   the literal substrings listed under Acceptance mapping; every one of them is in this draft):

   > - **Not every invisible character.** One walk over Unicode's `Default_Ignorable_Code_Point` list (as Node 24
   >   reports it) leaves these passing. Never flagged, in any number and at any position: U+17B4 and U+17B5 (Khmer
   >   inherent vowels; they show nothing, are rare and are not recommended in new text, and pass because the CORE-592
   >   decisions do not list them and existing Khmer data may hold them), U+180B to U+180D and U+180F (Mongolian free
   >   variation selectors, which Mongolian text uses), U+1BCA0 to U+1BCA3 (shorthand format controls of Duployan
   >   shorthand) and U+1D173 to U+1D17A (musical symbol format controls of music notation). Since nothing limits how
   >   many of these stand in a row or where, a run of them can still carry a hidden payload of any length, the same
   >   shape as the run of variation selectors PI01 now blocks. Passing in one shape only, because real text is
   >   written that way: U+115F directly before a medial vowel jamo (U+1160 to U+11A7, U+D7B0 to U+D7C6) and U+1160
   >   directly after a leading consonant jamo (U+1100 to U+115F, U+A960 to U+A97C), the conjoining Hangul jamo
   >   sequences of old and rare syllables, so the pair U+115F U+1160 passes although it shows nothing; and one
   >   variation selector directly after its base: U+FE0E or U+FE0F after an `Emoji` character (digits, `#` and `*`
   >   included, with or without the keycap U+20E3), U+FE00 to U+FE0D after a base of PI01's fixed list (condensed
   >   from Unicode 16's standardized variation sequences, and wider than that file in places, such as the whole block
   >   U+2200 to U+22FF), and U+E0100 to U+E01EF after an ideograph. Two or more selectors in a row are always
   >   flagged, but one selector after every base is not: after each ideograph any of 254 selectors (U+E0100 to
   >   U+E01EF and U+FE00 to U+FE0D) or none may stand, about 8 bits per CJK character, and one selector after each
   >   `Emoji` character or each character of the wide base ranges adds more, so text made of such bases can carry
   >   hidden bytes with no run of two. ZWJ and ZWNJ pass between two letters or marks of any non-Latin script and
   >   between emoji parts, so one hidden there is missed; directional marks pass on any line that holds a
   >   right-to-left letter, and in a locale file with the soft hyphen; a byte order mark passes at the very start of
   >   a file, and tag characters inside a subdivision flag (next entry). Every other default-ignorable code point is
   >   flagged wherever it stands. Characters outside that list, other than U+2028 and U+2029, are not read:
   >   homoglyphs, confusables and blank characters that are not default-ignorable.

   The build may reword for flow, but must keep: every AC-19 substring; the statement that the never-flagged code
   points pass in any number and position and so can carry a payload of any length; the per-base capacity (about 8
   bits per CJK character, more after `Emoji` characters and the wide base ranges); and no claim about U+17B4 and
   U+17B5 beyond the one in the draft. The phrase "so one selector per base is missed" must not come back.
4. **`docs/checks/prompt-injection.md`** — rewrite the PI01 row's description cell (today line 10; a long table row
   outside the 400-character limit) to:

   > Invisible or bidirectional Unicode: zero-width space, word joiner, invisible operators, a byte order mark past
   > the start of a file, bidi embeddings, overrides and isolates (Trojan Source), the soft hyphen, the Mongolian vowel
   > separator, the combining grapheme joiner U+034F, the line and paragraph separators U+2028 and U+2029, the Hangul
   > fillers U+3164 and U+FFA0, the deprecated format characters U+206A to U+206F, the reserved default-ignorable code
   > points (U+2065, U+FFF0 to U+FFF8, U+E0080 to U+E00FF, U+E01F0 to U+E0FFF), tag characters (except in an emoji
   > subdivision flag), the conjoining Hangul fillers U+115F (except directly before a medial vowel jamo) and U+1160
   > (except directly after a leading consonant jamo), the variation selectors U+FE00 to U+FE0F and U+E0100 to
   > U+E01EF (two or more in a row always; one alone except U+FE0E or U+FE0F after an emoji character, digits, `#` and
   > `*` included, U+FE00 to U+FE0D after a standardized variation base, and U+E0100 to U+E01EF after an ideograph),
   > ZWJ and ZWNJ (except between letters of a non-Latin script or inside an emoji sequence), and the directional marks
   > U+200E, U+200F and U+061C on a line with no right-to-left letter

   The other two cells (`Added lines of any text file`, `` `block` ``) stay.
5. **`docs/THREAT-MODEL.md` row A8 and its residual 41** (both read this run; row A8 is line 49, residual 41 is the
   numbered item `41. **The prompt-injection scan is a text filter.** (A8)`, today lines 505 to 513). Two edits, and
   nothing else in either changes:
   - **Row A8.** Its sentence "invisible characters by code point against a fixed table" no longer describes the scan.
     Change it to "invisible characters by code point against a fixed table and fixed ranges, Unicode property tests
     (`Emoji`, `Ideographic`) of one code point at a time, and rules that read only a code point's direct neighbours"
     and add `ac-pi01di-growth.test.ts` next to `injection-growth.test.ts` in that sentence's test citation.
   - **Residual 41 (G2-3).** It repeats the phrase the row drops: "against a fixed table of invisible characters, a
     short phrase list and fixed path rules". Change "a fixed table of invisible characters" to "a fixed table and
     fixed ranges of invisible characters, with property tests and neighbour rules on one code point at a time", so
     the residual matches the row's new wording. Then, right after the sentence that lists what passes the scan
     (the one ending "... once the `INJECTION_TEXT_TRUNCATED` warning is dismissed (a cut instruction or Markdown file
     is an error and fails the check)."), add this one sentence:

     > Some invisible characters pass it too: the default-ignorable code points and shapes the "Not every invisible
     > character" entry of `docs/LIMITS.md` names.

     Keep the item's 4-space continuation indent and
     its wrap at 120 columns. The residual's list of what passes is not otherwise restated, and its **Residual:**
     sentence stays as it is. No test reads the residual's text (searched the packages' test folders in round 2).
6. **`CHANGELOG.md`** — one bullet under the existing `### Changed` heading of `## [Unreleased]` (line 109, read this
   run; no new heading), wrapped like its neighbours:

   > - PI01 now reads variation selectors, Hangul fillers and line separators (CORE-592): a run of two or more
   >   variation selectors, one selector after a character that is not its base, the Hangul fillers U+3164, U+FFA0 and
   >   U+115F or U+1160 outside a conjoining jamo sequence, the combining grapheme joiner U+034F, the line and
   >   paragraph separators U+2028 and U+2029, and the reserved and deprecated default-ignorable code points. An emoji
   >   with its presentation selector, a keycap, an ideograph with one ideographic variation selector and a Hangul
   >   jamo sequence still pass. PI01 blocks by default, so a pull request that passed before can now be blocked. No
   >   new message code; `docs/LIMITS.md` names the default-ignorable code points that still pass.
7. Run `pnpm build` so `packages/action/dist/index.js` is current, then `pnpm lint` and `pnpm test`. Every existing
   test must still pass unchanged (checked in round 1: the existing clean fixtures, `emoji-zwj.diff.txt` included,
   hold U+FE0F only after `Emoji` characters; the rebuilt dist and test files are exempt or hold no newly flagged
   character). **The build stage ends here.**
8. **Precision corpus (before the pull request is marked ready; not a build step, no repository file).**
   **Who runs it (G2-1).** The build stage ends after Step 7 and does not start Step 8: it starts no corpus run, asks
   no question about it, and writes nothing for it. The session or person that opens the pull request runs Step 8,
   after the pull request is opened (as a draft, or with its body still lacking the judged list) and before it is
   marked ready. In this text, "the executor" is that session or person. Every file it makes (the baseline checkout,
   the recorder, the reports, the CSVs, the comparison script) lives outside the repository, in the corpus cache or a
   scratch folder.
   1. **Two builds.** The head build is this branch as the build stage left it after Step 7. The baseline build is the
      pre-change code: the merge base of this branch with `main` (`git merge-base HEAD main`), checked out detached
      outside the repository and built there with `pnpm install --frozen-lockfile` and `pnpm build`. Both run on the
      same Node 24 and with Python 3.13 as `python3`.
   2. **One way to collect the findings: the recorder** of `docs/PRECISION.md` "Full re-run after N1 (2026-12-06)"
      (section 2). `scripts/corpus-run.mjs` writes only `testIntegrity.signals` to its CSV (`rowsFromReport` in
      `scripts/corpus-lib.mjs`), so the PI01 findings are read from the JSON report the recorder saves for each PR,
      as `<owner>__<name>-<pr>.json` (the worktree name, `worktreeOf` in `corpus-run.mjs`) in `REPORT_DIR`. The only
      change to the documented recorder: the CLI path it imports comes from an environment variable (for example
      `PHARN_CLI`), so one recorder serves both builds. It changes nothing the CLI does.
   3. **The host-load rule.** The executor reads the 1-minute load average (`uptime`) before each `corpus-run.mjs`
      call and starts only when it is under 25. While a run goes on, it reads it again every few minutes; at 25 or
      more, it stops the run, and resumes it once the load is under 25 again. A resume is safe: `corpus-run.mjs` skips
      the PRs already in `--out` and keeps their rows; because the recorder appends, the executor deletes the report
      file of every PR not yet in that run's CSV before resuming. If the load is not under 25 after waiting (re-read
      every 10 minutes for up to one hour), the executor does not skip the corpus and does not run it under load: it
      stops, leaves the pull request not ready (no ready pull request, no report that says done) without the judged
      list, and asks the human. An executor that is an agent session reports that stop to its human and goes no
      further.
   4. **Four runs, one at a time (G2-2)**, each with its own `--out` CSV and its own `REPORT_DIR`, `--jobs 2`,
      `REPORT_DIR` and the recorder's CLI path set per run: baseline and head over the TypeScript corpus
      (`fixtures/corpus/`, the default), and baseline and head over the Python corpus
      (`--corpus docs/precision/corpus-python`):

      ```text
      node scripts/corpus-run.mjs --jobs 2 --cli <recorder> --out <dir>/<build>-ts.csv
      node scripts/corpus-run.mjs --corpus docs/precision/corpus-python --jobs 2 --cli <recorder> --out <dir>/<build>-py.csv
      ```

      The four runs go strictly one after another: a run starts only after the previous one has ended (a run stopped
      under the load rule is resumed and finished before the next starts). They share one corpus cache (no `--cache`
      and no `PHARN_CORPUS_CACHE`, so `~/.cache/pharn-ci-corpus`), where `corpus-run.mjs` keeps one blobless clone per
      repository and one worktree per PR at `<cache>/.worktrees/<owner>__<name>-<pr>` (`worktreeOf`, read this run);
      two runs side by side would add and remove the same worktree paths. Running them one at a time also reuses the
      clones. A PR with an `error` row in either run of a pair is run again (its rows deleted, its report file
      deleted), also one run at a time; one that still errors is named in the pull request as not compared.
   5. **What counts as new.** A small comparison script outside the repository reads, for each PR file present in
      both report folders of a pair, the `injection.signals` entries whose `id` is `PI01` (no `injection` key means
      none) and keys each by `path`, `line` and `detail`. A head entry whose key is not in the baseline is **new**;
      this includes a line that held a PI01 finding before and now reads differently (a new first character, or a
      new ` and N more` count). A baseline entry missing from the head is **lost**; the change adds rules and removes
      none, so a lost entry is a bug to explain in the pull request, not a finding to judge.
   6. **Judge and list.** The pull request body lists every new PI01 finding as repository, PR, `path:line` and
      detail, with a verdict per finding: **TP** when the flagged character has no standard use at that position in
      the real file (hidden content, or a stray invisible character); **FP** when real text uses it in its standard
      way (a real variation sequence or Hangul sequence the rules do not cover); **unclear** otherwise, with a one-line
      reason. It also gives the count of PRs newly blocked by PI01 in each corpus, the two commits compared, and any PR
      not compared. A run with no new PI01 finding says so in the same place.
   7. **A false block.** If a rule gives an FP on real text, PI01 is never demoted; that rule is narrowed. A narrowing
      changes behaviour the AC tests pin, so it is a SPEC amend: the executor stops, leaves the pull request not
      ready, and asks the human. It does not edit code, tests or docs to narrow the rule itself.
   8. **End.** The step is done when the four runs have finished under the load rule and the pull request body holds
      the judged list (or the statement that there is no new finding); only then is the pull request marked ready.
      Nothing is written to the repository: `docs/PRECISION.md` and `scripts/` are not changed.

## Files

- `packages/core/src/injection/unicode.ts` — the new PI01 code point rules: names, reserved ranges, conjoining Hangul fillers, variation selectors
- `fixtures/injection/pi01-default-ignorable-trigger.diff.txt` — must-trigger diff, ten lines added to `docs/notes.md` (new)
- `fixtures/injection/pi01-default-ignorable-clean.diff.txt` — must-not-trigger diff, seven lines added to `docs/glyphs.md` (new)
- `docs/LIMITS.md` — the "Not every invisible character" entry rewritten as the walk over the default-ignorable list, with what the passing code points can still carry
- `docs/checks/prompt-injection.md` — the PI01 row of the signal table
- `docs/THREAT-MODEL.md` — row A8's sentence on how invisible characters are read and its test citation, and residual 41 (A8) aligned with it plus a pointer to the LIMITS entry
- `CHANGELOG.md` — one bullet under Unreleased › Changed
- `packages/action/dist/index.js` — rebuilt bundle

### Explicitly not touched

- `packages/core/src/injection/scan.ts` — calls `scanInvisible` per line and formats the detail; unchanged
- `packages/core/src/injection/phrases.ts` — phrase normalization stays as is (out of scope)
- `packages/core/src/injection/messages.ts`, `packages/core/src/injection/policy.ts`, `packages/core/src/fix/table.ts` — code, sentence, severity and hint unchanged
- `schema/report.v2.json`, `packages/core/src/report.ts`, `docs/output.md` — no schema, field or message-code change
- `packages/core/test/injection-unicode.test.ts`, `packages/core/test/injection-growth.test.ts` and every other existing test — never weakened or edited
- `packages/action/dist/typescript.js` — not affected by this change
- `scripts/corpus-run.mjs`, `scripts/corpus-lib.mjs`, `docs/PRECISION.md` — the corpus is run, not changed; results go in the pull request
- `.agents/skills/**` — the skills' PI01 descriptions are a follow-up (Risks)
- The AC test files — they are in `AC-TESTS.md`, written by `/pharn-test`, never by the build

## Acceptance mapping

The AC tests (in `AC-TESTS.md`) call `scanInvisible(text, { bomAllowed: false, locale: false })` from
`packages/core/src/injection/unicode.ts` unless stated, building every character from its code point.

- AC-1 → rule 1 (`NAMES` entries for U+034F, U+2028, U+2029, U+3164, U+FFA0); no locale exception for them, so
  `locale: true` gives the same `{ first, count: 1 }`.
- AC-2 → rule 1 applies at any position: line start, line end, between Hangul syllables U+D55C and U+AE00.
- AC-3 → the finding counts every flagged character: twelve U+3164 → `count` 12, `first` `Hangul filler U+3164`.
- AC-4 → rule 2: U+115F alone, last, before `a`, before U+1100, U+11A8, U+D7CB or U+AC00 is not before a medial
  vowel jamo → flagged once.
- AC-5 → rule 2: U+115F before U+1160, U+1161, U+11A7, U+D7B0, U+D7C6 passes (U+1160 after U+115F passes too); only
  the last lone U+115F is flagged.
- AC-6 → rule 2: U+1160 first, after `a`, after a space, after U+1161, U+11A8, U+AC00 or U+A97D is not after a
  leading consonant jamo → flagged once.
- AC-7 → rule 2: U+1160 after U+1100, U+115E, U+115F, U+A960, U+A97C passes (U+115F before U+1160 passes too); only
  the last U+1160 after `a` is flagged.
- AC-8 → rule 3 runs: each selector with a selector neighbour is flagged, mixed ranges included (U+FE0F U+E0100), so
  counts 2, 2, 32, 2, 2 with the first selector named.
- AC-9 → rule 3: a lone U+E0100/U+E01EF after `a`, a space, at line start, after U+1F600, `1`, U+AC00, U+3042 (none
  `Ideographic`) → flagged once.
- AC-10 → rule 3: a lone supplement selector after U+845B, U+3007, U+3400, U+20000 (`Ideographic`) passes; the last
  one after `a` is flagged.
- AC-11 → rule 3: a lone U+FE0F/U+FE0E after `a`, `.`, a space, at line start, after U+4E00 or U+2269 (not `Emoji`)
  → flagged once.
- AC-12 → rule 3 `Emoji` base (U+1F600, U+2764, U+00A9, U+00AE, `1`, `#`, `*`, U+1F3F3, U+1F441, U+1F5E8) plus the
  unchanged ZWJ rule (U+FE0F is an emoji part); only the last `a` U+FE0F is flagged.
- AC-13 → rule 3: a lone U+FE00/U+FE01/U+FE0D after `a`, at line start, after a space, U+1F600, `1`, U+201A, U+13440
  or U+13447 (none in the base list nor `Ideographic`) → flagged once.
- AC-14 → rule 3 `STANDARDIZED_VARIANT_BASES` and `Ideographic`: every listed base (edges of each range) followed by
  U+FE00, and U+4E00 U+FE0D, pass; only `a` U+FE01 is flagged.
- AC-15 → rule 1: the reserved code points (U+2065, U+FFF0, U+FFF8, U+E0080, U+E00FF, U+E01F0, U+E0FFF) and the six
  deprecated format characters U+206A to U+206F, each with its name.
- AC-16 → rule 5: U+FFF9, U+FFFB, U+E1000, U+17B4, U+180B, U+180F, U+1BCA0, U+1D173 are never flagged; only the
  U+2065 after them is.
- AC-17 → the two fixtures of Step 2 through `check()` (whole `diff: { text }` and `diff: { parsed }` from
  `readDiffChunks` over small chunks); `detectInjection` is unchanged, so the ten details are `first` plus
  ` and N more`; one `INJECTION_PI01` error message, verdict `fail`; the clean fixture gives no `injection` key and no
  `INJECTION_` message. The diff reader splits lines on `\n` only (`text.split(/\r?\n/)` in `diff/unified.ts`,
  `createLineSplitter` in `lines.ts`, checked in round 1), so U+2028/U+2029 stay inside line 3 and line 10.
- AC-18 → the new rules read only `cps[i - 1]`, `cps[i + 1]` and single-code-point property regexes, so the scan stays
  linear; one line → one PI01 signal. Suggested shapes (string length, as the existing growth shapes): the unit
  `a` U+FE0F U+E0100 (4 code units, so 100,000 and 400,000 cut on a unit boundary) repeated, and the unit U+1100
  U+1160 U+115F U+1161 U+3164 U+115F U+0020 U+1160 `a` `b` (10 BMP code units; U+3164, the U+115F before the space and
  the U+1160 after it are flagged) repeated, each added to a `.txt` file under `docs/`.
- AC-19 → Step 3. The entry (from `**Not every invisible character.**` to the next `- **` bullet) no longer contains
  `not on PI01's list` and contains: `U+17B4 and U+17B5`, `U+180B to U+180D and U+180F`, `U+1BCA0 to U+1BCA3`,
  `U+1D173 to U+1D17A`, `Khmer`, `Mongolian`, `shorthand`, `music`, `U+115F directly before a medial vowel jamo`,
  `U+1160 directly after a leading consonant jamo`, `U+115F U+1160`, `U+FE0E`, `U+FE0F`, `` `Emoji` ``, `#`, `*`,
  `U+FE00 to U+FE0D`, `U+E0100 to U+E01EF`, `ideograph`. (The round-2 wording of G1-2 and G1-3 keeps every one of
  these; the build keeps them across any line wrap, since a substring split by a line break no longer matches.)
- AC-20 → Step 4. The `| PI01 |` row contains: `variation selectors`, `U+FE00 to U+FE0F`, `U+E0100 to U+E01EF`,
  `Hangul fillers`, `U+3164`, `U+FFA0`, `U+115F`, `U+1160`, `combining grapheme joiner U+034F`, `U+2028`, `U+2029`,
  `reserved default-ignorable`, `deprecated`, `medial vowel jamo`, `leading consonant jamo`, `emoji`, `ideograph`.
- AC-21 → Step 6. One bullet in the `## [Unreleased]` section, under its existing `### Changed` heading, contains
  `PI01`, `CORE-592`, `variation selectors`, `Hangul fillers`, `line separators`, `passed before` and `blocked`.

## Risks & open questions

- **Substrings across line wraps (AC-19, AC-21).** The docs tests match literal substrings; when the build wraps the
  `docs/LIMITS.md` entry or the CHANGELOG bullet at 120 columns, a multi-word substring such as
  `U+115F directly before a medial vowel jamo` or `passed before` must not be split by a line break unless the test
  joins lines first. `/pharn-test` decides how the test reads the entry; the build checks the wrap against it.
- **Residual 41 read as part of row A8 (G2-3; a reviewer may overturn it).** The SPEC says row A8 is edited where its
  wording no longer describes the scan. This plan reads residual 41, which is tagged (A8) and repeats the row's
  "fixed table" phrase, as part of row A8, so Step 5 aligns it in the same pull request. If a reviewer judges the
  residual outside the SPEC, the residual 41 edit of Step 5 is dropped (row A8's edit stays) and the residual's old
  phrase becomes a follow-up.
- **Precision corpus cost (Step 8, after the build, run by whoever opens the pull request).** Step 8 is four full
  corpus runs (1,200 PRs per build), one at a time, which clone from github.com through git and take hours at
  `--jobs 2`; it waits for a host load under 25 and ends in a question to the human if the load does not fall. The
  build stage does not run it. The recorder route is the one `docs/PRECISION.md` already documents, so no script
  changes; the baseline build needs its own `pnpm install` outside the repository.
- **Narrowing after the corpus.** If the corpus shows a false block (for example U+FE0E/U+FE0F after a character whose
  `Emoji` property the runtime lacks), the SPEC's rule is to narrow that rule, never demote PI01. A narrowing would
  change behaviour the AC tests pin, so it needs a SPEC amend, not an edit by the executor of Step 8 (Step 8.7).
- **The residual stays open (G1-1, accepted).** A run of U+180B to U+180D and U+180F, U+1BCA0 to U+1BCA3 or U+1D173
  to U+1D17A still carries a payload anywhere, and one selector per base still carries about 8 bits per ideograph.
  This plan only labels it in `docs/LIMITS.md`; flagging those code points outside their script's context is a
  product decision for a follow-up ticket with its own SPEC.
- **The U+17B4 / U+17B5 reason.** The draft claims only that they are invisible, rare and not recommended in new text;
  no stage checked the Unicode Standard's wording, so the build must not strengthen it (for example to "deprecated").
- **Latent blocks in this repository.** Existing tracked lines hold raw U+2028/U+2029 (`packages/core/src/diff/unified.ts`
  line 509, `pharn/features/agent-setup-inventory/PLAN.md`) and raw U+FE0F after `}` (several `*.test.ts`, exempt by
  name), as found in round 1. A later pull request that re-adds the `unified.ts` line would get a PI01 block on
  pharn-ci's own run. Not in scope; a candidate follow-up is to write those characters as escapes.
- **Skills references.** `.agents/skills/pharn-ci-explain/references/codes.md` describes PI01's character list; it is
  not among the SPEC's documentation files and is left for a follow-up at the skills' upstream (G1-6).
- `Emoji` / `Ideographic` follow the runtime's Unicode version; a Node upgrade can move a code point in or out.
