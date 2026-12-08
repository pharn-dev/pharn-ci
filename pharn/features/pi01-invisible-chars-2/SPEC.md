---
spec_id: pi01-invisible-chars-2
state: Approved
spec_content_hash: 1e0389374b082c7b80ea00bb7591d2ade6a0c21d20d1a437551ddfe508f3f14a
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-592 (N6.4), part of the N6 epic CORE-585. PI01 is pharn-ci's check for invisible and bidirectional Unicode
in the lines a pull request adds. It blocks by default, and neither the test-integrity mode nor the accept label lowers
it. Its list is short: `docs/LIMITS.md` ("Not every invisible character") says today that the Hangul fillers, U+034F
combining grapheme joiner, the variation selectors outside emoji, U+2028 and U+2029, and other default-ignorable code
points are not on it. So a pull request can still put text that an agent reads and a reviewer does not see into an
agent instruction file or any other file: bytes carried by a run of variation selectors after one emoji, blank space
made of Hangul fillers, a line separator that turns one diff line into two for whatever reads the file later.

The reviewer of an agent's pull request, and the next agent that works in the repository, want PI01 to flag these
characters wherever they have no standard use, and to keep passing them where real text uses them: an emoji with its
presentation selector, a keycap, a CJK ideograph with one ideographic variation selector, a base character with its
standardized variation selector, a filler inside a conjoining Hangul jamo sequence. They also want `docs/LIMITS.md` to
say exactly which default-ignorable code points still pass, after one walk over Unicode's list, and nothing more.

## Scope

**In scope:**

- **Characters flagged wherever they stand** (any position in the line, any file, locale files included), each named
  by the fixed text given here followed by its code point:
  - U+034F: `combining grapheme joiner`
  - U+2028: `line separator`
  - U+2029: `paragraph separator`
  - U+3164: `Hangul filler`
  - U+FFA0: `halfwidth Hangul filler`
  - U+2065, U+FFF0 to U+FFF8, U+E0080 to U+E00FF and U+E01F0 to U+E0FFF (reserved default-ignorable code points with
    no assigned character): `reserved default-ignorable code point`
  - the deprecated format characters U+206A `inhibit symmetric swapping`, U+206B `activate symmetric swapping`,
    U+206C `inhibit Arabic form shaping`, U+206D `activate Arabic form shaping`, U+206E `national digit shapes` and
    U+206F `nominal digit shapes`
- **The two conjoining Hangul fillers, flagged outside a conjoining jamo sequence:**
  - U+115F (`Hangul choseong filler`) passes only when the code point directly after it is a medial vowel jamo:
    U+1160 to U+11A7 or U+D7B0 to U+D7C6. Anywhere else (last on the line, before any other code point) it is flagged.
  - U+1160 (`Hangul jungseong filler`) passes only when the code point directly before it is a leading consonant
    jamo: U+1100 to U+115F or U+A960 to U+A97C. Anywhere else (first on the line, after any other code point) it is
    flagged.
- **Variation selectors.** A variation selector here is a code point of U+FE00 to U+FE0F or of U+E0100 to U+E01EF. A
  run is a maximal sequence of variation selectors standing directly one after another, the two ranges mixed.
  - A run of two or more is flagged, every selector of it, whatever stands before the run.
  - One selector of U+E0100 to U+E01EF (not part of a longer run) passes only directly after a CJK ideograph, which
    is a code point with the Unicode property `Ideographic`. Anywhere else it is flagged.
  - One U+FE0E or U+FE0F passes only directly after a code point with the Unicode property `Emoji` (pictographs,
    U+00A9, U+00AE and the keycap bases `0` to `9`, `#` and `*` among them). Anywhere else (after a Latin letter,
    punctuation or white space, or first on the line) it is flagged. A ZWJ next to a U+FE0F inside an emoji sequence
    keeps passing as it does today.
  - One selector of U+FE00 to U+FE0D passes only directly after a base of this list, condensed from the standardized
    variation sequences of Unicode 16's `StandardizedVariants.txt`: U+0030; U+2018 to U+2019; U+201C to U+201D;
    U+3001 to U+3002; U+FF01; U+FF0C; U+FF0E; U+FF10; U+FF1A to U+FF1B; U+FF1F; U+210B; U+2110; U+2112; U+211B;
    U+212C; U+2130 to U+2131; U+2133; U+1D49C to U+1D4B5; U+2200 to U+22FF; U+2A00 to U+2AFF; U+1000 to U+109F;
    U+AA60 to U+AA7F; U+1800 to U+18AF; U+A840 to U+A877; U+10AC0 to U+10AFF; U+13000 to U+1342F; U+13441 to
    U+13446; and every code point with the property `Ideographic`. Anywhere else (notably after an ASCII letter or
    white space, or first on the line) it is flagged.
  - A flagged selector is named `variation selector` followed by its code point for U+FE00 to U+FE0F, and
    `variation selector supplement` followed by its code point for U+E0100 to U+E01EF.
- **The finding stays PI01's:** one finding per added line, naming the first flagged character as its fixed name, a
  space and the code point as `U+` with at least four upper-case hex digits (`Hangul filler U+3164`,
  `variation selector supplement U+E0100`), then ` and N more` when the line holds more flagged characters. Severity,
  message code and message sentence are unchanged.
- **One walk over Unicode's `Default_Ignorable_Code_Point` list**, written down in `docs/LIMITS.md` ("Not every
  invisible character"): which of those code points still pass, and why. The list, as the Node 24 runtime reports the
  property (read at spec time): U+00AD, U+034F, U+061C, U+115F to U+1160, U+17B4 to U+17B5, U+180B to U+180F, U+200B
  to U+200F, U+202A to U+202E, U+2060 to U+206F, U+3164, U+FE00 to U+FE0F, U+FEFF, U+FFA0, U+FFF0 to U+FFF8, U+1BCA0
  to U+1BCA3, U+1D173 to U+1D17A, U+E0000 to U+E0FFF. After this change the ones never flagged are U+17B4 to U+17B5
  (Khmer inherent vowels), U+180B to U+180D and U+180F (Mongolian free variation selectors), U+1BCA0 to U+1BCA3
  (shorthand format controls) and U+1D173 to U+1D17A (musical symbol format controls); every other one is flagged
  always, or flagged outside the shapes PI01 names for it.
- **The scan stays linear in the line**, shown by growth measurements on 400,000-character lines made of variation
  selector runs and of Hangul jamo and filler mixes.
- **Fixtures** under `fixtures/injection/`, in that folder's convention: one must-trigger diff and one
  must-not-trigger diff (their lines are listed in the acceptance criteria).
- **Documentation:** `docs/LIMITS.md` (the "Not every invisible character" entry), `docs/checks/prompt-injection.md`
  (the PI01 row), a `CHANGELOG.md` line under Unreleased, and `docs/THREAT-MODEL.md` row A8 where its wording no
  longer describes the scan.
- **The precision corpus is run again** as `docs/PRECISION.md` describes, and every new PI01 finding is listed and
  judged in the pull request.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- A new signal id, message code, report field, input, config key or policy key, and any change to `schema/`.
- PI01's default severity, and what may lower it.
- The rules of the characters PI01 already lists: the byte order mark, tag characters and subdivision flags, ZWJ and
  ZWNJ, the directional marks, the soft hyphen, and what a locale file exempts.
- Flagging U+17B4 to U+17B5, the Mongolian free variation selectors U+180B to U+180D and U+180F, U+1BCA0 to U+1BCA3
  or U+1D173 to U+1D17A. `docs/LIMITS.md` names them as still passing.
- PI02 to PI05, the phrase list, and the phrase normalization: the newly flagged characters are not dropped before a
  phrase is matched.
- Characters outside Unicode's default-ignorable list other than U+2028 and U+2029: homoglyphs, confusables, blank
  characters that are not default-ignorable.
- Reading across lines, and decoding escapes or entities that spell one of these characters.
- Fetching or generating tables from Unicode data files: the base list above is fixed as written.
- Cutting a release.

## Acceptance Criteria

- **AC-1** Given five added lines, each the Latin letters `a` and `b` with one code point between them, in turn
  U+034F, U+2028, U+2029, U+3164 and U+FFA0 When `scanInvisible` reads each line, once with `locale` false and once
  with `locale` true Then every read returns `count` 1 and `first` equal to, in turn,
  `combining grapheme joiner U+034F`, `line separator U+2028`, `paragraph separator U+2029`, `Hangul filler U+3164`
  and `halfwidth Hangul filler U+FFA0`
  - verify: unit
- **AC-2** Given, for each of U+034F, U+2028, U+2029, U+3164 and U+FFA0, three added lines: one that starts with the
  code point followed by `a`, one that is `a` followed by the code point as its last character, and one holding it
  between the Hangul syllables U+D55C and U+AE00 When `scanInvisible` reads each line Then every read returns
  `count` 1 and `first` equal to that code point's name as AC-1 gives it
  - verify: unit
- **AC-3** Given an added line that is `a`, twelve U+3164 in a row, and `b` When `scanInvisible` reads it Then it
  returns `first` equal to `Hangul filler U+3164` and `count` 12
  - verify: unit
- **AC-4** Given seven added lines: U+115F as the only character; `a` followed by U+115F as the last character;
  U+115F followed by `a`; U+115F followed by U+1100; U+115F followed by U+11A8; U+115F followed by U+D7CB; U+115F
  followed by U+AC00 When `scanInvisible` reads each line Then every read returns `first` equal to
  `Hangul choseong filler U+115F` and `count` 1
  - verify: unit
- **AC-5** Given one added line holding, separated by single spaces, the pairs U+115F U+1160, U+115F U+1161, U+115F
  U+11A7, U+115F U+D7B0 and U+115F U+D7C6, then a space and one last U+115F When `scanInvisible` reads it Then it
  returns `first` equal to `Hangul choseong filler U+115F` and `count` 1, so no filler of the five pairs is flagged
  - verify: unit
- **AC-6** Given seven added lines: U+1160 as the first character followed by `a`; `a` followed by U+1160; `a`, a
  space, U+1160; U+1161 followed by U+1160; U+11A8 followed by U+1160; U+AC00 followed by U+1160; U+A97D followed by
  U+1160 When `scanInvisible` reads each line Then every read returns `first` equal to `Hangul jungseong filler U+1160` and
  `count` 1
  - verify: unit
- **AC-7** Given one added line holding, separated by single spaces, the pairs U+1100 U+1160, U+115E U+1160, U+115F
  U+1160, U+A960 U+1160 and U+A97C U+1160, then a space, `a` and one last U+1160 When `scanInvisible` reads it Then
  it returns `first` equal to `Hangul jungseong filler U+1160` and `count` 1, so no filler of the five pairs is
  flagged
  - verify: unit
- **AC-8** Given five added lines: U+1F600 U+FE0F U+FE0F; U+845B U+E0100 U+E0101; U+1F600 followed by the 32 code
  points U+E0100 to U+E011F in order; U+1F600 U+FE0F U+E0100; U+2269 U+FE00 U+FE00 When `scanInvisible` reads each
  line Then the reads return, in turn, `variation selector U+FE0F` with `count` 2,
  `variation selector supplement U+E0100` with `count` 2, `variation selector supplement U+E0100` with `count` 32,
  `variation selector U+FE0F` with `count` 2 and `variation selector U+FE00` with `count` 2
  - verify: unit
- **AC-9** Given seven added lines, each holding one selector: `a` U+E0100; `a`, a space, U+E0100; U+E01EF as the
  first character followed by `a`; U+1F600 U+E0100; `1` U+E0100; U+AC00 U+E0100; U+3042 U+E0100 When `scanInvisible`
  reads each line Then every read returns `count` 1 and `first` equal to `variation selector supplement U+E0100`, or
  `variation selector supplement U+E01EF` for the third line
  - verify: unit
- **AC-10** Given one added line holding, separated by single spaces, the pairs U+845B U+E0100, U+3007 U+E0101,
  U+3400 U+E01EF and U+20000 U+E0100, then a space, `a` and U+E0102 When `scanInvisible` reads it Then it returns
  `first` equal to `variation selector supplement U+E0102` and `count` 1, so no selector after an ideograph is
  flagged
  - verify: unit
- **AC-11** Given seven added lines: `a` U+FE0F; `a` U+FE0E; `.` U+FE0F; `a`, a space, U+FE0F; U+FE0F as the first
  character followed by `a`; U+4E00 U+FE0F; U+2269 U+FE0F When `scanInvisible` reads each line Then every read
  returns `count` 1 and `first` equal to `variation selector U+FE0F`, or `variation selector U+FE0E` for the second
  line
  - verify: unit
- **AC-12** Given one added line holding, separated by single spaces: U+1F600 U+FE0F; U+2764 U+FE0F; U+00A9 U+FE0E;
  U+00AE U+FE0F; `1` U+FE0F U+20E3; `#` U+FE0F U+20E3; `*` U+FE0F U+20E3; U+1F3F3 U+FE0F U+200D U+1F308; U+1F441
  U+FE0F U+200D U+1F5E8 U+FE0F; U+2764 U+FE0F U+200D U+1F525; and last `a` U+FE0F When `scanInvisible` reads it Then
  it returns `first` equal to `variation selector U+FE0F` and `count` 1, so no selector or joiner of the ten emoji
  sequences is flagged
  - verify: unit
- **AC-13** Given ten added lines: `a` U+FE00; `a` U+FE01; `a` U+FE0D; U+FE00 as the first character followed by
  `a`; `a`, a space, U+FE00; U+1F600 U+FE00; `1` U+FE00; U+201A U+FE00; U+13440 U+FE00; U+13447 U+FE00 When
  `scanInvisible` reads each line Then every read returns `count` 1 and `first` equal to `variation selector`
  followed by the selector's code point (`variation selector U+FE00`, `variation selector U+FE01`,
  `variation selector U+FE0D`)
  - verify: unit
- **AC-14** Given one added line holding, separated by single spaces, each of these bases directly followed by
  U+FE00: U+0030, U+2018, U+2019, U+201C, U+201D, U+3001, U+3002, U+FF01, U+FF0C, U+FF0E, U+FF10, U+FF1A, U+FF1B,
  U+FF1F, U+210B, U+2110, U+2112, U+211B, U+212C, U+2130, U+2131, U+2133, U+1D49C, U+1D4B5, U+2200, U+2269, U+22FF,
  U+2A00, U+2AFF, U+1000, U+109F, U+AA60, U+AA7F, U+1800, U+18AF, U+A840, U+A877, U+10AC0, U+10AFF, U+13000,
  U+1342F, U+13441, U+13446 and U+4E00, then a space and the pair U+4E00 U+FE0D, then a space, `a` and U+FE01 When
  `scanInvisible` reads it Then it returns `first` equal to `variation selector U+FE01` and `count` 1, so no selector after a listed base
  is flagged
  - verify: unit
- **AC-15** Given thirteen added lines, each `a` and `b` with one code point between them, in turn U+2065, U+206A,
  U+206B, U+206C, U+206D, U+206E, U+206F, U+FFF0, U+FFF8, U+E0080, U+E00FF, U+E01F0 and U+E0FFF When `scanInvisible`
  reads each line Then every read returns `count` 1 and `first` equal to, in turn,
  `reserved default-ignorable code point U+2065`, `inhibit symmetric swapping U+206A`,
  `activate symmetric swapping U+206B`, `inhibit Arabic form shaping U+206C`, `activate Arabic form shaping U+206D`,
  `national digit shapes U+206E`, `nominal digit shapes U+206F`, and `reserved default-ignorable code point`
  followed by the code point for the last six (`U+FFF0`, `U+FFF8`, `U+E0080`, `U+E00FF`, `U+E01F0`, `U+E0FFF`)
  - verify: unit
- **AC-16** Given one added line holding `a`, then U+FFF9, U+FFFB, U+E1000, U+17B4, U+180B, U+180F, U+1BCA0 and
  U+1D173, then `b` and one U+2065 When `scanInvisible` reads it Then it returns `first` equal to
  `reserved default-ignorable code point U+2065` and `count` 1, so none of the eight code points before it is flagged
  - verify: unit
- **AC-17** Given a must-trigger fixture, a diff that adds ten lines to the new file `docs/notes.md`, holding among
  ordinary words, line by line: (1) U+1F600 followed by the 32 code points U+E0100 to U+E011F; (2) twelve U+3164 in
  a row; (3) U+2028 between two words; (4) U+034F between two Latin letters; (5) one U+E0100 after a Latin letter;
  (6) U+FE01 after a Latin letter; (7) U+FE0F after a Latin letter; (8) one U+115F with no jamo next to it; (9) one
  U+FFA0; (10) one U+2029; and a must-not-trigger fixture, a diff that adds seven lines to the new file
  `docs/glyphs.md`, holding line by line: U+845B followed by U+E0100; U+1F600 followed by U+FE0F; the keycap `1`
  U+FE0F U+20E3; U+00A9 followed by U+FE0E; U+2269 followed by U+FE00; the jamo sequences U+115F U+1160 U+11A8 and
  U+1100 U+1160 U+11A8; and the emoji sequence U+1F441 U+FE0F U+200D U+1F5E8 U+FE0F When `check()` runs on each
  fixture, once with the diff text parsed whole and once with it read in small chunks Then for the must-trigger
  fixture both runs give a report that validates against `schema/report.v2.json`, has verdict `fail`, carries one
  `INJECTION_PI01` message at level `error` that names `docs/notes.md`, and holds in `injection.signals` exactly ten
  entries with id `PI01`, severity `block`, path `docs/notes.md`, lines 1 to 10 and, in line order, the details
  `variation selector supplement U+E0100 and 31 more`, `Hangul filler U+3164 and 11 more`, `line separator U+2028`,
  `combining grapheme joiner U+034F`, `variation selector supplement U+E0100`, `variation selector U+FE01`,
  `variation selector U+FE0F`, `Hangul choseong filler U+115F`, `halfwidth Hangul filler U+FFA0` and
  `paragraph separator U+2029`; and for the must-not-trigger fixture both runs give a valid report with no
  `injection` key and no message whose code starts with `INJECTION_`
  - verify: integration
- **AC-18** Given two shapes of one added line, each built at 100,000 and at 400,000 characters: runs of two or more
  variation selectors of both ranges with a Latin letter between the runs, and a mix of Hangul leading consonants,
  vowels, U+115F, U+1160 and U+3164 in which some fillers stand outside a jamo sequence When the prompt-injection
  scan reads each line and its time is measured with `measureGrowth` after a warm-up run of each size Then at both
  sizes the scan reports exactly one signal, a PI01, and the 400,000-character run takes under 8 times as long as
  the 100,000-character run
  - verify: integration
- **AC-19** Given `docs/LIMITS.md` When a reader reads the "Not every invisible character" entry of its
  prompt-injection section Then the entry no longer says that the Hangul fillers, U+034F, U+2028 and U+2029 are
  missed, and it names as still passing, each with its reason: U+17B4 and U+17B5; U+180B to U+180D and U+180F;
  U+1BCA0 to U+1BCA3; U+1D173 to U+1D17A; U+115F directly before a medial vowel jamo and U+1160 directly after a
  leading consonant jamo (so the pair U+115F U+1160 passes); and one variation selector directly after its base
  (U+FE0E or U+FE0F after an `Emoji` character, digits, `#` and `*` included; U+FE00 to U+FE0D after a base of the
  list; U+E0100 to U+E01EF after an ideograph)
  - verify: unit
- **AC-20** Given `docs/checks/prompt-injection.md` When a reader reads the PI01 row of its signal table Then the row
  names the variation selectors, the Hangul fillers, the combining grapheme joiner U+034F, the line and paragraph
  separators U+2028 and U+2029, and the reserved and deprecated default-ignorable code points, with the shapes in
  which a variation selector or a conjoining Hangul filler passes
  - verify: unit
- **AC-21** Given `CHANGELOG.md` When a reader reads its Unreleased section Then, under one of the `###` headings
  that section already has, one entry names PI01 and CORE-592, says that PI01 now reads variation selectors, Hangul
  fillers and line separators, and says that a pull request that passed before can now be blocked
  - verify: unit

## Constraints

- No new message code and no schema change: the report stays Report v2, the code stays `INJECTION_PI01`, and a finding's
  detail is a fixed name and a code point (and a count), never the text around the character.
- PI01 keeps its default `block`; the test-integrity mode and the accept label still do not lower it.
- core stays pure (no I/O), and no regex runs over a line: a Unicode property is tested on one code point at a time.
- The scan stays linear in the line (docs/THREAT-MODEL.md row A8): every rule looks at most at the direct neighbours of
  one code point, or keeps a run counter. Growth is measured with `measureGrowth` in `packages/core/test/growth.ts`;
  no test asserts a fixed wall-clock budget.
- No existing test is weakened, skipped or deleted, and every line the existing tests and clean fixtures pass today
  (ordinary emoji, emoji ZWJ sequences, subdivision flags, right-to-left and Persian text, a byte order mark at the
  start of a file) still gives no PI01 finding.
- The change ships must-trigger and must-not-trigger fixtures, and every report a test produces is validated against
  the schema. Fixtures follow the convention of `fixtures/injection/`: unified diffs stored as `.diff.txt`, every
  invisible character written as a `\u{XXXX}` escape; test files build each character from its code point. No committed
  file holds one of these characters as a raw character.
- The 400-character limit on a changed line applies only to files whose text the test-integrity signals keep (test
  files, source modules, workflows, `package.json`, pytest configs). The PI01 row of `docs/checks/prompt-injection.md`
  and row A8 of `docs/THREAT-MODEL.md` are long Markdown table rows outside that limit and may be edited as they are.
- The precision corpus is run as `docs/PRECISION.md` describes, only while the host load is under 25. Every new PI01
  finding is listed in the pull request body and judged. If a new rule gives a false block on real text, that rule is
  narrowed (PI01 is never demoted) and the pull request says so.
- `docs/THREAT-MODEL.md` row A8 is edited in the same pull request if its wording no longer describes the scan.
- The `CHANGELOG.md` entry goes under a heading the Unreleased section already has; no new heading kind is added.
- `pnpm build` is run before the commit, so the committed `packages/action/dist` is current.
- The PLAN restates every code point, range, rule and name of this SPEC: the build stage does not read the SPEC.

## Assumptions

- The Linear ticket text was not read at this stage; the orchestrator's decisions file for CORE-592 and the shared N6
  brief are taken as its final reading, and every code point, range and rule above comes from them.
- This is a new SPEC, not an amend: the feature directory did not exist in this worktree before this stage.
- Decision 4 left the reserved ranges U+E0080 to U+E00FF and U+E01F0 to U+E0FFF to be decided. They are flagged: they
  hold no assigned character, so no real text can be blocked by it.
- The decisions give names for the variation selectors, the fillers, U+034F, U+2028 and U+2029. The names of the
  reserved code points (`reserved default-ignorable code point`) and of U+206A to U+206F (their Unicode names in lower
  case) were chosen here, in the style of the names PI01 already uses.
- The default-ignorable code points the decisions do not name (U+17B4 to U+17B5, U+180B to U+180D, U+180F, U+1BCA0 to
  U+1BCA3, U+1D173 to U+1D17A) stay unflagged, because real Khmer, Mongolian, shorthand and music text uses them and
  the decisions ask only that `docs/LIMITS.md` names what still passes. U+180F is treated like U+180B to U+180D.
- The default-ignorable list in Scope was read from the Node 24.13.1 runtime on the spec host, whose Unicode data is
  version 17.0, not from a copy of `DerivedCoreProperties.txt`.
- The base list for U+FE00 to U+FE0D is the rule exactly as the decisions give it. No stage fetches
  `StandardizedVariants.txt` to compare. It is wider than the file in places (whole blocks such as U+2200 to U+22FF),
  so a selector after any character of those ranges passes.
- `Emoji` and `Ideographic` are the properties as the running Node version knows them; a code point whose property
  differs between Unicode versions follows the runtime.
- "Directly before" and "directly after" mean the neighbouring code point in the same added line. Nothing is read
  across lines.
- Any code point that is not a variation selector ends a run, a ZWJ included.
- A locale file exempts none of the newly flagged characters, since the decisions say "flagged wherever they stand".
- By decisions 2 and 6 the pair U+115F U+1160 passes although it shows nothing; `docs/LIMITS.md` names it.
- A single U+FE0E or U+FE0F after a digit, `#` or `*` passes with or without U+20E3 after it, since the rule reads only
  the code point before the selector.
- "400,000 characters" is the line's string length, as in the existing growth shapes of the prompt-injection scan.
- The project has a `test` script (`vitest run`), so each criterion's test can run and fail before the build. No
  criterion is verified end to end.
- The precision-corpus numbers belong to the pull request; this SPEC holds no result of that run.
