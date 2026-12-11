# Versions

## VERSION_1
- Lesson materials Open/Save fixed: `openMaterial` / `downloadMaterial` / `fileNameForMaterial` added to `src/lib/materials.js`.
- Open now targets a new browser tab — PDFs are re-typed as `application/pdf` and shown from a blob URL so a wrong stored MIME type can't hand the file to a desktop app; Word/PowerPoint go through Microsoft's web viewer.
- Save now fetches the file and downloads it from a blob URL (cross-origin `download` on an anchor was being ignored, which replaced the SciQuest tab), with a `?download=` hidden-frame fallback.
- `MaterialsList.jsx` Open/Save are real `<button>`s with Opening…/Saving… busy labels; both are used by `MaterialsPanel` and the `materials` lesson slot.

## VERSION_2
- Signature interactives, wave 0 + first 5 lessons (see `INTERACTIVE_SECTIONS.md`).
- New: `signatureWidgets.js` (lazy registry, separate from `CUSTOM_WIDGETS` so the teacher picker stays small) and `SignatureWidgetSection.jsx` (host block, fixed `blockId: "signature"`, 25 XP each).
- `LessonTemplate.jsx` renders the pinned block after the `layout[]` sections and before `MaterialsPanel`; it sits outside `layout[]`, so teachers can't reorder or delete it.
- `LessonsDataContext.mergeWeeks()` now carries `signature` from the static seed onto a teacher's DB override row — without it, the widget would vanish the first time a lesson was edited.
- Five widgets: `ModelMatchBenchWidget` (L1 model-type matching), `MethodSequencerWidget` (L2 step ordering, a wrong order runs and reports what broke), `ModelLimitsExplorerWidget` (L3 globe vs flat map trade-off), `ParticleTheorySandboxWidget` (L4 two sliders prove the five statements), `StateChangeJourneyWidget` (L5 six changes of state across -20 to 120 °C).
- `signature: { ... }` blocks added to lessons 1-3 (`lessonsweek-01.js`) and 4-5 (`lessonsweek-02.js`).
- No migration needed — `lesson_interactions.block_type` is plain `text`.

## VERSION_3
- Rebuilt all five signature interactives as animated visual simulations. The previous set were matching/ordering/multiple-choice tasks — that work belongs to the quiz section, so it is gone.
- `ModelGalleryWidget` (L1): four models that actually run — a suspension bridge whose deck sags under a crossing truck with a live load gauge, an atom with two orbiting electron shells, a population formula plotting itself year by year, a hurricane tracking up a coast inside a widening forecast cone. All SVG, one shared clock.
- `InvestigationRunWidget` (L2): a fair test that plays out. Set hours of light, press run, and 14 days animate — sun arcs overhead, stems climb against a ruler, leaf pairs unfold every 4 cm, and the graph plots both pots day by day. The conclusion is computed from the heights that came out.
- `GlobeUnrollWidget` (L3): a globe that unrolls into a Mercator map. Same lat/long coastlines projected two ways and blended by the slider, so Greenland genuinely inflates; the "times too big" readout is a shoelace area measured off the on-screen shape.
- `ParticleLabWidget` (L4): canvas particle simulation with real velocities and motion trails. Cold locks them into a vibrating lattice, warm breaks them loose but keeps them pooled, hot sends them filling the box.
- `StateChangeLabWidget` (L5): a beaker on a burner. Hold to heat or cool — the thermometer climbs and stalls at 0 °C and 100 °C (latent heat), lattice bonds draw and break, bubbles form and rise while boiling, and a vacuum pump forces sublimation and deposition.
- `SignatureWidgetSection` no longer uses `InteractiveFrame`: that shell holds content at `opacity: 0` until an IntersectionObserver fires, which can leave a block invisible. The signature block now paints unconditionally.
- Widget ids renamed in `signatureWidgets.js` and the lesson data: `model-gallery`, `investigation-run`, `globe-unroll`, `particle-lab`, `state-change-lab`. Old widget files deleted.
- Every widget respects `prefers-reduced-motion` by rendering one representative frame instead of looping.

## VERSION_4
- Bridge hangers fixed (`ModelGalleryWidget`): deck and main cable are both quadratic curves, so each hanger is now drawn between the two curves evaluated at the same x. They no longer punch through the cable above or hang below the deck, and the truck rides on the deck wherever the sag puts it.
- Chart overlap fixed (`InvestigationRunWidget`): the graph is its own SVG in the side panel instead of a corner of the pot scene, so its title can never land on the axis. Pot labels were being drawn below the viewBox and clipped — pot base moved up and the box grew to 342.
- New `SimLayout.jsx` + `stageMedia.js`: every simulation is now picture-left / controls-right on `lg` and up, stacked below it. The stage is capped at `58vh` so a sim can't push its own controls off the bottom — no more scrolling between the thing you're steering and the control that steers it.
- Side panels rewritten compact: smaller checklists, tighter type, controls grouped. `SignatureWidgetSection` chrome trimmed (`p-4 sm:p-5`, shorter intro/instruction spacing).
- Responsive throughout: single column on phones, two on tablet landscape and up; canvases use `object-fit: contain` so clamping the height letterboxes rather than stretching; all tap targets stay `min-h-11`.

## VERSION_5
- Simulation and control columns are now the same height. `SimLayout` gives the grid one explicit height on `lg` and up (`lg:h-[62vh]`) which both columns fill — the picture letterboxes inside its share, the panel scrolls inside its own. Below `lg` the fixed height is dropped so the stacked layout is not squeezed.
- The control panel got its own bordered surface matching the stage, so the equal heights actually read as equal.
- `stageMedia.js` switched from a `vh` cap to `maxHeight: 100%`, so the picture sizes to the row the grid hands it rather than to the viewport directly.
- `ModelGalleryWidget`'s stage column is a flex column now — its job line sits above the picture without stopping the column filling the row.
- Lesson content container widened from `max-w-7xl` to `max-w-[1600px]` (`LessonTemplate.jsx:359`).

## VERSION_6
- Lesson content container narrowed from `max-w-[1600px]` to `max-w-[1440px]` (`LessonTemplate.jsx:359`) — 1600 read too wide; this sits between it and the original `max-w-7xl` (1280px).

## VERSION_7
- `INTERACTIVE_SECTIONS.md` rewritten around the visual-first direction. Retitled "Per-Lesson Signature Simulations".
- Opens with the rule that decides every design: show the object, do not ask about it. Multiple choice, matching, bucket-sorting, card-ordering and fill-in-the-blank are named as banned — the quiz section already does assessment. Test given: strip every word from the widget and the science should still be visible.
- The ten question-shaped archetypes are replaced by six simulation shapes — Live Sim, Apparatus, Run & Record, Morph, Dissect, Cascade — each anchored to a shipped example.
- All 54 remaining lessons redesigned as animated simulations, described by what runs on screen rather than what the student is asked.
- Architecture section updated to what was actually built: `SimLayout` + `stageMedia`, the `{ onSolved }` contract, why `InteractiveFrame` is not used, and the `mergeWeeks` carry-over that must not regress.
- Added the hard-won build constraints: one rAF loop read through refs, and the React Compiler lint rules (no ref writes during render, no synchronous setState in an effect) which are errors here, not warnings.

## VERSION_8
- Added a second interactive to each week 2 lesson, placed as `customWidget` blocks inside `layout[]` because the pinned `signature` slot is one-per-lesson and both lessons already use theirs.
- **L4 `pour-test`** (`widgets/PourTestWidget.jsx`) — the empty-space proof. Two sliders pour water and alcohol into a volumetric flask; 50 mL + 50 mL measures about 96 mL, with a dashed line marking where 100 mL would have reached. A magnifier lens zooms into the real simulated particles so the small alcohol beads are visibly sitting in the gaps between the large water ones. The vessel is a volumetric flask because a narrow neck is the only thing that makes a 4 mL shortfall visible.
- **L5 `container-test`** (`widgets/ContainerTestWidget.jsx`) — shape versus volume, on a bench. Ice, water and steam move between a beaker, a conical flask and a syringe. The liquid surface height is found by integrating the container's own cross-section, so the same 40 mL genuinely stands twice as tall in the narrow syringe. A two-light readout names what the sample keeps. The syringe plunger compresses the gas and stops dead against the liquid and the solid.
- Both registered in `interactive/customWidgets.js`, so they are also placeable by teachers from the section picker.
- Inserted into `src/data/lessonsweek-02.js`: the pour test straight after the five statements of particle theory, the container test straight after the solid/liquid/gas reason cards. 25 XP each.

## VERSION_9
- Admin and Teacher portals rebuilt on one shared frame. New `src/components/portal/`: `PortalShell` (fixed left rail), `MetricRibbon` (masthead), `PortalPanel` + `PanelHeader` (flat surface), `ProportionBar` (stacked-bar distribution).
- **Chrome removed.** The sticky top navbar and the boxed sidebar card are gone on both pages. Navigation is a fixed 232px rail (collapsible to 72px, remembered in `localStorage` under `sq_portal_rail_collapsed`) that also carries the theme toggle, the account menu and log out. Content now starts at the top of the viewport instead of ~130px down.
- **The four stat squares are gone.** Both dashboards open on a single `MetricRibbon` band: identity block on the left (live dot, title, date, one primary action) and four figures on the right separated by hairlines, each marked by a 3px colour tick instead of a 48px icon chip. Replaces three stacked rows (~215px) with one ~104px band.
- **Density pass.** Container widened `max-w-7xl` → `max-w-[1680px]`; page padding `py-8` → `py-5 lg:py-7`; panel gaps `gap-6` → `gap-4`; table rows `py-4` → `py-2.5`; all figures set in `tabular-nums`.
- **Asymmetric bodies.** Equal-width grids replaced with `1.75fr / 1fr` (admin) and `1.6fr / 1fr` (teacher).
- Admin dashboard: "Recent Users" → "Newest accounts" (denser rows, empty state added). The two stacked donuts collapse into one Distribution panel — students-by-section as a stacked bar, plus an account-mix donut. The hardcoded 987/261 "Weekly Activity" figures are gone; account mix reads real `fetchDashboardCounts` data.
- Teacher dashboard: "Teaching Desk" ribbon, latest-submissions and grade-queue panels with real empty states, and an "Open grade queue" action that jumps to Quiz Checking. Section filter restyled as a compact scope row.
- Admin rail reordered so Reset Data sits next to Settings rather than third from the top.
- Mobile: rail becomes a 56px top bar plus an Escape-dismissable slide-over drawer; all targets kept at 44px. Ribbon entrance animation is skipped under `prefers-reduced-motion`.

## VERSION_10
- **Fixed a real theme bug behind the unreadable rail.** The `primary`/`secondary`/`accent` palettes in `index.css` stopped at shade 700, so every `dark:bg-primary-900/30`-style class in the app — 135 of them — compiled to nothing and silently fell back to its light-mode pair. That is why the active nav item rendered as a cream pill in dark mode. Added shades 800/900/950 to all three palettes; those 135 usages now render as their authors intended.
- Rail colours rewritten as two independent sets per accent (`ACCENT` in `PortalShell.jsx`) rather than one palette tinted for dark mode. Active item: `bg-*-50 / text-*-800` light, `bg-*-950 / text-*-200` dark. Idle items lifted from `stone-400` to `stone-300` in dark mode (~7:1 to ~12:1).
- **All remaining tabs redesigned** on the shell built in VERSION_9. Every `Card` in both portals is now a `PortalPanel` (flat, `rounded-3xl`, flush headers) — 5 in admin, 21 in teacher. The `hoverable` lift was dropped in favour of a border-colour hover so pressing a card no longer shifts layout.
- New `TabHead`: tab headings drop from `text-3xl` in an 86px block to a 22px title with the tab's action button folded into the same row (~48px). Applied to all 7 admin tabs; Teachers and Sections now carry their Invite/Create buttons inside it.
- New `StatStrip` + `tones.js`: the four remaining stat-square grids inside the teacher slots (Gradebook student, Gradebook section, Progress student, Progress section) became hairline-divided strips with 3px colour ticks — same idiom as the dashboard ribbon, no icon chips.
- Density pass across both files: table cells `px-6 py-4` → `px-5 py-2.5`, table headers `px-6 py-3` → `px-5 py-2` at 10px/black/wide-tracking, panel headers `p-6` → `px-5 py-3.5`, panel titles from `text-lg font-bold` to the small uppercase label, `space-y-6`/`space-y-8` → `space-y-4`, `mb-6` → `mb-4`.
- Week and lesson card grids gain a third/fourth column at `xl` now that the container is 1680px rather than 1280px.
- All figures inside slots set in `tabular-nums`.

## VERSION_11
- **Week and section lists rebuilt as quiet rosters.** Lessons, Quizzes and My Sections opened onto a grid of fat cards — 20 week cards each carrying 8 elements (icon chip, state badge, "Week N", title, count, "Avg completion", the %, a progress bar), so ~160 items competed at equal weight with no scanning path. All three are now a single `PortalPanel` with one row per item.
- New `RosterList` / `RosterRow` (`src/components/portal/RosterList.jsx`): 56px rows, hairline dividers, and exactly one bold element per row — the title. Week number, item count, inline progress bar and state recede to 11px grey, so the eye runs down the title column. Row body and trailing control are siblings, never nested buttons, so both keep a focus stop and the markup stays valid.
- New `WeekStatePill` in `TeacherPortalPage.jsx`: the hidden/published/open cycler that used to be duplicated inside every week card, now one component driven by `WEEK_STATE_META`. "Open" uses the Users icon rather than Eye so it is not separated from "Published" by colour alone; the label stays visible at every width.
- **Quiz Checking no longer expands every submission.** Each pending item was a full card (student row, type badges, answer snippet, word count, button) — 12 pending meant 12 tall cards. Now one 56px row each; clicking a row expands just that response inline, and Grade still opens the existing modal.
- Quiz Checking gains its own filter bar in the panel header: a **section select** carrying the pending count per section (something the global scope pills cannot show), wired to the same `selectedSectionId` the scope row uses so the two never disagree, plus **question-type** chips (Essay / Short Answer / Case Study). Empty state distinguishes "all caught up" from "nothing matches this filter".
- Lesson and quiz cards *inside* a week are left as a grid — a handful of items, each with real per-item actions, is what a grid is for.

## VERSION_12
- **Lessons and Quizzes now open onto two quarter dropdowns instead of one list of twenty weeks.** 1st Quarter holds weeks 1-10, 2nd Quarter weeks 11-20.
- New `RosterGroup` (`src/components/portal/RosterGroup.jsx`) — a collapsible roster section whose header is a real button carrying the group's own summary: label, week range, week count, and average completion across every lesson in the quarter. A collapsed quarter still tells you how much is in it and how far the class has got.
- New `quarters.js` alongside `tones.js`: `QUARTERS` defines four ten-week bands and `groupByQuarter()` buckets weeks into them, dropping empty ones. Only Q1 and Q2 render today; adding weeks 21+ creates its own group rather than breaking the grouping. The helpers live in a plain `.js` module because `react-refresh/only-export-components` rejects a `.jsx` file that exports both a component and constants.
- New `useOpenQuarters(storageKey)` hook in `TeacherPortalPage.jsx`. Only the 1st Quarter is open on first visit — the point of grouping is that the tab does not land on twenty rows — and the choice is remembered per list (`sq_teacher_lesson_quarters`, `sq_teacher_quiz_quarters`), so a teacher working in Q2 is not reopening it every day.
- Searching force-opens every group, so a match in a collapsed quarter can never look like "no results".
- Both slot subtitles now read "Grouped by quarter" rather than "All weeks".

## VERSION_13
- Lessons and Quizzes now open with **both quarters closed**, not just the 2nd. The tab lands on two headers and nothing else.
- Removed the per-list localStorage memory (`sq_teacher_lesson_quarters`, `sq_teacher_quiz_quarters`) added in VERSION_12. Restoring a quarter the teacher had left open would reopen ten week rows on entry — the exact landing state the grouping exists to prevent — so `useOpenQuarters()` no longer takes a storage key and simply starts empty. The slot unmounts on tab switch, so the closed state returns every visit.
- Search still force-opens every group, so a match in a closed quarter is never hidden.

## VERSION_14
- Both dashboards go from 3 sections to 6, laid out as a bento — a tall column, two medium panels, a wide-short strip — rather than another uniform grid.
- New `BarList` (`src/components/portal/BarList.jsx`): independent horizontal bars for comparing items against each other, as opposed to `ProportionBar`, which shows parts of one whole.

**Teacher — three new panels, chosen for what is actually actionable:**
- **Needs attention** (tall, 4 of 12 cols, spans both rows) — students who are failing or stalled, worst first, capped at 6. Reuses the existing `engagementStatus()` so the dashboard and the Progress tab can never disagree; `hasSubs` is keyed on name + section, matching how Progress pairs a student to their submissions.
- **Lowest scoring quizzes** (wide, 8 of 12 cols) — class average per quiz, lowest first. This is the reteach list, the one thing a dashboard can tell a teacher that a roster cannot.
- **Curriculum status** (full width, short) — weeks open / published / hidden, counted with the same precedence the Lessons tab uses (not published wins over open). Teachers forget to publish; this is where they find out.
- **Section standings** renders only when there is more than one section — a single bar comparing a class to itself is noise.
- Latest submissions and Grade queue kept, re-laid out at 5 and 3 columns.

**Admin — two new panels:**
- **Curriculum reach** — completions against every lesson every enrolled student could finish, as one large figure plus the three numbers behind it. Answers "is the platform actually being used".
- **Teaching staff** (full width, short) — who holds portal access, as a 4-up grid. Hairlines drawn with `gap-px` over a tinted track so they stay correct however the grid wraps. Needed `fetchTeachers()` added to the dashboard load.
- Newest accounts is now the tall panel (7 cols, both rows); Distribution and Curriculum reach stack beside it at 5 cols.

## VERSION_15
- **Fixed browser-painted controls rendering light on dark surfaces.** The app never declared `color-scheme`, so the browser assumed light everywhere and painted its own widgets to match — the `<input type="number">` spin buttons showed as a white block on a dark panel, and every `<select>` kept a light dropdown arrow and a white option list in dark mode.
- Added `html { color-scheme: light }` / `html.dark { color-scheme: dark }` to `src/index.css`. `.dark` already sits on `<html>` (set by `ThemeContext`), so one root rule covers every native control at once. The existing explicit `background-color` and `scrollbar-color` declarations still win over the new defaults.
- Affects both number steppers in the teacher portal (Grade % in the grade modal, the custom quiz-timer minutes field) and all five selects across the two portals (admin student-section filter, teacher section filter in Quiz Checking, quiz timer, quiz attempts).
- Also set `opacity: 1` on `::-webkit-inner-spin-button` / `::-webkit-outer-spin-button`: Chrome fades the stepper in on hover, so a number field reads as a plain text box until the pointer lands on it.
- Note: `color-scheme` is a root declaration, so student-facing pages get the same correction — the same latent bug existed there.

## VERSION_16
- **Per-student quiz access (make-up / deadline extension).** A teacher can re-open a closed quiz for one student — e.g. someone who forgot to take it — without re-opening it for classmates who already finished.
- New migration `supabase/migrations/20260910000000_quiz_student_access.sql`: `quiz_student_access` table (one row per `lesson_id` + `student_id`, `open_until` null = until removed), RLS (staff manage all, a student reads only their own rows), added to the realtime publication. `supabase/schema.sql` snapshot updated.
- New API module `src/lib/quizStudentAccess.js`: fetch / grant (upsert, so granting again extends) / revoke / realtime subscribe, plus `isGrantActive` and `findActiveGrant`.
- `App.jsx`: `isQuizLocked` now lets a student through when the quiz is closed for the class but they hold an active personal grant. Grants reload on realtime changes and a one-minute tick closes the quiz when the end time passes.
- Teacher portal → Quizzes → week → each quiz card has an **Open for a student** button (shows "N open"). It opens `QuizStudentAccessModal`: list of students already given access (Extend / Remove), a searchable student picker showing Submitted / Not taken, and a duration picker (1 day, 3 days, 1 week, custom date & time, until removed). Warns when the quiz is currently open to the whole class.
- Student lesson page shows "Your teacher re-opened this quiz just for you — open until …" under the quiz button when a personal grant is what unlocks it.
- Note: like the existing publish toggles, availability is enforced client-side; `quiz_attempts` inserts are not gated on it (flagged tighten-before-production in the migration).

## VERSION_17
- **Quiz availability is now enforced by the database, not just the browser.** New migration `supabase/migrations/20260910010000_enforce_quiz_availability.sql`:
  - `curriculum_lessons` (seed lesson → week map, 59 rows) so the server never trusts the `week_id` a client sends. Custom lessons use `lessons.week_id`, which wins.
  - `quiz_week_for_lesson()` and `is_quiz_open_for()` mirror `isQuizLocked`: the week quiz toggle, the per-quiz toggle, and per-student grants (2-minute grace after `open_until` so an auto-submit at the deadline still lands).
  - `own_attempt_insert` on `quiz_attempts` now also requires `is_quiz_open_for()` — a direct API insert into a closed quiz is refused.
  - `supabase/schema.sql` snapshot updated.
- `App.jsx` `handleQuizComplete` now returns the save promise. XP toasts and achievement sync run only after the attempt is saved; on refusal the optimistic attempt is rolled back so it doesn't count or unlock the next lesson.
- Opening a quiz (`handleGoToQuiz`, resume in `handleStartWeek`) checks the lock against a fresh clock instead of the minute-old tick.
- **Countdown + auto-submit for personal windows** (`QuizContainer.jsx`, new `closesAt` prop via `QuizPage`): a "Quiz Closes In" card in the right rail with the note that answers auto-submit at 0:00; a floating warning in the last 5 minutes (amber, red in the last minute); auto-submit when it hits zero. Results read "Auto-submitted — the quiz closed".
- A student who reaches the quiz page after their window already ended sees "This quiz has closed" instead of an instant empty submission. Retry is hidden once the window has closed.
- If the server refuses an attempt, the results screen shows "Not saved" with the reason, hides the XP/attempt line and Retry, and restores the answers to the device so they reload when the quiz opens again.

## VERSION_18
- **Quiz Checking is now organised by lesson** (`QuizCheckingSlot` in `src/pages/TeacherPortalPage.jsx`).
- Only lessons whose quiz has a hand-checked question (essay, short answer, case study) are listed. A lesson that still has ungraded submissions stays listed even if those questions were edited out, so no student work is stranded.
- Lesson list is split into **Needs grading** and **All caught up**, each in curriculum order. Each row shows the quiz title, week + lesson, submission count, question-type chips, and a status pill ("N to grade" / "All graded" / "No submissions").
- Clicking a lesson opens its submissions with **Needs Grading** (oldest first, Grade button, response preview) and **Graded** (score + Graded label) tabs, plus a back button.
- Removed the flat "Needs Grading" queue, the question-type filter, and the "All Submissions" table (which also listed auto-graded quizzes). The section selector with per-section pending counts is kept.
- New small `ManualTypeChips` component for the type labels, used in both views.

## VERSION_19
- Removed the pinging teal dot and "Live" label from the dashboard header (`src/components/portal/MetricRibbon.jsx`), shown on the admin Control Center and the teacher Teaching Desk.
- Dropped the now-unused `eyebrow` prop from `MetricRibbon` and from both callers (`AdminDashboardPage.jsx`, `TeacherPortalPage.jsx`). The title's `mt-1.5` top margin went with it so the title sits at the top of the block.

## VERSION_20
- **Gradebook student record: Game Performance beside Quiz Performance** (`GradebookSlot` in `src/pages/TeacherPortalPage.jsx`). Two columns from the `lg` breakpoint up, stacked on smaller screens.
- Game Performance lists every game with its best result, attempt count and a bar, plus a footer with total stars and games played. Game results are fetched for the open student only (`fetchGameProgressForStudents`), with loading and error states.
- New `getGameScore()` + `GAME_SCORE_RULES`: level games score stars earned out of `totalLevels × 3`; Mystery Lab out of 9 stars; Matter State Sandbox as challenges done out of 8.
- **Score is now the primary figure** in both panels: quiz rows lead with "4 / 10 pts" (coloured by grade) with the percentage small beside it; game rows lead with "7 / 9 stars". The quiz footer now shows total points ("12 / 40 pts") with the average % and descriptor as the secondary line.

## VERSION_21
- **Publishing is now per section, limited to the teacher's own sections.** Before, every publish / hide / open toggle wrote one global row, so a teacher changed it for every section, and RLS let any staff member do it.
- New migration `supabase/migrations/20260911000000_section_publish_state.sql` (+ `schema.sql` snapshot):
  - `teacher_sections` — the "My Sections" list, moved out of browser localStorage so the server can check it. The old local list is imported on the teacher's first load.
  - `section_publish_state` — per-section override for each scope (`lessons`, `open`, `quizzes`, `quizzes-individual`, new `lessons-individual`). A section with no row inherits the global `course_publish_state` row, which is now admin-only to write.
  - `can_manage_section()` / `can_manage_student()` / `publish_ids_for()` / `is_staff_admin()` helpers. RLS on `section_publish_state` only accepts writes for sections in the teacher's `teacher_sections`.
  - `is_quiz_open_for()` reads the student's own section state.
  - `quiz_student_access` (per-student quiz re-open) writes are limited to teachers of that student's section.
  - Lessons hidden with the old global `lessons.is_hidden` toggle move into the global `lessons-individual` default, so no section sees a change on deploy.
- `src/lib/publishedWeeks.js` rewritten around one `{ global, sections }` state: `fetchPublishState`, `resolvePublishIds`, `saveSectionPublishIds`, `withSectionPublishIds`, `subscribeToPublishState`. `isQuizLessonHidden` → `isLessonHidden`.
- `src/lib/sections.js`: `fetchTeacherSections`, `addTeacherSection`, `removeTeacherSection`.
- Teacher portal (`TeacherPortalPage.jsx`): Lessons and Quizzes toggles apply to the section picked under Scope, or every section the teacher handles under "All". Weeks that differ between sections show a grey **Mixed** pill. A note above each list names the sections a toggle will change; with no sections added, toggles are disabled and it links to My Sections. The lesson eye-toggle confirm names the sections too. A refused save shows a red dismissible banner and reloads the real state. The Overview's curriculum counts follow the same scope (and add a Mixed cell when needed).
- The trash button on **seed** lessons and quizzes (which hid them for every section) is gone — hiding is the per-section toggle. Trash now only deletes custom lessons/quizzes. `deleteLesson` / `deleteQuiz` are hard-delete only; `setLessonHidden` removed.
- Students: `App.jsx` resolves publish state for the student's `profile.section`; new `HiddenLessonsFilter` (`LessonsDataContext.jsx`) drops lessons hidden for that section from `weeks`. Publish state is re-fetched on sign-in.

## VERSION_22
- Production-readiness pass over the teacher portal.
- `supabase/functions/invite-teacher/index.ts`: removed the `http://localhost:5173` fallback for `SITE_URL`. The function now returns a 500 "SITE_URL is not set" instead of emailing teachers a link to localhost.
- "Show correct answers" switch (`QuizShowAnswersControl` in `TeacherPortalPage.jsx`): the knob classes `translate-x-18px` / `translate-x-2px` aren't valid Tailwind v4 and compiled to nothing, so the knob never moved. Now `translate-x-4.5` (18px, on) / `translate-x-0.5` (2px, off).

## VERSION_23
- **Production blockers from the teacher-portal review, fixed.**
- New migration `supabase/migrations/20260911010000_sections_table.sql`: the `sections` table (signup dropdown + "Add Section") had no migration — it only existed as a comment. Creates it where missing, with RLS (anyone reads, staff insert — a teacher can only record `created_by_role = 'teacher'` — admins delete), and backfills every section name students already have. Adds `is_staff()`.
- New migration `supabase/migrations/20260911020000_student_data_access.sql`:
  - `students`, `student_progress`, `quiz_attempts`, `student_achievements` are readable only by the student themself or staff. Before, every signed-in student could read every classmate's email, student number, progress and quiz answers.
  - `leaderboard_entries(p_since)` RPC returns only what the leaderboard shows (name, avatar, lesson + quiz XP, achievement keys). `src/lib/leaderboard.js` now uses it and still adds achievement XP from the JS catalog.
  - `remove_student_from_section(p_student_id)` RPC: the roster remove button silently did nothing (RLS blocked the update with no error). It now works for students in the caller's own sections and errors otherwise.
- `src/lib/teacher.js`: `fetchTeacherDashboard(sectionNames)` loads only the teacher's sections (progress/attempts filtered through the `students!inner` join) and pages past Supabase's 1000-row response cap (`fetchAllPages`). `removeStudentFromSection` calls the RPC.
- `TeacherPortalPage.jsx`: loads My Sections first, then the dashboard for those sections; re-fetches the dashboard after a section is added or removed.
- `schema.sql` snapshot updated to match.

---
Staged changes: fix(security): scope student data reads to owner/staff, add sections migration, paginate teacher dashboard, fix roster remove
- Avatar editor: pressing anywhere off a sticker now deselects it (handles + dashed outline disappear). `AvatarEditor.jsx` listens for `pointerdown` on the document while a sticker is selected; presses on a sticker frame or inside the Stickers panel (marked `data-keeps-sticker-selection`) keep the selection.

## VERSION_22
- Avatar editor: the red remove handle on a selected sticker now shows a trash icon (`Trash2`) instead of an X. Help text in the Stickers panel updated to match.

## VERSION_23
- Avatar editor: removed the row of placed-sticker chips ("Flower Bunch 1", "Heart 2", …) from the Stickers panel. Stickers are selected by clicking (or tabbing to) them on the preview; the edit card and "Clear all stickers" stay.

## VERSION_24
- Avatar editor: nothing renders below the sticker grid any more. Removed the "sticker space is full" note, the "Editing …" card (width/height/rotation/position sliders, Bring to front, Remove sticker) and "Clear all stickers". Stickers are edited only on the preview (drag, handles, trash button, arrow keys); the `n / 6` counter still shows when the grid is full.
- The Stickers panel no longer keeps a sticker selected, so clicking blank space in it deselects like anywhere else. Dropped the now-unused `CONTROL`, `selected` and `selectedLabel`.
- Commit: Remove sticker edit card and controls below avatar sticker grid

## VERSION_25
- Stopped `VERSIONS.md` conflicting on every merge. New `.gitattributes` sets `VERSIONS.md merge=union`, so when two branches both append entries git keeps both instead of stopping.
- Dropped the shared "Staged changes" footer — the one line every branch rewrote, so it conflicted every time. Each entry now ends with its own `- Commit:` line instead.
- `CLAUDE.md` version-log rules updated to match: number one past the highest in the file, a `Commit:` line per entry, no shared trailing line, and duplicate numbers after a merge are left alone.
- Commit: Stop VERSIONS.md merge conflicts with union merge and per-entry commit lines

## VERSION_26
- Teacher quiz modal: fixed the "Show correct answers" switch (`QuizShowAnswersControl` in `src/pages/TeacherPortalPage.jsx`).
- The switch now holds its own on/off state and flips immediately on click (reverting if the save fails). Before, it only redrew when Supabase realtime echoed the save back to the parent, so it could look stuck until a reload. Same pattern as the Attempts control above it.
- The knob now slides: `translate-x-2px` / `translate-x-18px` aren't Tailwind classes and compiled to nothing; replaced with `translate-x-[2px]` / `translate-x-[18px]`.
- Commit: Fix teacher quiz "Show correct answers" switch not flipping or sliding

## VERSION_27
- Student profile pictures now show in the teacher and admin portals instead of a plain initial.
- `src/lib/users.js` (admin) and `src/lib/teacher.js` (teacher portal) now select `avatar` + `avatar_style` from `students` and pass them on as `avatar` / `avatarStyle`. Staff rows get `null`, so teachers still show their initial.
- Every student initial circle in `AdminDashboardPage.jsx` (Users, Recent Users, Remove User, Students roster) and `TeacherPortalPage.jsx` (dashboard roster, Students, Gradebook, Quiz Checking, the student profile cards) is now the shared `<Avatar>` at the same size (28 / 32 / 36 / 64 px). Teacher-only circles on the admin Teachers screens are unchanged.
- No migration: staff can already read `students`, and the avatar columns exist.
- Commit: Show student profile pictures in teacher and admin portals

## VERSION_28
- Student profile pictures on quiz submissions: the dashboard "Latest submissions" list and the Quiz Checking submission rows (`TeacherPortalPage.jsx`) now show the student's `<Avatar>` instead of an initial. Quiz Checking's amber/teal pending-vs-graded tint on the initial is gone; the "Needs Grading" / "Graded" tabs and grade labels still carry that state in text.
- `fetchTeacherDashboard()` (`src/lib/teacher.js`) attaches `avatar` / `avatarStyle` to each submission from the student it belongs to.
- Every remaining initial circle is a staff member (admin Teachers screens, the portal's own user badge) or the hardcoded landing-page leaderboard sample — none has a student picture to show, so they are unchanged.
- Commit: Show student profile pictures on quiz submission rows

## VERSION_29
- Contact form now really sends: `ContactPage.jsx` had a fake `setTimeout` submit. It now saves name / email / message (plus `user_id` when signed in) through `submitContactMessage`, clears the fields on success, and shows an inline error if the insert fails.
- New `contact_messages` table (`supabase/migrations/20260911000000_contact_messages.sql`, mirrored in `schema.sql`). RLS: anyone may insert (unread, own or null `user_id`); only admins may read / update / delete. Flagged tighten-before-production: anonymous insert has no rate limit.
- New API module `src/lib/contactMessages.js` (submit, list, unread count, mark read/unread, delete).
- New admin **Messages** tab (`src/components/admin/MessagesTab.jsx`): inbox list + reading pane (stacked on mobile), search, All/Unread filters, unread dot + "New" label, relative times, Reply (mailto), Mark read/unread, Delete with inline confirm, loading skeleton, empty and error states.
- `PortalShell` nav items accept an optional `badge` count (pill when expanded, dot when collapsed); the admin Messages item shows the unread count.
- Commit: Save contact messages to Supabase and add admin Messages inbox tab

## VERSION_29
- Merged the teacher portal's **Gradebook** and **Student Progress** screens into one **Gradebook** (`TeacherPortalPage.jsx`). The "Student Progress" sidebar tab and `ProgressSlot` are gone; the dashboard's "All students" link now opens the Gradebook.
- The grade (and its DepEd descriptor: O / VS / S / FS / DNME) now combines quizzes and games: `computeGrade()` = quiz average × `GRADE_WEIGHTS.quiz` + game score × `GRADE_WEIGHTS.game` (50/50). Quiz average = mean best % over quizzes taken; game score = mean earned/max % over games played. A part with no data yet is left out instead of counted as 0.
- Class list: rank, progress, quizzes (avg + taken), games (score + played), combined grade, and engagement status; every column sortable (sort headers are now real buttons) and rows open with Enter/Space. Stats: Class Average, Passed (≥ 75%), Avg Progress, Not Started. "Needs Help" / "On Track" now follow the combined grade.
- Student record: combined grade with the formula spelled out, status, rank, last quiz, pending warning; Quiz Performance + Game Performance; Week-by-Week Activity + Quiz History. The duplicate games list from the old progress screen was dropped.
- `fetchGameProgressForStudents()` (`src/lib/teacher.js`) now pages past the 1000-row cap, since grades depend on every row.
- Commit: Merge Gradebook and Student Progress; grade combines quizzes and games

## VERSION_30
- Gradebook student record (`TeacherPortalPage.jsx`): removed the Week-by-Week Activity and Quiz History panels.
- Quiz Performance now lists only the quizzes the student has taken (with an "Awaiting grade" note when one is pending). Untaken quizzes sit in a collapsible "Not attempted · N" section at the bottom of the same panel, collapsed by default.
- Game Performance now lists only the games played; unplayed games are in a collapsible "Not played yet · N" section in the same panel. Both use native `<details>`, so they're keyboard-accessible, and the chevron doesn't animate for reduced motion.
- Commit: Gradebook record: show only taken quizzes/played games, collapse the rest

## VERSION_31
- Rebuilt the course to follow the Grade 7 (MATATAG) curriculum in `SCIQUEST-TOPICS.pdf`: 20 weeks, 33 lessons, with lessons-per-week now varying (3, 2, 2, 1, 2, 2, 2, 2, 1, 0 …) instead of a fixed 3.
- **Weeks 1 and 2 are unchanged** at the developer's request — they keep their original lessons and ids (`lesson-1` … `lesson-5`) and all five shipped signature widgets.
- Weeks 3–19 rewritten with new content and a new id scheme (`w03-l1`, `w03-l2`, …) so no stale teacher-override or progress row in Supabase can land on the wrong topic. Weeks 10 and 20 are periodical-examination weeks and now carry `lessons: []`.
- New lessons written for the four performance tasks (comic strip, solution detectives, acids/bases at home, science fair, 3D diorama); prior 3-lessons-per-week content merged where the curriculum consolidates it (e.g. old lessons 7–9 became the single Week 4 lesson on changes of state).
- Quiz banks `quizzesweek-03.js` … `quizzesweek-20.js` re-keyed to the new lesson ids and consolidated to match; weeks 10 and 20 export empty objects so the aggregator in `quizzesweek-01.js` still spreads them.
- Fixed `isWeekFullyCompleted()` in `src/lib/lessonGating.js`: a week with zero lessons now counts as complete. Previously an empty Week 10 would have permanently locked Week 11, since there is no quiz to submit.
- Fixed a divide-by-zero in `src/pages/LessonsPage.jsx` — an examination week's card showed `NaN%` progress and reported itself fully done.
- Fixed the corrupted `lessonsweek-19.js`, where a bad find/replace had turned every "Web"/"web" into the literal string `null` ("Food Chains and Food nulls").
- Commit: Restructure lessons and quizzes to the MATATAG Grade 7 curriculum (weeks 1-2 untouched)

## VERSION_32
- Made the database the thing teachers actually edit, instead of the hardcoded files in `src/data/`.
- New migration `supabase/migrations/20260912000000_recurriculum_ids.sql` (reference data + cleanup only, no content):
  - Rebuilds `curriculum_lessons` for the 33 current lesson ids. **This was a security regression**: the table still mapped `lesson-1` … `lesson-60`, so every new `wNN-lN` id resolved to NULL in `quiz_week_for_lesson()` and fell back to the client-supplied `week_id` — reopening the hole that `20260910010000_enforce_quiz_availability.sql` was written to close. It also still mapped `lesson-28..30` to week-10, now an exam week with no lessons.
  - Deletes orphaned seed-override rows (`is_custom = false`) in `lessons` / `quizzes` whose id is no longer in the curriculum. Teacher-authored lessons (`is_custom = true`) are preserved.
  - Strips dead lesson ids out of `section_publish_state.item_ids` for the `lessons-individual` and `quizzes-individual` scopes.
  - Leaves `quiz_attempts`, `lesson_interactions` and `student_progress` untouched — no student loses a score or XP.
- New `scripts/seed-curriculum.mjs` + `npm run seed:curriculum`: upserts all 33 lessons and 33 quizzes from `src/data` into the `lessons` / `quizzes` tables, so the portal edits real DB rows. Content rows are deliberately kept out of migration history (`.claude/rules/database.md`), while the reference table stays in a migration as it already was.
  - Loads `src/data` through Vite's `ssrLoadModule`, since those modules import `.jpg`/`.webp` assets that plain Node cannot resolve. Stored asset URLs are re-resolved by filename at runtime by `resolveLessonImage()`.
  - Preserves teacher edits by default (skips rows whose `updated_at` has moved past `created_at`); `--force` overwrites, `--dry-run` reports without writing.
  - Requires `SUPABASE_SERVICE_ROLE_KEY` — RLS restricts writes on these tables to teacher/admin staff.
- No schema change: the `lessons` / `quizzes` tables, their teacher-only RLS policies, and the editor CRUD already existed.
- Commit: Seed lessons and quizzes into Supabase and re-point curriculum reference data

## VERSION_33
- **Incident repair.** A `supabase db push` found the remote migration-tracking table empty (the schema had been applied by hand via the dashboard), so it replayed history from the start, recorded `0001` and `0002` as applied, then aborted on `0003` with `cannot drop columns from view (SQLSTATE 42P16)`.
- `0001` and `0002` are idempotent for tables but not for policies — both `drop policy ... create policy ...`, which silently reverted three policies to their original permissive definitions and undid two later security migrations:
  1. `quiz_attempts.own_attempt_insert` lost its `is_quiz_open_for(...)` term, so a student could submit an attempt for a **closed** quiz through the API.
  2. `quiz_attempts.auth_read_attempts` (`using (true)`) came back; since RLS policies are OR-ed, it overrode `own_or_staff_read_attempts` and every student could read every other student's attempts.
  3. `students.auth_read_students` (`using (true)`) came back, re-exposing every student's email and student number.
- New `supabase/migrations/20260912010000_repair_policy_regressions.sql` drops the two resurrected permissive policies, reasserts the `own_or_staff_read_*` pair, and restores `own_attempt_insert` with the availability check. Guards on `is_quiz_open_for` existing so it fails loudly rather than silently leaving the hole open.
- Verified undamaged: `handle_new_user`, the `student_progress` FK, `own_student_update`, `auth_read_staff`, `own_staff_update` (never redefined by a later migration), and the `student_progress` / `student_achievements` read policies (never touched by `0001`/`0002`). `0003` aborted inside its own transaction, so none of it applied.
- No application code changed; `schema.sql` already described the correct end state.
- Commit: Repair RLS policy regressions caused by replaying migrations 0001 and 0002

## VERSION_34
- Merged `main` into `markbranch`. The only conflict was a modify/delete on `VERSIONS.md`: PR #125 (`5e5f1b7`) deleted the file, its `.gitattributes` union-merge rule, and the CLAUDE.md version-log section, while this branch had appended VERSION_33. `merge=union` cannot resolve modify/delete, which is why GitHub refused to auto-merge.
- Kept the version log: restored `VERSIONS.md` (full history + VERSION_33), `.gitattributes` (`VERSIONS.md merge=union`), and the CLAUDE.md "Version log" section.
- Everything else from `main` merged cleanly and was taken as-is — `src/pages/ProfilePage.jsx` (own-row + XP-to-top-10 leaderboard) and `INTERACTIVE_SECTIONS.md`.
- Commit: Merge main into markbranch, keeping VERSIONS.md and its union-merge rule

## VERSION_35
- **Navbar leaderboard button.** Added a trophy button next to the dark-mode toggle (desktop and mobile) in `src/components/layout/Navbar.jsx` that opens a modal leaderboard, so a student never has to walk to their profile to see the section standings.
- New `src/components/modals/LeaderboardModal.jsx`: same ten slots, same Week/Month/All periods, same dense ranking, own-row-outside-top-10 and opt-out notice as the profile board. It reads through `fetchLeaderboard()` and `useAuth()` itself, so nothing was threaded through `App.jsx`. Signed-out visitors get a "log in to see this" line rather than an empty board.
- **The profile leaderboard was not touched** — this is a duplicate for quick access, not a move.
- Navbar row is now a `grid-cols-[1fr_auto_1fr]` instead of `flex justify-between`, so the five centre nav links stay exactly centred however wide the logo or the right-hand controls get.
- **Wave 2 of the signature interactives (weeks 3–7) — seven new widgets**, all using `SimLayout` + `Stage`, all registered in `interactive/signatureWidgets.js` and pinned to their lesson via a `signature` block in `src/data/lessonsweek-0N.js`:
  - `phase-bench` (w03-l1) — one energy slider takes a live canvas of particles from a Bose–Einstein condensate through solid, liquid and gas to plasma, where ions and free electrons separate.
  - `heating-curve` (w04-l1) — hold-to-heat plots the temperature curve live beside the lattice; cooling walks the head of the curve back down, and the vacuum pump swaps in the one-plateau sublimation route.
  - `investigation-rig` (w05-l1) — the investigation as a conveyor. Pull a stage out and the belt keeps turning while the sample jams at the gap; the second-variable lever tangles the cause arrows and the machine delivers "?".
  - `meniscus-bench` (w05-l2) — real parallax: the sightline crosses the near-wall scale, so a wrong eye height produces a wrong number. The balance beside it reads 2.40 g with an empty pan until it is tared.
  - `solubility-beaker` (w06-l1) — sugar transfers from pile to solution on a fixed tick until it hits the limit; the marker sits below, on, or above the solubility curve, and the stirrer and crusher move only the rate.
  - `dilution-jar` (w07-l1) — particles live in normalised coordinates, so adding water genuinely spreads them without removing one; the % m/m readout falls as it happens.
  - `titration-drip` (w07-l2) — pH solved from the water equilibrium, so the needle crawls for thirty drops and jumps on the fortieth. H⁺ and OH⁻ pair into water, salt builds on the flask floor, phenolphthalein flips one drop past neutral.
- Reduced-motion handling for the canvas widgets: no `rAF` loop, but the draw function is stashed in a ref and repainted once per control change, so the picture still answers the slider instead of freezing at mount.
- `INTERACTIVE_SECTIONS.md` progress tables updated — Wave 2 done, 12 of 28 shipped, Wave 3 (weeks 8–13) next.
- Commit: Add navbar leaderboard modal and ship Wave 2 signature interactives for weeks 3-7

## VERSION_36
- **Dev-only "unlock every lesson" flag**, so the whole course can be walked one lesson at a time without sitting 33 quizzes.
- `src/lib/lessonGating.js` exports `UNLOCK_ALL = import.meta.env.DEV && import.meta.env.VITE_UNLOCK_ALL === 'true'`, and `isWeekUnlocked()`, `isLessonUnlocked()` and `weekLockReason()` short-circuit on it. Double-guarded by `import.meta.env.DEV`, so the variable cannot open the gates in a production build.
- `src/components/LessonTemplate.jsx` lesson-tab nav honours the same flag — without it only the week grid would open and lesson 2+ tabs inside each week would stay locked.
- Usage: add `VITE_UNLOCK_ALL=true` to `.env.local` and restart `npm run dev`. `.env.*` is already gitignored.
- Nothing else changed: quiz publish state, per-lesson hiding, XP and progress recording all behave exactly as before.
- Commit: Add dev-only VITE_UNLOCK_ALL flag to open every week and lesson

## VERSION_37
- **Wave 3 of the signature interactives (weeks 8–13) — seven new widgets**, all using `SimLayout` + `Stage`, all registered in `interactive/signatureWidgets.js` and pinned to their lesson via a `signature` block in `src/data/lessonsweek-NN.js`:
  - `equipment-bench` (w08-l1) — four instruments that actually work. The collar pulls the burner's yellow flame into a blue cone (temperature computed off the air setting), the balance pan overshoots on a damped spring before the reading settles, the funnel passes clear filtrate into the beaker while the mud stays on the paper, and the microscope's field of view is really blurred by an SVG Gaussian.
  - `hazard-cabinet` (w08-l2) — opening a bottle plays its symbol out: the corrosive bores through a steel plate, the flammable vapour reaches a spark a metre away, one drop of toxic spreads through a fish tank, an ember flares on oxygen alone. A second view is a lab floor where three hazards grow worse on their own until tapped (or fixed from the keyboard-reachable panel buttons).
  - `focus-scope` (w11-l1) — blur is `|stage − focal plane| ÷ depth of field`, so 4× forgives the coarse knob and 40× does not: one coarse step is two micrometres, the sharp band is under one, and the objective goes through the slide. The coverslip traps bubbles when it is dropped flat and none when it is lowered on an edge.
  - `scope-through-time` (w11-l2) — one year slider, resolution log-interpolated between Hooke 1665, Lister 1830 and Ruska 1933. Colour fringing is what an uncorrected single lens does; a structure is drawn only if it is bigger than the resolution limit, so the nucleus and then the ribosomes appear as the student scrubs.
  - `scope-field` (w12-l1) — six specialised cells drift under the objective and the view follows the one you pick while it keeps moving. Past 2.5× the interior resolves — or, in the two bacteria, does not: a loose nucleoid and ribosomes, with nothing enclosing them.
  - `cell-cutaway` (w12-l2) — the organelles are stations on one production line and every travelling dot belongs to one leg of it. Switching a station off stops only the legs downstream, and the exported-proteins-per-minute readout drops to zero at whichever station broke first.
  - `cell-morph` (w13-l1) — one slider morphs animal into plant; shared structures use coordinates that do not involve the morph value at all, so they visibly never move. The water slider then swells both: the plant cell's volume stalls and its turgor reading climbs against the wall, the animal cell lyses.
- Two lint lessons from the React Compiler rules, recorded in `INTERACTIVE_SECTIONS.md`: reading `ref.current` during render is an error (`react-hooks/refs`), so a reduced-motion flag that render needs is seeded into `useState` instead; and all seven widgets drive motion from a single `setTick` interval with every coordinate derived in render, rather than a `rAF` loop plus refs.
- `cell-morph` was specified as a possible GSAP candidate and shipped without it — the morph is slider-driven and the burst is a fourteen-step one-shot timer, so a tween library would have added a dependency for nothing.
- `INTERACTIVE_SECTIONS.md` progress tables updated — Wave 3 done, 19 of 28 shipped, Wave 4 (weeks 14–19) next.
- Commit: Ship Wave 3 signature interactives for weeks 8-13

## VERSION_38
- **Back-to-top button inside a lesson.** A floating "↑ Top" button appears once the reader is more than 640 px down and scrolls smoothly back to the start. Added in `src/components/LessonTemplate.jsx`: `TOP_BUTTON_AFTER_PX` at module scope, a `showTopButton` state fed by the scroll listener that already drives the progress bar (no second listener), and the button itself as the last child of the page wrapper.
- Placed bottom-right at `z-30`, deliberately below the XP toast (`z-50`) and the notification bell (`z-40`), so it can never cover either. It fades and slides in rather than popping, and is `pointer-events-none` while hidden.
- **Wave 4 of the signature interactives (weeks 14–19) — nine new widgets**, completing the set. Every one of the 28 content lessons now has a signature simulation; the five performance-task lessons deliberately have none.
  - `surface-volume` (w14-l1) — the fed shell is a fixed 20 µm however big the cell gets, so growing it grows the starved core instead. Surface area, volume, SA∶V and the fed percentage are all computed off the radius, and dividing halves the volume so the core visibly shrinks.
  - `cycle-dial` (w14-l2) — one dial. Chromosomes grow their second chromatid across S phase and the DNA-amount graph steps up with them, nowhere else. Damaged DNA does not warn: the slider physically stops at the G₂ checkpoint until it is repaired.
  - `mitosis-run` (w15-l1) — condensation, alignment, chromatid separation and cytokinesis are each a pure function of the scrub position, so dragging backwards runs the division in reverse rather than replaying a recording. Plant/animal switches the ending between a cleavage furrow and a cell plate.
  - `crossover-lab` (w15-l2) — four chromatids, six loci. The two inner strands swap everything below the crossover index, so moving it by one gene changes two of the four gametes on screen. The counter shows the halving happening at meiosis I and *not* again at meiosis II.
  - `fusion-bench` (w16-l2) — the chromosome total is the sum of the two slots. 23 + 23 gives a zygote that starts cleaving on its own with 46 in every new cell; loading a body cell gives 69 and a zygote drawn as the failure it is.
  - `clone-bench` (w17-l1) — binary fission, budding, fragmentation and vegetative propagation each animate on a real organism. The field they fill is genetically identical, so the disease sweep leaves no survivors.
  - `variation-batch` (w18-l1) — twelve offspring from a deterministic hash of the batch seed, pulled toward the parents' midpoint, so moving a parent slider shifts the whole spread. The same disease grips one band of shell tones and the spread reaches past it.
  - `energy-flow` (w18-l2) — which organisms are fed is recomputed every render by walking from the sun along the arrows that currently point the right way. Reversing one starves everything behind it and its packets stop; the web switch gives the hawk a second route that survives losing the frog.
  - `ten-percent` (w19-l1) — tier widths are the cube root of the surviving fraction, so the pyramid shape is a consequence of the 90% losses rather than a drawing. A carbon atom runs the closed nutrient loop beside it.
- Third React Compiler lint lesson, recorded in `INTERACTIVE_SECTIONS.md`: a hoisted helper called inside a `useEffect` that sits above its declaration is an **error** (`Cannot access variable before it is declared`), not a warning. `win` / `mark` / `finish` now sit above the first effect that calls them.
- Warning count is back to the pre-existing baseline of 10: the three new `exhaustive-deps` warnings were fixed properly rather than left, by wrapping `win` / `mark` in `useCallback` and listing them in the effect deps.
- `mitosis-run` and `crossover-lab` were both flagged as GSAP candidates in the plan and both shipped without it — every position is derived from the control value, so there was nothing left for a tween library to do.
- `INTERACTIVE_SECTIONS.md` updated — all four waves done, 28 of 28 shipped, no "next three".
- Commit: Add lesson back-to-top button and ship Wave 4 signature interactives for weeks 14-19

## VERSION_39
- Removed the Section Leaderboard card from `src/pages/ProfilePage.jsx`. It duplicated the navbar's `LeaderboardModal`, and the profile page is for the student's own progress.
- Subject Progress now spans the full width. The two-column grid that held it next to the leaderboard is gone.
- Deleted the code only the card used: the `LEADERBOARD_PERIODS` / `PERIOD_API` constants, the `activePeriod` / `board` / `boardLoading` state, the per-period fetch effect, `renderBoardRow`, the top-10 slot logic, and the `LeaderboardRank` / `TrendingUp` imports.
- Kept the "Section Rank" quick stat (it still reads the all-time board) and the "On the leaderboard / Hidden" toggle in the profile header.
- Commit: Remove duplicate section leaderboard from profile page

## VERSION_40
- Subject Progress and Recent Activity now sit side by side in `src/pages/ProfilePage.jsx`: one `grid lg:grid-cols-2 gap-8` row. They stack on smaller screens.
- Recent Activity moved up above My Quizzes to share that row. Page order is now Stats, then Subject Progress + Recent Activity, then My Quizzes, then Achievements.
- Both cards got `h-full` so they stretch to the same height when one has more rows.
- Commit: Show subject progress and recent activity side by side on profile page

## VERSION_41
- Profile header: the player card is now the same height as the right-hand column (Quick Stats, Current Focus, Member Since) in `src/pages/ProfilePage.jsx`. It used to stop short.
- Removed `items-start` from the header grid so both columns stretch to the taller one. The player card is now `flex flex-col`.
- The Achievements label got `mt-auto`, so it and the badge row sit at the bottom of the card and line up with the bottom of Member Since. The extra space goes above them, below the XP bar.
- Commit: Align profile player card height with the sidebar cards

## VERSION_42
- Moved the leaderboard visibility toggle from under the student's section name to the right end of the Quick Stats heading in `src/pages/ProfilePage.jsx`. It now sits directly above Section Rank, the value it hides.
- The toggle is now a borderless icon + text button: "On leaderboard" or "Hidden". It keeps a 44px tap target, and `-my-3` stops that from making the header taller. It has an `aria-label` and `aria-pressed` for screen readers.
- The profile card's name block is back to name, streak and section only.
- Commit: Move leaderboard visibility toggle into the Quick Stats header

## VERSION_43
- Reverted the equal-height player card from VERSION_41 in `src/pages/ProfilePage.jsx`. With the leaderboard toggle gone, stretching the card left a large empty gap between the XP bar and Achievements.
- Put `items-start` back on the profile header grid, removed `flex flex-col` from the player card, and removed `mt-auto` from the Achievements label. The card is only as tall as its content again.
- Commit: Revert equal-height profile card to remove empty space

## VERSION_44
- Plant Cell Level 1 (Power the Cell) now uses the matter-state sandbox layout: top bar, left info sidebar, grid stage and bottom control bar. It reuses the sandbox's global `sq-*` shell classes from `src/index.css` without editing them, and nothing in `src/games/matter-state-sandbox/` was touched.
- New `src/games/plant-cell/ui/LabFrame.jsx` holds the shell:
  - Top bar: Exit, "Level 1 — Power the Cell · objective", and theme, pause and restart icon buttons.
  - A Paused popup with a Resume button.
- `levels/PowerTheCell.jsx` now fills that shell:
  - Sidebar: an orange objective card with a time-survived bar and seconds left, the coaching line, and the health, glucose, cell water and soil water meters in a stats card.
  - Stage: photosynthesis rate, limiting factor and oxygen as small text in the top-left, an "Inside a cell" / "Whole plant" pill in the top-right, and the plant or cell drawing above the equation strip.
  - Bottom bar: Sunlight, Water from roots and Stomata sliders side by side, with one-line hints.
- `index.jsx` passes `onRestart` to Level 1 so the restart button starts a fresh run.
- `styles.css` got a `pc-lab-*` block covering the parts the sandbox shell has no class for. On screens 768px or narrower, the sliders stack, the meters become a 2-column grid, and the top-bar buttons grow to 44px.
- Levels 2 and 3 are unchanged and still use `RunFrame`. No "Saved" pill: this game only saves when a run ends.
- Commit: Give Plant Cell Level 1 the sandbox-style layout

## VERSION_45
- Plant Cell Level 1 (Power the Cell) now plays like the matter-state sandbox. There is no 30-second timer. Instead there are 5 quests, each completed by holding a condition for a few seconds: Open the stomata, Turn up the sun, Draw water from the roots, Find the limiting factor, and Full power. They live in `quests[]` in `src/games/plant-cell/data/levels.js`.
- The left sidebar lists the quests using the sandbox's `ChallengePanel`, imported as-is. The active quest shows a hold-progress bar, and finished quests get a check mark. Clicking a quest makes it active.
- The new `src/games/plant-cell/ui/QuestModal.jsx` pops up when a quest completes. It shows the quest's science note plus Keep exploring and Next quest buttons, and the sim pauses while it is open. After the last quest it also shows the level's stars and debrief, with a Back to levels button.
- The run no longer ends when the quests are done; it only ends if the cell dies. Finishing every quest saves the `l1` level row, which keeps unlocks, XP and the Sun Catcher achievement working. Each quest also saves its own row.
- Quests from earlier sessions load already ticked, and a level finished before quests existed shows all of its quests ticked.
- Matter State Sandbox: challenges finished in earlier sessions now show a check mark when you re-enter a level. The level opens on the first unfinished challenge, or free explore if all are done. The only file changed is `src/games/matter-state-sandbox/index.jsx`.
- Commit: Turn Plant Cell level 1 into sandbox quests and tick saved challenges in both games

## VERSION_46
- Fixed Plant Cell Level 1 crashing to a blank cream screen right after "Start photosynthesis". The React Compiler reads `celebration.nextQuest` during render to memoise `handleNextQuest` in `src/games/plant-cell/levels/PowerTheCell.jsx`, and `celebration` is `null` until a quest completes. The handler now reads `celebration?.nextQuest ?? null`.
- Temporary crash/layout probe used to find it (`src/games/plant-cell/ui/DebugProbe.jsx` and its wiring in `index.jsx`) was removed again.
- Commit: Fix Plant Cell level 1 crash from null quest celebration under React Compiler

## VERSION_47
- Plant Cell Levels 2 and 3 now play like Level 1: the same sandbox layout (top bar, quest list on the left, stage, bottom controls), 5 quests each with the check-mark list and quest popup, and no ending except a dead cell.
- The quest logic moved out of Level 1 into the new `src/games/plant-cell/engine/useQuests.js`, which all three levels use. `ui/LabFrame.jsx` now draws the quest list, the Whole plant / Inside a cell toggle, the stage and the quest popup, so each level only supplies its readings, drawings, caption and controls.
- Level 2 (Keep It Alive): no 55-second weather clock. The player picks the weather (Mild, Heavy rain, Drought, Salty soil) in the bottom bar, next to the channels slider and the vacuole Store / Release buttons. Quests: Make it rain, Bank water in the vacuole, Test the cell wall, Survive salty soil, Ride out a drought. Stars come from the share of the run spent in the healthy turgor band. `stepOsmosis` now takes the picked weather instead of a clock.
- Level 3 (Cell Emergency): tests, organelle picks and the diagnosis button sit in the bottom bar; monitors and evidence sit in the sidebar. Quests: Run a test, Rule something out, Name the fault, Repair the organelle, Nurse the cell back. A solved case no longer ends the level; "Open a new case" loads the next fault. Stars come from wrong calls in the case that finished the level.
- Plant cell's bottom control row now sizes to its content (at least 132px, at most 45% of the screen) so Level 3's buttons fit.
- Removed code nothing used any more: `ui/RunFrame.jsx`, `ui/ViewTabs.jsx`, `ResourceSlider`, `currentWeather`, and their CSS.
- Commit: Convert Plant Cell levels 2 and 3 to sandbox-style quests

## VERSION_48
- Rebuilt Plant Cell Level 2 (Keep It Alive) so it only uses what the Week 12 and 13 lessons teach, in plain words students can follow without a teacher explaining.
- Removed everything the lessons don't cover: the salt-concentration numbers, the membrane-channels slider, the vacuole Store / Release buttons, cytoplasm water, cell health and dying, stars from a "healthy band", and the stomata / carbon dioxide / water-vapour art in the plant picture (`PlantView` got a `showLeafGas` prop; Level 1 still shows it).
- New controls: "Around the cell" (Pure water / No water / Salty water) and "Show" (The plant / Plant cell vs animal cell).
- The stage shows two pictures side by side: the whole plant next to a close-up plant cell, or a plant cell next to an animal cell in the same water. The new `ui/WaterCell.jsx` draws them in the lesson widget's style, with a labelled cell wall and a central vacuole that visibly fills and shrinks. The animal cell swells and bursts.
- The sidebar has a plain one-sentence explanation of what is happening now, a vacuole meter ("Full — firm" / "Part full" / "Low — wilting") and the lesson's key terms.
- New quests, taken from the lesson scenarios: Let the plant wilt, Water it back up, Fill the cell completely, Plant cell vs animal cell, Salty water. The level can't be failed, so finishing it gives 3 stars.
- New `engine/water.js` replaces `engine/osmosis.js`. LabFrame hides the Whole plant / Inside a cell toggle when a level doesn't use it.
- Commit: Rebuild Plant Cell level 2 around the vacuole, turgor and cell wall lessons

## VERSION_49
- Cleaned Plant Cell Levels 1 and 3 so they only use what the Week 12 and 13 lessons teach, like Level 2.
- Level 1 (Power the Cell): "Stomata open" is now a plain Carbon dioxide slider, and "Water from roots" is now just Water. Removed the untaught rules: water lost through stomata, soil draining and refilling, and "limiting factor". Photosynthesis still needs all three ingredients, and the cell still uses glucose for energy. Sidebar meters are now Cell health and Glucose store. New quests: Turn on the sunlight, Give it water, Add carbon dioxide, Take one away, Make lots of glucose. The briefing and debrief now mention chlorophyll and mitochondria, as the lessons do.
- The whole-plant picture (`ui/PlantView.jsx`) no longer draws the stoma close-up, its callout or water vapour; the `showLeafGas` prop is gone.
- Level 3 (Cell Emergency): removed the tracer dye test, and renamed "Stain the nucleus" to "Check the nucleus and its DNA". Test results and reasoning no longer mention channels, osmosis or dye. The membrane case is now solved from the pure-water and salty-water tests.
- Every level's sidebar now shows the lesson's key terms (`keyTerms` in `data/levels.js`, drawn by `ui/LabFrame.jsx`).
- Commit: Keep Plant Cell levels 1 and 3 to lesson content and show key terms in every level

## VERSION_50
- Reworked Plant Cell Level 2 from a watch-the-meter sandbox into "Predict, Then Test". Each quest is now a round: a plant or animal cell goes into pure water, salty water or no water, the player picks what will happen (stays firm / bursts / shrinks), then runs the test and watches.
- A wrong prediction shows what really happened, explains why, and lets the player predict again. Stars now come from wrong predictions (`starsByMisses` in `data/levels.js`), so Level 2 is no longer an automatic 3 stars.
- Six rounds: plant cell in pure water, plant cell in salty water, animal cell in pure water, a shrunken plant cell in pure water, animal cell in salty water, and a plant with no water.
- New screen `levels/PredictThenTest.jsx` replaces `levels/KeepItAlive.jsx`. `engine/water.js` now steps one cell at a time (`createCellState`, `stepCell`, `outcomeOf`). Reuses the existing WaterCell and PlantView art.
- Commit: Rework Plant Cell level 2 into a predict-then-test round game

## VERSION_51
- Plant Cell Level 2 is now "What Happens If?" — a prediction level on Level 1's photosynthesis, replacing the cell wall / animal cell / water rounds.
- Five rounds, each asking "What do you think will happen if…?": the sunlight is blocked, the plant gets no water, the stomata close (no carbon dioxide), the sunlight dims to 20%, and everything is turned up to full.
- Each round: the plant runs normally while the player picks one of three answers, then "Let's see it happen" makes the change and plays it for 5 seconds in the plant and cell views. A right answer completes the quest; a wrong one highlights the right answer, explains why, costs a star and offers Try again.
- Rounds, questions, answers and explanations all live in `data/levels.js` (`quests[].question`, `change`, `choices`). `levels/PredictThenTest.jsx` now runs on `engine/photosynthesis.js`. `engine/water.js` and `ui/WaterCell.jsx` are no longer used by any level.
- Commit: Turn Plant Cell level 2 into What Happens If? photosynthesis predictions

## VERSION_52
- Plant Cell level briefing now opens over the level list instead of a blank screen: `index.jsx` keeps `LevelSelect` mounted behind `EducationalModal` during the brief stage.
- `.pc-modal` in `styles.css` blurs what is behind it (`backdrop-filter: blur(6px)`) and its dark tint is lighter (0.45 → 0.32) so the level cards stay visible.
- Commit: Blur the level list behind the Plant Cell briefing popup

## VERSION_53
- Mystery Lab expedition map now fills its whole card. `.ml-world` in `expedition.css` was locked to a 10:7 box sized from the card's height (`min(100%, calc((100cqh - 35px) * 10 / 7))`), which squeezed the map into the middle and left empty bands down both sides; it is now `width: 100%; height: 100%`.
- Dropped the now-unused `container-type` rules that only existed to feed that calculation.
- Commit: Make the Mystery Lab map fill its card instead of sitting squished in the middle

## VERSION_54
- Fixed the Mystery Lab map looking zoomed in after VERSION_53: sprite widths were percentages of the map's width, so widening the map magnified every tree, pond and building by roughly 40%.
- `ExpeditionMap.jsx` now sizes every sprite off the map's height via `spriteWidth()` (`calc(<n> * 10cqh / 7)`), so sprites stay at their designed size at any card shape and the landmarks spread out instead of crowding. `.ml-world` declares `container-type: size` to make that work, and the factory smoke is sized the same way.
- Commit: Size Mystery Lab map sprites off the map height so a wide map does not zoom in

## VERSION_55
- Removed the `lab-bench` table sprite drawn over the Lab Tent on the Mystery Lab map (`ExpeditionMap.jsx`).
- Commit: Remove the bench sprite from the Mystery Lab map tent

## VERSION_56
- Mystery Lab opening screen now runs full-bleed: added `full-bleed` class on `<main className="screen">` when `screen === "opening"` (src/games/mystery-lab/index.jsx) and matching CSS (`.screen.full-bleed` drops the 1280px max-width + page padding; `.ml-opening-card` drops radius/border/shadow) in src/games/mystery-lab/styles.css.
- Commit: Make Mystery Lab opening screen edge-to-edge full-bleed

## VERSION_57
- Every Mystery Lab screen now spans the full window: dropped `max-width: 1280px` + `margin: 0 auto` from `.screen` in src/games/mystery-lab/styles.css (page gutter padding kept for the card screens; opening stays padding-0 full-bleed).
- Commit: Let all Mystery Lab screens span the full window width

## VERSION_58
- Mystery Lab cutscene (intro) screen now full-bleed too: `full-bleed` class extended to `screen === "intro"` in src/games/mystery-lab/index.jsx, and the intro stage's `borderRadius: 20` dropped in src/games/mystery-lab/screens-a.jsx.
- Commit: Make the Mystery Lab intro cutscene run edge-to-edge

## VERSION_59
- Redesigned Mystery Lab's opening screen as a measured case-file layout with a clear title and investigation CTA, compact scientific-method sequence, and grouped case metadata.
- Rebuilt the hero art as one grounded pond scene with a shared horizon, factory, healthy and polluted ponds, and a wider Detective Hoot welcome bubble; the scene now follows light and dark theme tokens and respects reduced motion.
- Commit: Redesign the Mystery Lab opening case file

## VERSION_60
- Reimagined the Mystery Lab opening as a single lively, full-bleed Maple Creek map: the generated art keeps a calm left-side clearing for the live case-file UI and shows the factory, contaminated runoff, both ponds, wildlife and Detective Hoot together on the right.
- Restyled the live title with a chunky game-display treatment and retained the controls, accessible text, dark-theme contrast wash, and short-screen CTA behavior.
- Commit: Turn the Mystery Lab opening into a full illustrated map

## VERSION_61
- Fixed the Mystery Lab opening map failing to render by making it an explicit, base-URL-aware `<img>` layer below the UI, with its contrast wash rendered as a separate layer.
- Commit: Fix the Mystery Lab opening map rendering

## VERSION_62
- Fixed the opening map crop: it now preserves the complete generated landscape, anchored to the right beside the case-file clearing, instead of using `cover` to cut off its top and bottom.
- Commit: Show the complete Mystery Lab opening map

## VERSION_63
- Made the opening map span the full wide hero without a visible fitted-image edge or crop, and softened its saturation so it sits more naturally with SciQuest's flatter game UI.
- Commit: Extend the Mystery Lab opening map across the hero

## VERSION_64
- Replaced the opening map with a purpose-built panoramic, flatter game illustration. Its single watershed now visibly runs from the factory outlet through polluted Pond A and downstream to healthy Pond B, with the left-side case-file clearing kept open.
- Commit: Regenerate a coherent panoramic Mystery Lab map

## VERSION_65
- Rebuilt the opening background as two separate pond vignettes: factory runoff terminates at polluted Pond A, while Pond B sits beyond a tree-and-ridge divider with no shared stream or water connection.
- Commit: Separate the Mystery Lab opening pond locations

## VERSION_66
- Added a transparent, hand-lettered title-lockup asset for “The Dying Pond Mystery” and now render it inside the opening screen's semantic H1.
- Commit: Add a custom Dying Pond title lockup

## VERSION_67
- Removed the opening's premise and Hoot quote copy, leaving the title and actions as the focus.
- Added transparent generated investigation and case-briefing emblems to the two real opening buttons.
- Commit: Focus the Mystery Lab opening actions with custom button art

## VERSION_68
- Mystery Lab opening: removed the light-mode cream fade over the map art (`--opening-map-wash: none` in src/games/mystery-lab/styles.css; dark-mode wash kept for text contrast).
- Removed the "Episode 01 · Grade 7 Science" tag above the title (src/games/mystery-lab/screens-a.jsx) and its now-unused `.ml-opening-episode` CSS rule.
- Commit: Drop title fade and episode tag from Mystery Lab opening

## VERSION_69
- Mystery Lab opening title lockup now bobs gently: added the existing `float` class (`ml-float-y`, 4s, ±6px + ±1° tilt) to the title `<img>` in src/games/mystery-lab/screens-a.jsx; already disabled under `prefers-reduced-motion`.
- Commit: Animate Mystery Lab opening title with a gentle bob

## VERSION_70
- Mystery Lab opening: the "01 Observe → 04 Conclude" step line now sits on a solid paper pill (bg `--bg-paper`, border, card shadow, 13px `--text`) so it reads over the map art; step numbers use `--primary` in dark mode for contrast (src/games/mystery-lab/styles.css).
- Commit: Put Mystery Lab opening step line on a readable paper pill

## VERSION_71
- Mystery Lab opening buttons: "Case briefing" is now a solid paper button (bg `--bg-paper`, 2px `--primary` border, 4px `--primary-d` press shadow) sized to match "Start Investigation"; both opening buttons get a yellow `:focus-visible` ring (src/games/mystery-lab/styles.css).
- Commit: Make Mystery Lab opening buttons solid and matched

## VERSION_72
- Mystery Lab opening: removed the "01 Observe → 04 Conclude" step pill under the buttons (JSX + `MissionStep` helper in src/games/mystery-lab/screens-a.jsx, `.ml-opening-pills` / `.ml-opening-step` rules in src/games/mystery-lab/styles.css).
- Commit: Remove the method-steps pill from Mystery Lab opening

## VERSION_73
- Mystery Lab cutscene: dropped the flat vector props that doubled up on the painted backdrops — sun disc, static/animated clouds and all 30 `<Tree>` sprites on the Peaceful and Mission panels, plus the grove frame and prop SVGs on Mission (src/games/mystery-lab/screens-a.jsx).
- Foliage frames (`foreground-grove.png`, `alarm-marsh-frame.png`) no longer use `scaleY()` — they keep their painted aspect and are widened to 116% / sunk below the stage so the canopies crop off the top instead of looking squashed (src/games/mystery-lab/styles.css).
- Ponds are now positioned with plain `left`/`right`/`bottom` per panel instead of a fixed 270px width + `translateX(-50%) scale()`, so each panel's pond sits on the ground at a sane size.
- Compare panel's centre seam and "?" moved from inline styles to `.ml-compare-seam` / `.ml-compare-question`.
- "Skip intro" moved from top-left to bottom-right so it no longer sits under the game shell's overlay Back pill.
- Commit: Fix Mystery Lab cutscene layering, foliage distortion and skip-button overlap

## VERSION_74
- Fixed the giant floating pond in the Mystery Lab cutscene: an `<img>` is a replaced element, so `left` + `right` + `width: auto` makes it keep its intrinsic 1536px width and drop `right`. Each pond now sets an explicit `width` and is centred with `left = (100 - width) / 2` (src/games/mystery-lab/styles.css).
- Foliage frames no longer crop the tree canopies: `.ml-cutscene-grove` / `.ml-cutscene-alarm-frame` now use `inset: 0` + `object-fit: cover` + `object-position: center top`, so the crop falls on the low ground strip at the bottom instead of cutting the treetops.
- `ml-grove-sway` animates `transform` on a 1.02-scaled image instead of `margin-left`, which used to shift the whole layer and expose a strip of backdrop at the edge.
- Butterflies moved down onto the meadow (were floating in the sky).
- Commit: Centre the cutscene ponds and stop cropping the foreground canopies

## VERSION_75
- Mystery Lab now owns its back control, so the game shell's dark overlay Back pill no longer sits on top of the HUD's "Mystery Lab / EP 01 - Dying Pond" title: added `mystery-lab` to `GAMES_WITH_OWN_BACK` (src/pages/GamePlayPage.jsx).
- HUD: the exit button moved from the far right (where it was never rendered, since `onExit` was not passed) to the far left of the bar as an icon-only ghost back arrow, and `index.jsx` now passes `onExit` to it (src/games/mystery-lab/shared.jsx, src/games/mystery-lab/index.jsx).
- The opening and intro screens draw no HUD, so they get their own round back button at top-left; the repeated floating-control style is now one `FLOATING_BTN` const shared by back/mute/theme.
- Added the SciQuest back arrow (`M19 12H5M11 6l-6 6 6 6`) to the Mystery Lab `Lucide` icon map as `arrowLeft`.
- Commit: Give Mystery Lab its own back button instead of the overlapping shell pill

## VERSION_76
- The in-game `Pond` sprite now draws the painted cutscene pond (`/games/mystery-lab/cutscene/pond-healthy.png` / `pond-polluted.png`) instead of the flat `art/pond-*.png` blob. Same 3:2 aspect, and the intro cutscene already loads both files, so the observation screen gets them from cache (src/games/mystery-lab/world.jsx).
- The painted pond's water sits lower inside its frame than the old blob, so the Pond A/B clue hotspots were nudged back onto open water in `CLUE_POS` — deadFish/healthyFish 60%,70% -> 58%,65%; clearWater 40%,70% -> 44%,65%; murky 56%,49% -> 54%,56%; smell 40%,45% -> 44%,47%. `rx`/`ry` ripple centres updated to match (src/games/mystery-lab/screens-b.jsx).
- Commit: Use the painted cutscene pond art in the observation screens

## VERSION_77
- Observation screen pond is much bigger: the wrapper's `translateX(-50%) scale(1.8)` on a `size={260}` Pond is replaced by a flex-centred wrapper at `bottom: -76` with `size={660}`, so the pond spans ~12-88% of the scene card instead of ~28-72%. The negative bottom pushes the art's transparent under-rim padding off the card and keeps the rim clear of the Pond A/B toggle (src/games/mystery-lab/screens-b.jsx).
- All clue hotspots re-placed for the larger pond and spread out instead of clustering: deadFish 40%,62%; murky 66%,60%; temp 80%,70%; smell 32%,40%; healthyFish 55%,66%; clearWater 36%,58%; tempB 78%,72%. `rx`/`ry` ripple centres updated to match.
- Commit: Enlarge the observation pond and re-place the clue hotspots

## VERSION_78
- Both observation thermometers scaled up from `width={48}` to `width={84}` (height follows, 72px -> 126px), so the 34 C / 22 C readings are legible next to the enlarged pond (src/games/mystery-lab/screens-b.jsx).
- Pond B's thermometer moved from 78% to 84% across, since at the bigger size its bulb hung over the water instead of standing in the bank; `rx` updated to match.
- Commit: Enlarge the observation thermometers and reseat Pond B's on the bank

## VERSION_79
- Removed the dark "Pond A / Pond B" switcher pill that floated at the bottom of the observation scene. Switching ponds still works from the "Switch to Pond A/B" button in the screen header, so nothing is lost and the enlarged pond now has the full card (src/games/mystery-lab/screens-b.jsx).
- Commit: Remove the floating pond switcher pill from the observation scene

## VERSION_80
- The Ask/Hypothesise screen is now two sequential steps instead of one two-column dump: step 1 shows only "Pick a question" with a Next button (disabled until a question is picked), step 2 shows only "Pick hypotheses" plus the linked-evidence panel, with "Back to map" (disabled until at least one hypothesis) and a ghost "Question" button to step back. Driven by local `step` state, so no new route or app-level state (src/games/mystery-lab/screens-b.jsx).
- Header shows the live phase ("Phase 2 - Ask" / "Phase 3 - Hypothesise") and a "Step N of 2" chip; Hoot's line and mood now react to the step, including a nudge when the wrong question is picked.
- Hypothesis sticky notes now lay out `repeat(auto-fit, minmax(210px, 1fr))` so they fill the full-width card instead of a half-width column.
- Commit: Split the ask/hypothesise screen into two guided steps

## VERSION_81
- Added docs/asset-prompts/mystery-lab-lab-tent.md: a Codex art brief to revamp the Lab Tent and its five mini-games (21 PNGs). Follows the plant-cell.md shape - a consumer table linking every file to the exact inline SVG it replaces in screens-c.jsx, the game's real hex palette pulled from styles.css and the TESTS/POLLUTION_LEVELS/TEMP_CONTAINERS tables, per-asset export sizes, and identical-frame rules for the three pH strip states, the three pollution vials and the two contaminant states.
- Commit: Add the Codex asset prompt for the Mystery Lab tent mini-games

## VERSION_82
- Level icons now use five star tiers cut from `public/level-stars/Five-Tier Rounded Star Icon Set-Photoroom.png` into `star-tier-1..5.png` (256 × 256, centered, uniform padding).
- `src/lib/level-icons.js` maps level → tier with `ceil(level / 3)` (1–3, 4–6, 7–9, 10–12, 13–15) and loads from `level-stars/`.
- Removed old `public/level-stars/star-level-01..15.png`; rewrote `public/level-stars/PROMPTS.md` for the tier set.
- Commit: Switch level icons to five 3-level star tiers cut from new star sheet

## VERSION_83
- Mystery Lab temperature mini-game: removed the old SVG beaker (outline, brown rim, tick marks) that was drawn over the new `temp-beaker-glass.png`. `ContainerBeaker` in `src/games/mystery-lab/screens-c.jsx` now draws water + dipped thermometer behind the PNG, shows the PNG at full opacity and true aspect ratio, and moves the ✓ badge clear of the lid.
- Commit: Fix Mystery Lab temperature beakers double-drawn over new glass art

## VERSION_84
- Mystery Lab Phase 5 storyboard (`src/games/mystery-lab/screens-d.jsx`) now fits on one screen: comic panels use a viewport-scaled height (`clamp(104px, 19vh, 160px)`) instead of a 4:3.4 aspect ratio, with less strip padding; filled panels stack the scene icon above the caption so they don't overlap.
- Clue cards use an auto-fill grid (`minmax(190px, 1fr)`, 4 across on desktop) with slimmer padding and icons; the "Pick the clue" line folded into the hint row; "Drop on a panel" → "Tap to place" (it's a click).
- Commit: Compact Mystery Lab storyboard so panels and clues fit without scrolling

## VERSION_85
- Mystery Lab Phase 6 report (`ConclusionScreen` in `src/games/mystery-lab/screens-d.jsx`) is now a 3-step wizard: one question per step (Cause → Evidence → Explain) with clickable step pills, Back/Next footer, and "Close the Case" on the last step. Next stays disabled until the step's requirement is met.
- Detective Hoot's sidebar tip changes per step; the old sidebar submit button and requirements line were folded into the form footer.
- Commit: Turn Mystery Lab final report into a one-question-at-a-time stepper

## VERSION_86
- Mystery Lab temperature mini-game: °C readings (under each beaker and on the "Which was hottest?" cards) are now coloured on a blue→red scale by temperature (`getTempColor` in `src/games/mystery-lab/screens-c.jsx`, 15 °C = blue, 35 °C = red) instead of all red.
- Commit: Colour Mystery Lab temperature readings blue-to-red by value

## VERSION_87
- Mystery Lab victory screen: removed the "Up next · Episode 2 — The Wilting Plant Lab" banner and its Continue button (`src/games/mystery-lab/screens-d.jsx`), plus the now-unused `restart` callback/prop in `src/games/mystery-lab/index.jsx`.
- Commit: Remove Mystery Lab "Up next" episode banner from victory screen

## VERSION_88
- Mystery Lab hub thumbnail (`src/assets/mysterylab.png`) replaced with a crop of the "Dying Pond Mystery" opening art (factory, drain pipe, dying pond vs healthy pond, Detective Hoot), 785 × 508. Registry import unchanged.
- Commit: Replace Mystery Lab hub thumbnail with opening-scene art

## VERSION_89
- Added Live Quest, a teacher-hosted live quiz (our take on a Kahoot-style room). Teacher Portal → new "Live Quest" tab (`src/components/live-quest/LiveQuestHost.jsx`): Create room → 6-character join code, then in the lobby pick lessons (their multiple-choice + true/false quiz questions are played) and set "Time per question" (5–120 s) while students join live; Start → timed questions with answered count, auto-reveal when time is up or everyone answered, answer breakdown + Top 5, Next / Final results. An open room is resumed after a refresh.
- Students: new "Live Quest" navbar link → `src/pages/LiveQuestPage.jsx` (view `live-quest`): enter code → lobby → tap A/B/C/D tiles (shape + letter + color) → correct/points/rank after each reveal → final placing.
- New `supabase/migrations/20261024000000_live_quest.sql`: `live_rooms`, `live_room_questions` (host-only, holds answers), `live_room_players`, `live_room_answers`, RLS on all, realtime publication, and RPCs `join_live_room`, `start_live_question`, `reveal_live_question`, `submit_live_answer` (server-side answer check + speed scoring 1000→500). Index in `20261024000100_live_rooms_host_idx.sql`. `schema.sql` snapshot updated. Practice only — no XP, quiz_attempts or gradebook.
- New `src/lib/liveQuest.js` (all Live Quest DB calls), `src/hooks/useLiveRoom.js` (live room + countdown), `src/components/live-quest/options.js` + `LiveLeaderboard.jsx`.
- Commit: Add Live Quest: teacher-hosted live quiz rooms with join codes and timed questions

## VERSION_90
- Moved the student Live Quest entry from the navbar into the Games hub: a "Live Quest — Join with code" banner card above "All Games" (`src/pages/GamesHubPage.jsx`) opens the `live-quest` view. Removed the navbar link (`src/components/layout/Navbar.jsx`).
- `LiveQuestPage` now has the standard SciQuest back arrow (returns to Games, wired in `src/App.jsx`); the teacher lobby hint now says "Games → Live Quest".
- Commit: Move Live Quest entry into the Games hub

## VERSION_91
- Live Quest lobby: each lesson now expands (chevron + "picked/total Q" button) to show its playable questions with a type chip, each with its own checkbox. Lesson checkbox shows a partial (indeterminate) state; ticking a partial lesson selects all, ticking a full one clears it. Week badge now counts picked questions (`src/components/live-quest/LiveQuestHost.jsx`).
- `src/lib/liveQuest.js`: added `toQuestionKey` + `getPlayableQuestions`; `buildQuestionPool` takes an optional excluded-question list; removed `countPlayableQuestions`. Per-question unticks persist per room in host `localStorage` (no schema change).
- Commit: Let hosts see and pick individual Live Quest questions

## VERSION_92
- Live Quest lobby lesson picker now shows one week at a time: ‹ / › arrows step weeks, the middle is a week dropdown (each option shows its picked-question count) for jumping straight to any week. Replaces the stack of per-week accordions. Lessons show their questions expanded by default; selected total moved to its own live line (`src/components/live-quest/LiveQuestHost.jsx`).
- Commit: Live Quest lobby: step through weeks with arrows instead of accordions

## VERSION_93
- Live Quest question sets (Kahoot-style authoring). Teachers write their own questions in private sets and mix them with lesson questions in a room.
  - DB: `supabase/migrations/20261025000000_live_quest_sets.sql` adds `live_quest_sets` (owner-only RLS, questions as a JSON array) and `live_rooms.set_ids`; `start_live_question` / `reveal_live_question` / `submit_live_answer` now support multiple correct answers (`correctAnswers`), a per-question timer (`seconds`), and points `standard` / `double` / `none`. Owner index in `20261025000100_live_quest_sets_owner_idx.sql`. Images upload to the existing public `lesson-media` bucket under `live-quest/<teacher id>/`.
  - `supabase/schema.sql`: synced with the above, and repaired a pre-existing corruption where an ~80-line duplicate of the file's tail had been spliced into the `live_rooms` table definition.
  - New `src/components/live-quest/QuestionSetLibrary.jsx` (list / new / edit / duplicate / delete) and `QuestionSetEditor.jsx` (question list + editor: type, time limit, points, question text, optional image, 2–4 coloured answers with any number marked correct, reorder / duplicate / delete, unfinished-question warnings, explicit Save).
  - `LiveQuestHost.jsx`: library on the Live Quest home; lobby has a Lessons / My sets switch, both pickable and mixable; the picker is now a generic `QuestionGroupPicker` showing chips (type, multiple correct, timer, points, image). Host question/reveal screens show the image + points badge and every correct answer.
  - `LiveQuestPage.jsx` (student): image + points badge, reveal lists all correct answers. Shared `QuestionExtras.jsx`; `getCorrectAnswers` in `options.js`; per-question countdown via `getQuestionSeconds` in `useLiveRoom.js`.
  - `src/lib/liveQuest.js`: set CRUD, image upload, `getSetQuestionIssues`, `buildSetQuestionPool`; picks keyed by `pickId` (quiz index for lessons, question id for sets).
- Commit: Add Kahoot-style Live Quest question sets with multi-answer, per-question timer, points and images

## VERSION_94
- New students now start with the Forest avatar background instead of Science Lab.
  - `supabase/migrations/20261027000000_avatar_default_forest.sql`: `students.avatar_style` column default background `original` → `meadow` (the Forest id). Existing rows untouched. `supabase/schema.sql` synced.
  - `src/lib/avatar-personalization.js`: `normalizeAvatarStyle` fallback background is now `meadow`.
- Commit: Default new student avatar background to Forest

## VERSION_95
- Plant Cell Level 2 ("What Happens If?"): each round now opens with a full-screen blurred overlay asking the question, listing the choices, and a "Let's see what happens" button. Picking + confirming closes it and plays the change.
  - `src/games/plant-cell/levels/PredictThenTest.jsx`: new `.pc-ask` dialog during the `predict` phase; button label "Let's see it happen" → "Let's see what happens".
  - `src/games/plant-cell/styles.css`: new `.pc-ask*` styles (fixed backdrop, `blur(14px)`, dark-mode tint, reduced-motion off-switch).
- Commit: Plant cell L2: full-screen blurred prediction overlay

## VERSION_96
- Plant Cell Level 2: removed the bottom control bar; the round now plays out visually on the plant.
  - `ui/LabFrame.jsx`: `controls` is optional (no empty bar), new `overlay` prop drawn above the shell.
  - `levels/PredictThenTest.jsx`: question overlay moved to `overlay`; after watching, an unblurred verdict card (right/wrong, the real answer, the note, Try again / Watch it again) sits low over the stage. Watch countdown moved to the stage readout. Equation strikes out an ingredient at 0% and glucose + oxygen when photosynthesis stops.
  - `ui/PlantView.jsx`: optional `rate` prop draws glucose (leaves → roots) and oxygen (leaves → room) particles; they stop when the rate hits 0 and thin out when it drops. Other levels don't pass it, so they're unchanged.
  - `styles.css`: `.pc-verdict*`, `.pc-equation__off`.
- Commit: Plant cell L2: drop bottom bar, show glucose/oxygen output on the plant

## VERSION_97
- Plant Cell Level 2: each round now explains itself on screen. While the change plays out, 3 cause → effect lines fade in one at a time in a panel at the stage's top-right (e.g. "The sun is blocked…" → "No light means the chloroplasts can't do photosynthesis." → "So no glucose or oxygen is made…"). When the round is marked, the verdict (✓/✕, right answer, what you picked) and Try again / Watch it again join the end of the same panel.
  - `data/levels.js`: new `story[]` on each L2 quest; `watchSeconds` 5 → 9 so every line can be read.
  - `levels/PredictThenTest.jsx`: narration panel replaces the bottom verdict card; `STORY_FIRST_AT` / `STORY_STEP` set the line timing.
  - `ui/LabFrame.jsx`: new `stageOverlay` prop drawn inside the stage.
  - `styles.css`: `.pc-story*` + `pc-story-in` fade; `.pc-verdict*` removed.
- Commit: Plant cell L2: fade-in cause-and-effect narration while each change plays

## VERSION_98
- Plant Cell room: fixed the pot, cabinet and workbench floating off the floor line when the stage changes shape (worst on Level 2 since its bottom bar was removed).
  - `ui/PlantView.jsx`: plant SVG `preserveAspectRatio` `xMidYMid` → `xMidYMax`, so it sits on the stage's bottom edge.
  - `styles.css` (`.pc-lab-viewport--plant`): wall art anchored `center bottom` instead of `center`; furniture lifted to `bottom 5%` so the feet stand inside the floor band.
- Commit: Plant cell: pin room art and plant to the floor so nothing floats

## VERSION_99
- Plant Cell Level 2: the story panel is now subtitles. Each line rises out of the floor at the bottom of the stage; when the next one arrives, the older lines glide up, tilt back, shrink and fade, like text receding into the distance. The verdict (✓/✕ + right answer) arrives as the last line, with Watch it again / Try again under it.
  - `levels/PredictThenTest.jsx`: `.pc-subs` replaces `.pc-story`; each line gets a `data-age` (0 newest … `MAX_SUB_AGE` 3).
  - `styles.css`: `.pc-subs*` + `pc-sub-rise`; `.pc-story*` removed.
- Plant Cell room: cabinet (with its corkboard) moved left `14%` → `6%` so the corkboard no longer touches the window.
- Commit: Plant cell L2: receding subtitle narration, move cabinet off the window

## VERSION_100
- Plant Cell Level 2 subtitles: only 2 visible at once (the newest + one receding); the oldest fades out instead of stacking up. Slower pacing: lines rise over 2.2s (was 1.2s), recede over 1.6s (was 0.9s), arrive 3.6s apart (was 2.6s); `watchSeconds` 9 → 12 to fit.
  - `levels/PredictThenTest.jsx`: `MAX_SUB_AGE` 3 → 2, renders only the last 3 lines; `STORY_STEP` 2.6 → 3.6.
  - `styles.css`: age 2 now `opacity: 0`, age 3 rule removed, `.pc-subs__lines` height 150 → 110px.
- Commit: Plant cell L2: cap subtitles at two, slow them down

## VERSION_101
- Plant Cell: replaced Level 3 "Cell Emergency" (organelle diagnosis with lab tests) with **"Plant Doctor"** — five sick plants, each with a clue drawn in the room. The player picks what the plant is missing (sunlight / water / carbon dioxide), and a right answer fixes the room while the plant recovers and the story rises in as subtitles. A wrong guess costs a star and shows a hint. Rounds: closed curtains (light), dry cracked soil (water), plastic bag over the plant (CO₂), curtains + dry soil (two at once), night outside (light).
  - New `levels/PlantDoctor.jsx`; `index.jsx` routes `l3` to it. Level id stays `l3`, so unlocks, saved stars and the "Cell Medic" achievement still line up.
  - `data/levels.js`: new `l3` config (`missing`, `scene`, `hint`, `story` per quest; `sickHealth`, `recoverPerSec`, `fixSeconds`, `starsByMisses`).
  - `ui/PlantView.jsx`: new `curtain`, `night`, `bag` clue props drawn as plain shapes, and named in the plant's aria-label.
  - Shared with Level 2 now: `ui/Subtitles.jsx` (receding subtitles), `ui/story.js` (line timing), `ui/PhotosynthesisEquation.jsx` (struck-out equation). `PredictThenTest.jsx` uses them; no behaviour change.
  - Removed `levels/CellEmergency.jsx`, `data/faults.js`, and their dead CSS (`.pc-test*`, `.pc-evidence*`, `.pc-note`, `.pc-chips`, `.pc-suspect__x`, `.is-ruled-out`).
  - `docs/asset-prompts/plant-cell.md`: art brief for the three new clue images.
- Commit: Plant cell: replace Level 3 with Plant Doctor (spot what the plant is missing)

## VERSION_102
- Plant Cell Level 3: removed the bottom control bar. The answer pills (☀️ Sunlight / 💧 Water / 🌬️ Carbon dioxide) and Fix it now rise in as one row under the subtitles on the stage, unblurred, so the clue in the room stays visible. "See this plant again" appears there after a round; the recovery countdown moved to the stage readout.
  - `levels/PlantDoctor.jsx`: `controlBar` → `actions`, passed as `Subtitles` children.
  - `styles.css`: `.pc-subs__choices`, `.pc-subs__choice`, `.pc-subs__fix`.
- Commit: Plant cell L3: move answer pills onto the stage, drop bottom bar

## VERSION_103
- Plant Cell thumbnail: replaced `src/assets/plantcell.png` with the plant-by-the-window room scene, cropped to 16:9 (612 × 344) around the window and plant so the game card's `object-cover` doesn't cut it unpredictably.
- Commit: Plant cell: new room-scene thumbnail

## VERSION_104
- Food Chain Survival performance: fixed low FPS / lag.
  - `js/levels.js` `renderScene`: props wholly off screen are no longer drawn (margins `CULL_X` / `CULL_BELOW` / `CULL_ABOVE`; the world tree always draws). Before, every bush, grass clump, flower and pond on the whole map was redrawn every frame.
  - `js/grass.js`: blade colours (base, tip, vein) are worked out once per blade when a clump is generated instead of re-mixing arrays and building colour strings for every blade every frame. Looks identical.
- Commit: Food chain survival: cull off-screen props, cache grass colours

## VERSION_105
- Food Chain Survival: smarter animal movement — foxes and rabbits now steer around bushes, ponds, rocks and other blockers instead of walking straight into them and sliding along the edge.
  - `js/levels.js`: new shared `avoidHeading(agent, x, y, tx, ty, r)` — looks `AVOID_LOOK` (130px) ahead; if the straight path crosses a blocker (grown by the animal's radius + `AVOID_PAD` 16px so they clear the drawn edge), it aims at the tangent past it, remembering which side until the path is clear. Never avoids a blocker the target is inside (burrows).
  - `js/level1.js` (hunting foxes), `js/level2.js` (rival foxes, fleeing + wandering rabbits), `js/level3.js` (fox, fleeing + wandering bunnies) use it. The old push-out collision and stuck fallback stay as a safety net.
- Commit: Food chain survival: foxes and rabbits steer around obstacles

## VERSION_106
- Added the `unslop` Claude skill (from github.com/heydamir/unslop, CC BY 4.0) to `.claude/skills/unslop/` so it ships with the repo. It's a UI redesign pass that strips AI-looking design tells.
- Commit: Add unslop Claude skill to project skills

## VERSION_107
- Admin dashboard unslop polish (also touches the shared portal components, so the teacher portal gets the same type and radius fixes).
  - `src/components/portal/*`: dropped weight-900 headings and figures to 500/600; uppercase tracked labels (panel titles, metric labels, table heads, "SciQuest" under the brand) are now sentence case; panels `rounded-3xl` to `rounded-2xl`; panel count pill is now quiet text; nav labels `font-medium`.
  - `MetricRibbon.jsx`: removed the rainbow tick per metric (and the now-unused `tone` keys in admin + teacher metrics), so the stats read as neutral numbers.
  - `AdminDashboardPage.jsx` Dashboard tab: title "Control Center" to "Dashboard"; role badges to plain text; removed the 2-slice donut, and Account mix is now a students-per-teacher figure; section bar colors limited to orange/teal/yellow + stone (no violet/blue); Curriculum reach is the one orange moment, with week-boundary ruler ticks and an "About week N of M on average" line; teaching staff use `Avatar`; one fade-and-rise entrance instead of three.
  - Modals: sentence-case titles/buttons, no "!", the email label is linked to its input, lighter weights, `rounded-xl` confirm buttons with a 0.98 press.
- Commit: Unslop admin dashboard and shared portal type

## VERSION_108
- Portal titles back to `font-black`, per preference: page titles (`MetricRibbon`, `TabHead`), panel titles (`PanelHeader`), the sidebar brand label, `RosterGroup` names, and admin modal headings. Figures, labels and table heads stay at the lighter VERSION_107 weights; titles stay sentence case.
- Commit: Restore bold portal titles

## VERSION_109
- `MetricRibbon` stat labels (STUDENTS / TEACHERS / LESSONS / COMPLETIONS) are back to small uppercase tracked `font-black`, per preference. Color is now `stone-500` instead of the original `stone-400`, so the 10px text passes 4.5:1 contrast on white.
- Commit: Restore uppercase metric labels in portal ribbon

## VERSION_110
- Admin Lessons tab week cards: everything now sits in the same place on every card. The category badge moved up to the WEEK row (right-aligned, one line) so it no longer squeezes the title; the title and description each get a fixed two-line slot; the lesson/XP footer is pinned to the card bottom. The icon tile is 40px (was 48). "1 lessons" now reads "1 lesson". The entrance animation skips when reduced motion is on.
- Commit: Align admin lesson week cards

## VERSION_111
- Admin Lessons tab week cards: the title is now a single line that ends in "…" when too long (full title on hover), instead of a fixed two-line slot that left a gap under short titles.
- Commit: Single-line truncated titles on admin lesson cards

## VERSION_112
- Admin Quizzes tab week cards now use the Lessons tab card layout: the quiz-count badge sits on the WEEK row (right-aligned, one line), the title is one line ending in "…" when too long (full title on hover), and the questions/pts/min footer is pinned to the card bottom. The icon tile is 40px. "1 quizzes" and "1 questions" are now singular. The entrance animation skips when reduced motion is on.
- Commit: Align admin quiz week cards with lesson cards

## VERSION_113
- New game: **Animal Cell: Power the Cell** (`src/games/animal-cell/`), the sibling of the plant cell game. Three levels:
  - L1 Fuel the Cell (`FuelTheCell.jsx`): glucose + oxygen sliders feed the mitochondria; energy, carbon dioxide and water come out. Five quests; the run ends only if the cell runs out of energy.
  - L2 Water In, Water Out (`WaterInOut.jsx`): predict-then-test osmosis. Animal cell in salty / pure / balanced water, then a plant cell in pure and salty water (the wall stops it bursting). Runs on plant-cell's `engine/water.js` + `ui/WaterCell.jsx`.
  - L3 Cell Doctor (`CellDoctor.jsx`): six job meters (energy, proteins made, proteins shipped, waste cleared, controlling entry, following instructions); pick the organelle(s) that broke. Six rounds incl. a two-organelle round.
  - Content and tuning in `levels.js`; plain-SVG cell in `AnimalCellView.jsx`. Quests, sim loop, meters, modals, shell and CSS are reused from `plant-cell` as-is.
- `plant-cell/ui/LevelSelect.jsx`: optional `levels` and `subtitle` props (defaults unchanged) so both games share it.
- Registered in `registry.js` (placeholder thumbnail `src/assets/animalcell.svg`), `config/xp.js`, `game-achievements.js` (Energy Maker / Balance Keeper / Organelle Doctor) and `GAMES_WITH_OWN_BACK`.
- Medal PNGs `energy-maker`, `balance-keeper`, `organelle-doctor` are temporary copies of the plant medals until real art lands.
- Art brief: `docs/asset-prompts/animal-cell.md`.
- Commit: Add Animal Cell game: respiration, osmosis predictions, organelle doctor

## VERSION_114
- Animal Cell Level 1 now has a **Whole animal** view (the default) beside **Inside a cell**: a dog in the plant game's room, by the same window.
  - `src/games/animal-cell/AnimalView.jsx` (new): the food bowl shows empty / half / full with the Glucose slider; breath puffs speed up with Oxygen; kibble flows bowl → mouth while respiration runs. The dog trots (energy high, respiration ≥ 90%), stands, sits tired (energy < 12 or health < 40) or collapses (health < 12).
  - Art in `public/games/animal-cell/art/`: `dog-{idle,active,tired,collapsed}`, `bowl-{empty,half,full}`, `particle-{breath,food}` — background noise cleared, downscaled and cropped to content so each sprite stands on the floor line.
  - `plant-cell/ui/LabFrame.jsx`: optional `outsideView` prop ({ icon, label }) for the view-toggle button; defaults to the plant's 🪴 Whole plant.
- Commit: Animal cell: add whole-dog view to Level 1

## VERSION_115
- Animal Cell Level 1 whole-animal view: the window now shows daylight — blue sky behind the glass and the plant game's sun in the top-left pane (`AnimalView.jsx`), matching PlantView at full sunlight.
- Commit: Animal cell: add sky and sun to the dog's window

## VERSION_116
- Added `supabase/seed_demo_students.sql` (manual dev seed, not a migration): 72 demo students — 35 in Obedience (SQ-OB-001…035), 37 in Optimism (SQ-OP-001…037) — with random Week 1–3 lesson completion and one quiz attempt per completed lesson. Idempotent; removal query in header.
- Commit: Add demo-student seed for Obedience and Optimism sections

## VERSION_117
- Fixed `supabase/seed_demo_students.sql` section names to match the real sections: `7 - Obedience` / `7 - Optimistic` (was `Obedience` / `Optimism`, so seeded students didn't show under the existing sections).
- Commit: Fix demo-student seed section names

## VERSION_118
- Teacher portal section roster (My Sections → a section) now shows each student's code (`student_number`, e.g. SQ-OB-001) instead of their name, sorted by code; students without a code fall back to their name. `fetchTeacherDashboard` in `src/lib/teacher.js` now selects `student_number` and exposes it as `studentNumber`.
- Commit: Show student codes instead of names in section roster
- Lesson 1 (trial): the signature interactive ("Watch It: Four Models at Work") now opens in a pop-up side panel instead of sitting at the bottom of the page, so students can keep scrolling the lesson while using it.
  - New `src/components/InteractivePanel.jsx`: non-blocking panel (no backdrop, no scroll lock), docked right at 520px on desktop, 60vh bottom sheet on phones. Slides with transform only; the widget loads on first open and stays mounted so its progress survives close/reopen. Escape or ✕ closes it, and focus goes back to the button that opened it.
  - `LessonTemplate.jsx`: "Try the Interactive" CTA in the Contents sidebar just above the progress bar (toggles to "Hide Interactive"); on screens without the sidebar the CTA sits where the interactive used to be. At xl+ the lesson gets right padding while the panel is open so no text is hidden. Gated by `POPUP_INTERACTIVE_LESSONS` (currently just `lesson-1`); every other lesson is unchanged.
- Commit: Lesson 1: open signature interactive in a side panel beside the lesson

## VERSION_117
- Lesson 1 interactive is now a real centered pop-up modal instead of a side panel, per feedback (the side panel squeezed the interactive's proportions).
  - `src/components/InteractivePanel.jsx` replaced by `src/components/InteractiveModal.jsx`: dimmed backdrop (no blur, so it stays smooth), lesson scroll locked while open, focus trapped inside, closes on ✕ Close, Escape or a backdrop click. Modal is up to 1024px wide (the width the interactive had in the lesson column), scrolls inside if it's taller than the screen. Fades and scales in with opacity/transform only. The widget stays mounted after first open, so progress survives closing and reopening.
  - `LessonTemplate.jsx`: removed the side-panel page padding. Sidebar CTA just above the progress bar now always reads "Try the Interactive" with the interactive's name under it. On screens without the sidebar, a floating "Try the Interactive" button sits bottom-right above the Top button, so it can be opened from anywhere in the lesson.
- Commit: Lesson 1: show signature interactive in a centered pop-up modal

## VERSION_118
- Lesson 1 interactive modal: sized to fit any screen, dims the navbar, gradient CTA.
  - `InteractiveModal.jsx`: max width 896px (was 1024px). Height capped to the visible screen with `dvh`, so phone browser bars are accounted for; extra content scrolls inside. Tighter padding on phones (8px around the modal, 12px inside). Sets `--sim-height: clamp(240px, 100dvh − 360px, 440px)` so the simulation shrinks to fit the screen on desktop. Raised to `z-[55]`, above the main navbar (z-50), so the navbar now dims too. The widget sits in React's `<Activity>`: progress is kept while closed, but its animation loop pauses so the closed modal doesn't slow down lesson scrolling.
  - `SimLayout.jsx`: desktop sim height reads `var(--sim-height, 62vh)`. Nothing sets the variable inline in a lesson, so every other lesson still gets 62vh.
  - `XpToast.jsx`: `z-50` → `z-[60]` so the XP toast shows above the modal.
  - `LessonTemplate.jsx`: both "Try the Interactive" buttons use the global orange gradient (`--sq-orange` → `--sq-orange-deep`, the same one as `.sq-ccard--active`) with its orange glow shadow.
- Commit: Lesson 1 interactive modal: fit all screens, dim navbar, gradient CTA

## VERSION_119
- Lesson 1 sidebar "Try the Interactive" CTA is now a single line: removed the interactive's name under the label, centered the text, and trimmed the vertical padding (`py-2.5` → `py-2`). It's 44px tall, the minimum tap height.
- Commit: Slim down the sidebar interactive CTA

## VERSION_120
- Signature interactive pop-up modal now on **every** lesson that has one (removed the Lesson 1-only `POPUP_INTERACTIVE_LESSONS` gate). The old inline interactive at the bottom of the page is gone everywhere.
- Completion checker: students can't complete a lesson until they've finished its interactive.
  - `LessonTemplate.jsx`: new `isInteractiveRequired` / `isInteractiveDone` props. While gated, scroll progress stops at 99% (no lesson XP, not marked complete), the sidebar shows "🔒 Finish the interactive to complete" under the progress bar, and the end-of-lesson card reads "One step left" with an "Open the Interactive" button in place of "Complete Lesson & Start Quiz". Finishing the interactive while at the bottom completes the lesson right then. The CTA buttons switch to "✓ Interactive Done" once finished.
  - Only applies to students (`isStudent`); teachers/admins previewing and logged-out visitors aren't held. Lessons already completed before this change stay completed. A lesson whose `widgetId` isn't in `SIGNATURE_WIDGETS` is never gated, since it can't be finished.
  - `App.jsx` derives "done" from the existing `lesson_interactions` rows (`block_id: 'signature'`), so it survives reloads; passed through `LessonContentPage.jsx`. No schema change.
  - `CLAUDE.md`: noted the signature-interactive exception to "interactive blocks never gate lesson completion".
- Commit: Pop-up interactive on all lessons; require it before a lesson completes

## VERSION_121
- Fixed interactive modals looking "zoomed in" (scene cropped at the sides) after the window resized. Cause: the sim row height came from the screen height (`--sim-height`), but every scene is drawn at ~16:10 and fills its frame by cropping. When the frame came out taller/narrower than 16:10 the scene's sides were cut off.
  - `SimLayout.jsx`: `Stage` is now always `aspect-ratio: 16/10`, so the scene shows whole at every width. The grid row takes its height from the picture; the control panel uses `contain: size` on `lg+` so it matches the picture's height and scrolls inside instead of stretching the row. On short desktop screens the stage width is capped at `(100dvh − --stage-chrome) × 1.6`, min 240px, so the modal still fits. Phones stack at full width.
  - `InteractiveModal.jsx`: replaced `--sim-height` with `--stage-chrome: 400px`.
  - Applies to all 30 signature widgets (all use `<Stage bleed>`; ModelGallery adds a caption above it). None of them measure their container, and canvas widgets draw at a fixed size and are scaled by CSS, so nothing else needed changing.
- Commit: Keep interactive scenes 16:10 so they never crop on resize

## VERSION_122
- Image Cards editor: each card's "Image URL" text box is now the shared `ImagePicker` (Upload / URL tabs). Teachers can upload a picture from their computer straight to the Supabase `lesson-media` bucket, so the file doesn't need to be added to the repo. `ImageCardsForm.jsx` now takes the `lessonId` prop, which the editor was already passing.
- Commit: Add image upload to Image Cards editor

## VERSION_123
- Lock games behind their related lessons. Each gated game in [registry.js](src/lib/games/registry.js) declares the lesson IDs that unlock it (e.g. `w13-l1` opens Plant Cell + Animal Cell), with an `unlockHint` line for the locked card. Non-student roles bypass locks.
  - `isGameUnlocked(game, completedLessonIds)` and `getGamesNewlyUnlockedBy(lessonId, prevCompleted)` in [registry.js](src/lib/games/registry.js).
  - [GamesHubPage.jsx](src/pages/GamesHubPage.jsx): new `completedLessons` + `bypassLocks` props; `LockedCard` now takes `reason` (`"coming-soon"` vs `"lesson"`), shows the unlock hint for lesson-gated games, keeps the old "Coming Soon" badge for dev-locked ones.
  - [App.jsx](src/App.jsx): passes `completedLessons={effectiveCompletedLessons}` and `bypassLocks={!isStudent}` to GamesHubPage; wires `onNavigate` into `XpToast`.
- Pop-up when a game unlocks, clickable → goes to the Games hub.
  - [App.jsx](src/App.jsx) `handleLessonComplete` fires a `kind: "game-unlocked"` notification for every game whose gate the just-completed lesson opens.
  - [XpToast.jsx](src/components/XpToast.jsx): game-unlock toasts become real `<button>`s with hover/active states, a chevron, and a 7s linger (vs 3.2s) so there's time to click. Click dismisses + navigates to `"games"`.
  - [NotificationBubble.jsx](src/components/NotificationBubble.jsx): bell entry for the new kind routes to `"games"` on click.
- Commit: Lock games behind lessons + clickable unlock toast

## VERSION_124
- Food Chain Survival now gates on `w19-l1` with the hint "Finish the Energy Flow lesson to unlock" ([registry.js](src/lib/games/registry.js)).
- Reordered the Games hub grid by curriculum: Quake Ready pinned first, then Mystery Lab (wk 1) → Matter State Sandbox (wk 3-4) → Animal Cell (wk 12-13) → Plant Cell (wk 13) → Cell Division Lab (wk 15-16) → Food Chain Survival (wk 19). Grid picks order up directly from `GAMES` key order via `listGames()`.
- Commit: Reorder Games hub by week + gate Food Chain Survival on w19-l1

## VERSION_125
- Every lesson-gated game now unlocks on the **final** lesson of its primary week — scrolling that lesson's page to 100% flips the gate (unchanged mechanism: `handleLessonComplete` already fires on scroll to 100%).
  - Mystery Lab → `lesson-3` (last of Week 1) — hint "Finish Week 1 to unlock".
  - Matter State Sandbox → `w03-l2` (was `w03-l1`/`w04-l1`) — hint "Finish Week 3 to unlock".
  - Cell Division Lab → `w12-l2` (was `w15-l1`/`w16-l1`) — hint "Finish Week 12 to unlock". Opens earlier in the curriculum per request.
  - Animal Cell → `w13-l1` (last of Week 13) — hint "Finish Week 13 to unlock".
  - Plant Cell → `w13-l1` (last of Week 13) — hint "Finish Week 13 to unlock".
  - Food Chain Survival → `w19-l2` (was `w19-l1`) — hint "Finish Week 19 to unlock".
- Reordered the Games grid: Quake Ready → Mystery Lab (wk 1) → Matter State Sandbox (wk 3) → Cell Division Lab (wk 12) → Animal Cell (wk 13) → Plant Cell (wk 13) → Food Chain Survival (wk 19). File: [registry.js](src/lib/games/registry.js).
- Commit: Gate games on last-lesson-of-week; move Cell Division Lab to Week 12

## VERSION_126
- Mystery Lab now gates on Week 5 (Scientific Investigation and Measurement) instead of Week 1 — matches the game's scientific-method theme. Related lesson flipped to `w05-l2`, hint "Finish Week 5 to unlock". Grid order swap: Matter State Sandbox (wk 3) now comes before Mystery Lab (wk 5).
- Commit: Move Mystery Lab gate to Week 5

## VERSION_127
- Quake Ready is now a single-level game — Levels 2 (Shake Safe) and 3 (Rescue Ops) removed.
  - [public/games/quake-ready/js/levels.js](public/games/quake-ready/js/levels.js): stripped the Level2 and Level3 entries from the `LEVELS` array. Level 1 (Fault Lab) is the only mission; the level-select renderer and "X / Y missions complete" footer auto-size to it.
  - [public/games/quake-ready/index.html](public/games/quake-ready/index.html): removed the `<script src="js/level2.js">` and `<script src="js/level3.js">` tags. The dormant JS files are kept on disk but never loaded.
  - [src/games/quake-ready/index.jsx](src/games/quake-ready/index.jsx): clear-event guard tightened from `[1, 2, 3].includes(…)` to `Number(data.levelId) === 1` — no accidental persistence of level 2/3 clears if the old pages are cached.
  - [src/lib/games/registry.js](src/lib/games/registry.js): `totalLevels: 3` → `1`; `countCompletedLevels` now returns 0 or 1 based on whether `l1` has been cleared.
- Commit: Reduce Quake Ready to a single Fault Lab level

## VERSION_128
- Quake Ready skips the level-select screen entirely — opening the game goes straight into Fault Lab (Level 1) via its briefing modal. Fewer taps, no empty 1-card grid.
  - [main.js](public/games/quake-ready/js/main.js): boot now calls `startLevel(1)` instead of `renderCards() + show('menu')`. Dead `renderCards` function removed.
  - `quitToMenu` repurposed: still runs cleanup (cancels rAF, calls `level.cleanup()`) but then posts `qr:exit` to the host instead of returning to the menu. All in-game buttons that said "Level Select" are now "Exit" and call the same path.
  - Back arrow in the top bar always exits to SciQuest (no level to quit back to).
  - Pause menu: "Level Select" button removed — only Resume / Sound / Restart / Exit game remain.
  - [index.html](public/games/quake-ready/index.html): `#menu` default class is now `screen` (not `screen show`) so the empty menu doesn't flash behind the briefing modal on load; header defaults to "Quake Ready" with the subtitle hidden.
- Commit: Quake Ready — skip level select, open straight into Fault Lab

## VERSION_129
- Mystery Lab: responsive-design pass across every screen (phone ≤640/≤480, tablet 641–1023, desktop ≥1024).
  - [styles.css](src/games/mystery-lab/styles.css): keyframes `ml-fly-across` + `ml-cloud-drift` use `110vw` instead of fixed `1400px` so bird/cloud animations always exit the viewport. `.ml-opening-grid` relaxed from `minmax(330px, 560px) minmax(440px, 1fr)` to `1fr 1fr` with a `@media (max-width: 900px)` collapse to one column + light-mode readability wash. Added utility responsive grid classes `.ml-twin-grid`, `.ml-cards-grid`, `.ml-tabs-grid` that collapse at 640/767px. Added `@media (max-width: 480px)` block tightening HUD, cards, buttons, opening copy, footer. Mascot speech bubble now capped at `min(220px, 100vw - 48px)` on phone.
  - [expedition.css](src/games/mystery-lab/expedition.css): map card `min-height` fluid (`clamp(220px, 50vh, 360px)` from `360px` fixed). Added `@media (max-width: 480px)` block shrinking map heading, compass, legend, location labels so the pond map reads on small phones.
  - [screens-b.jsx](src/games/mystery-lab/screens-b.jsx): observation `.ml-scene-card` height clamped (`clamp(260px, 56vh, 460px)` from `460`). Hypothesis grid → `.ml-cards-grid`; notebook sidebar → `.ml-tabs-grid`; two 1fr/1fr grids → `.ml-twin-grid`. Notebook padding + minHeight fluid.
  - [screens-c.jsx](src/games/mystery-lab/screens-c.jsx): lab bench card `minHeight` clamped; bench surface height → `min(360px, 72%)`; 5-column tools row → auto-fit `minmax(84px, 1fr)` so tests wrap on narrow cards. pH + results grids → `.ml-twin-grid`.
  - [screens-d.jsx](src/games/mystery-lab/screens-d.jsx): evidence grid, comic strip, conclusion form, supports checkboxes, case summary, rewards all switched to responsive utility classes. Comic strip `repeat(5, 1fr)` → auto-fit `minmax(96px, 1fr)`.
- No change to the portrait-rotate overlay — intentional UX for phones that need landscape to play.
- Commit: Mystery Lab — responsive across phone/tablet/desktop

## VERSION_130
- Games hub tidy-up pass (unslop/polish): every card now aligns in its grid row and the locked state wears a single quiet cue instead of four.
  - [GamesHubPage.jsx](src/pages/GamesHubPage.jsx): shared `CARD_SHELL` + `THUMB_WRAP` so unlocked and locked cards use the same frame (`aspect-video` thumb, `h-full`, same border/shadow). CSS Grid row-stretches them to one height.
  - Locked card redesigned: dropped the full-card `opacity-80`, the dark image wash, the giant centered lock button, and the top-right "LOCKED" pill. Kept the grayscale thumbnail and added a quiet lock chip at the bottom (same slot as Play) so both card types read as the same layout.
  - `CategoryBadge` is now `inline-flex` so it never stretches to full width inside a flex-col.
  - "LOCKED" / "Coming Soon" / "ALL GAMES" → sentence case ("Locked", "Coming soon", "All games").
  - Unlocked card thumb changed from `aspect-25/9` to `aspect-video` to match the locked thumbnail and give the hero art more vertical room.
- Commit: Tidy up Games hub cards and align unlocked/locked heights

## VERSION_131
- Locked game cards now mirror the unlocked density: difficulty dots + estimated time row, a 0/N progress bar, then the "Locked" chip. Same vertical skeleton as unlocked cards, zero dead space. [GamesHubPage.jsx `LockedCard`](src/pages/GamesHubPage.jsx).
- Commit: Fill locked-card space with difficulty + progress rows

## VERSION_132
- Mystery Lab opening screen fluid-sizes on wide monitors. At 100% zoom on ≥1600px displays the title lockup and copy block were pinned to 470/560px absolute, which made the left half look empty next to the full-bleed map art. The absolute caps are now viewport-aware `clamp()`s so the content scales with the hero width.
  - [styles.css](src/games/mystery-lab/styles.css): `.ml-opening-title` width `min(100%, 470px)` → `clamp(300px, 34vw, 640px)`; `.ml-opening-copy` max-width `min(46ch, 560px)` → `clamp(360px, 42vw, 680px)`; `.ml-opening-desc` cap `17px` → `19px`; `.ml-opening-hoot-line` + buttons get fluid font-sizes and padding; opening-grid padding cap raised (112px → 140px top, 96px → 128px side) so wide monitors don't look cramped against the edge.
  - All `clamp()` floors unchanged, so phone/tablet layouts stay the same and the ≤900px collapse still fires.
- Commit: Fluid opening title + copy so wide monitors stop looking empty

## VERSION_133
- Mystery Lab: ambient music now stops when the user exits the game. Before, `OpeningScreen` + `LegacyOpeningScreen` + `IntroScreen` started the procedural ambient loop on mount but never cleaned up — only `MapScreen` did — so exiting from the opening/intro left a `setInterval` scheduling melody notes against the Web Audio context forever.
  - [index.jsx](src/games/mystery-lab/index.jsx): top-level unmount cleanup `useEffect(() => () => mlAudio.stopAmbient(), [])` fires the 1.2s fade-out whenever the whole game unmounts, regardless of which screen was active. Also wrapped the host-provided `onExit` as `handleExit` which calls `mlAudio.stopAmbient()` first so the fade starts the instant the Back button is clicked, not after React tears down the tree.
- Commit: Fix Mystery Lab music continuing after exit

## VERSION_134
- Mystery Lab: whole game now fills wide viewports instead of pinning to the left edge. [expedition.css:19](src/games/mystery-lab/expedition.css#L19) was capping `.mystery-lab-root .screen` at `max-width: 1520px` with no auto margin, so anything past 1520px (100% zoom on a 1920-wide monitor) showed ~400px of empty cream on the right. The same rule was also overriding the `padding: 0` that `.screen.full-bleed` is supposed to apply to the cinematic opening / intro — so even the opening map art wasn't reaching the viewport edges.
  - Added `width: 100%; margin-inline: auto` so capped gameplay screens centre instead of left-anchoring.
  - Added a `.screen.full-bleed { max-width: none; padding: 0 }` override so the opening scene and intro cutscene go edge-to-edge again.
- Commit: Center Mystery Lab screens + let opening go full-bleed on wide monitors

## VERSION_135
- Food Chain Survival: fixed the boot-size bug where the canvas rendered at the wrong dimensions until the user toggled browser zoom. `resizeCanvas()` reads `current.level.world` to cap the buffer to world extent (1720×1200), but on first entry it ran *before* `level.init()` — and `this.world` is created inside `init()`, so the cap silently skipped. Any later resize (e.g. zoom change) saw the real world and snapped the canvas to the correct size, which is why toggling zoom appeared to "fix" it. [main.js:249-251](public/games/food-chain-survival/js/main.js#L249-L251): re-run `resizeCanvas()` once after `level.init()` so the boot state matches what any subsequent resize would produce.
- Commit: Fix Food Chain Survival canvas sizing on first entry

## VERSION_136
- AboutPage: added Aries Walao to the team but the entry referenced `ariesPhoto` / `ariesPhotoDark` without importing them, crashing the page with a `ReferenceError`. Added the two imports from the existing `src/assets/ARIES.jpg` and `src/assets/ARIESDARKMODE.jpg` files. [AboutPage.jsx:9](src/pages/AboutPage.jsx#L9) + [AboutPage.jsx:14](src/pages/AboutPage.jsx#L14).
- Commit: Add missing Aries photo imports to AboutPage

## VERSION_137
- Games hub: locked cards now expose an **unlock-week disclaimer tooltip** on the "Locked" pill at the bottom of the card. Hover (desktop) or tap (touch) the pill to reveal `game.unlockHint` (e.g. "Finish Week 3 to unlock"); Escape or tapping outside closes it. The pill is a real `<button>` with `aria-expanded` and `focus-visible` ring so keyboard users get the same hint on focus. Coming-soon cards (no related lesson) keep the non-interactive pill. [GamesHubPage.jsx:193-250](src/pages/GamesHubPage.jsx#L193-L250).
- AboutPage: removed the two unused `ariesPhoto` / `ariesPhotoDark` imports that VERSION_136 added — the Aries entry itself is currently commented out in `TEAM`, so the imports were dead code tripping ESLint's `no-unused-vars`. Re-add them together with the entry when Aries is restored. [AboutPage.jsx:1-14](src/pages/AboutPage.jsx#L1-L14).
- No change to the game-unlock notification system — that pipeline was already live: [App.jsx:882](src/App.jsx#L882) fires a `kind: "game-unlocked"` notification whenever `getGamesNewlyUnlockedBy()` flags a game, which surfaces as both a bottom-right toast ([XpToast.jsx:174-186](src/components/XpToast.jsx#L174-L186), 7s dwell, tap → Games hub) and a bell-dropdown entry ([NotificationBubble.jsx:33-40](src/components/NotificationBubble.jsx#L33-L40)).
- Commit: Add hover/tap unlock-week tooltip to locked game cards

## VERSION_138
- Forgot password flow now works end-to-end. The "Forgot password?" button in the login modal was a no-op; it now opens a reset-email form, calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })`, and shows a "Check your email" confirmation. The recovery link lands back on the app; `src/App.jsx` detects `type=recovery` in the URL query/hash (same pattern used for invite links) and routes to a new `password-reset` view that renders `PasswordResetPage`. That page uses the temporary recovery session to call `supabase.auth.updateUser({ password })`, then signs the user out so they log in fresh with the new password.
  - [AuthContext.jsx](src/context/AuthContext.jsx): added `sendPasswordReset(email)` and `updatePassword(newPassword)`, exposed on the context value.
  - [AuthModal.jsx](src/components/modals/AuthModal.jsx): new `phase === "forgot" | "forgot-sent"` branch with email input, success state, and "Back to login" links. Wired the existing "Forgot password?" button via `openForgot`.
  - [App.jsx](src/App.jsx): recovery-URL detection (`_isRecoveryFlow`), new `password-reset` case in `renderView`, added to `isPortalView` so the navbar is hidden, excluded from the sessionStorage nav persistence so a refresh after reset does not loop.
  - [PasswordResetPage.jsx](src/pages/PasswordResetPage.jsx): new page. Mirrors the signup password rules (length/upper/lower/number), shows the "expired/invalid link" screen when Supabase cannot restore a recovery session within 2s.
- Commit: Wire up forgot-password flow with Supabase recovery link

## VERSION_139
- Fixed the password-reset link dropping users on the landing page instead of the reset form. supabase-js strips `type=recovery` from the URL while it initialises, which could finish before `App.jsx` read the URL. The flag is now captured once in [supabaseClient.js](src/lib/supabaseClient.js) as `isRecoveryLink`, before `createClient` runs, and `App.jsx` uses it for `_isRecoveryFlow`.
- [AuthContext.jsx](src/context/AuthContext.jsx): the inactivity-expiry check no longer signs out the fresh recovery session when an old `sq_last_active` timestamp is still in localStorage. Without this, the reset page would show "Reset link expired".
- Commit: Fix recovery link losing type=recovery before the reset view mounts

## VERSION_140
- Fixed the reset link logging users straight into the app instead of showing the reset form. Root cause: supabase-js wipes the tokens from the link with `location.hash = ''`, which fires `popstate` with no state, and the back/forward handler in [App.jsx](src/App.jsx) treated that as "go to home". `handlePop` now ignores popstate entries without an `sqView`. The same bug was also knocking teacher invite links off the teacher-setup page.
- [PasswordResetPage.jsx](src/pages/PasswordResetPage.jsx): the "Password updated" screen now renders before the `!user` check. The success path signs the recovery session out, so users were seeing "Reset link expired" after a successful reset.
- [PasswordResetPage.jsx](src/pages/PasswordResetPage.jsx): hidden `autocomplete="username"` field with the account email, so Chrome's password manager offers to update the saved login instead of keeping the old password for autofill.
- Narrowed the VERSION_139 inactivity bypass in [AuthContext.jsx](src/context/AuthContext.jsx): it now applies only to the session the link itself created (`isRecoverySession` in [supabaseClient.js](src/lib/supabaseClient.js) matches the link's access token), so a hand-typed `#type=recovery` can no longer revive a stale session on a shared machine. That session also restarts the inactivity clock (fresh `sq_last_active`, remember-me off), so an old remember-me deadline can't sign the user out mid-reset.
- Commit: Fix password reset link skipping the reset form and showing "expired" after success

## VERSION_141
- Achievement toasts on mobile are now medal-only and sit in the bottom-right corner instead of centered (`XpToast.jsx`, `LandingPage.jsx` `AchievementToast`). Text is kept for screen readers and shows again from the `sm` breakpoint up.
- Quiz results / retry: scroll-to-top now runs after the quiz ↔ results swap commits, so the answer review always starts at Q1 instead of sometimes landing on the last question (`QuizContainer.jsx`).
- Removed the floating "Top" back-to-top button from lesson pages (`LessonTemplate.jsx`).
- Commit: Compact mobile achievement toasts, fix quiz review scroll start, remove lesson back-to-top button

## VERSION_142
- Added a dev-only `VITE_UNLOCK_ALL_GAMES=true` flag (`src/lib/games/registry.js` `isGameUnlocked`) that unlocks every lesson-gated game on the Games hub for testing. Ignored in production builds; "Coming soon" games stay locked.
- Commit: Add dev-only VITE_UNLOCK_ALL_GAMES flag to unlock all games for testing

## VERSION_143
- Mobile layout for Matter State Sandbox and Cell Division Lab. In portrait on phones/tablets (≤ 900px wide) the game stage is now exactly 50% of the visible screen height; the controls (sandbox) / notebook (cell division) take the rest and scroll if they don't fit. New override file [PortraitGameFrame.css](src/components/games/PortraitGameFrame.css), scoped to a `sq-portrait-frame` wrapper, so no file inside either game was edited.
- Landscape on a touch phone now shows a full-screen "Turn your phone upright" prompt over both games ([PortraitOnlyPrompt.jsx](src/components/games/PortraitOnlyPrompt.jsx)).
- [GamePlayPage.jsx](src/pages/GamePlayPage.jsx): new `PORTRAIT_ONLY_GAMES` set; wrapper exposes the measured visible height as `--sq-game-vh`; the desktop taskbar-overhang correction is skipped on touch devices, where it could cut a strip off the game behind the browser's URL bar / bottom toolbar.
- Commit: Half-screen portrait stage and landscape rotate prompt for sandbox and cell division games

## VERSION_144
- Cell Division Lab: drag to pan the camera. Once zoomed in past 100%, a one-finger or mouse drag that starts on an empty part of the stage now slides the view around the cell ([ProcedureFrame.jsx](src/games/cell-division-lab/ui/ProcedureFrame.jsx) `handlePanStart` / `handlePanMove` / `handlePanEnd`). Drags that start on something a procedure handles (chromosomes, poles, DNA bases, the drawing area, buttons) still go to the procedure. A second finger hands the gesture to the existing pinch. Cursor shows grab / grabbing while zoomed.
- Updated the zoom tooltip and the How to Play text to mention dragging.
- Commit: Add one-finger / mouse drag-to-pan on the zoomed Cell Division stage
- Teacher portal now identifies students by code everywhere (dashboard Needs attention, Latest submissions, rosters, gradebook, etc.): `fetchTeacherDashboard` in `src/lib/teacher.js` sets each student's `name` to `student_number`, falling back to full name only when a student has no code. Lists sort by code. Removed the roster-only `rosterLabel` helper from `TeacherPortalPage.jsx` (now redundant).
- Commit: Show student codes instead of names across the teacher portal

## VERSION_142
- Admin portal now shows student codes instead of names (Users table, Recent users, student lists): `toUserRow` in `src/lib/users.js` uses `student_number`, falling back to full name when a student has no code. `STUDENT_COLUMNS` now selects `student_number`. Teachers/admins still show names.
- Commit: Show student codes instead of names in the admin portal

## VERSION_143
- Admin portal no longer displays user/student emails: removed the email sub-line under names in Recent users, Users table + cards, and Students table + cards, and dropped the "(email)" from the Remove user / Wipe data confirm dialogs (`src/pages/AdminDashboardPage.jsx`). Users search still matches email. Teachers page keeps teacher emails.
- Commit: Hide emails in the admin portal; show student codes only

## VERSION_144
- Added `supabase/seed_live_quest_general_knowledge.sql`: a 20-question "Grade 7 General Knowledge" Live Quest set (14 multiple-choice, 6 true/false; science, Philippine history/geography, math, art). Manual seed, not a migration — run in the Supabase SQL Editor. Gives every staff member their own copy; idempotent by title. Last question is double points.
- Commit: Add Grade 7 general knowledge Live Quest seed set

## VERSION_145
- TEMPORARY: all games force-unlocked on the Games hub for testing. Real lesson gate in `isGameUnlocked` (`src/lib/games/registry.js`) is commented out and replaced by a `return true` stub. Revert before shipping.
- Commit: Temporarily unlock all games for testing

## VERSION_146
- Animal Cell, Level 1: the dog room is now vector art. New SVG sprite sheets in `public/games/animal-cell/art/` — `dog.svg` (`dog-active` / `dog-idle` / `dog-tired` / `dog-collapsed`), `bowl.svg` (`bowl-empty` / `bowl-half` / `bowl-full`), `particles.svg` (`particle-food` / `particle-breath`), `room.svg` (`window` with sky + sun, `cabinet`, `desk`). They replace the nine PNG sprites (deleted) and, for this game, plant-cell's window/sun PNGs and its 1.25 MB painted room backdrop (switched off in new `src/games/animal-cell/styles.css`, scoped `.ac-root`). ~29 KB of SVG in place of ~1.75 MB of PNG.
- [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx) rewritten as one responsive SVG scene: the 320 × 220 viewBox holds window, dog and bowl; wall and floor bleed past it and the furniture stands just outside it, so wide stages show more room and a phone held upright crops to the middle. Kibble and breath now start/end at each pose's mouth and nose.
- Shared cell-game shell ([LabFrame.jsx](src/games/plant-cell/ui/LabFrame.jsx) + [styles.css](src/games/plant-cell/styles.css), so Plant Cell gets this too): fixed the page being wider than a phone (title pushed Restart and the sidebar text off-screen) by pinning the shell column to `minmax(0, 1fr)`. New phone layout (≤ 768px): 52px top bar with icon-only Exit and "Level N" stacked over the name; sidebar capped at 38% of the visible height and scrolling past it; quest eyebrow hidden; compact readout/equation; narration and answer pills stacked under the picture instead of covering it; sliders side by side at 44px tall.
- Key terms are now a disclosure (`<details>`): open on desktop, folded on phones; opening scrolls them into view.
- [animal-cell.md](docs/asset-prompts/animal-cell.md): added the Level 1 SVG sheet brief (ids, cell sizes, anchors, palette, rules).
- Commit: Vector dog room and phone portrait layout for the Animal Cell game

## VERSION_147
- Mystery Lab, landscape phones (≤ 520px tall): new layout block at the end of [expedition.css](src/games/mystery-lab/expedition.css), replacing the old map-only `max-height: 520px` rule. Phones in portrait already get the "rotate" overlay, so this is the phone layout.
- Slim HUD (labels hidden, smaller pills) and compact screen headers (eyebrow hidden, 17px title, 44px buttons). Notch / home-bar safe-area padding on the HUD and page gutters.
- Observation + Lab screens (new `ml-fit` class): the scene card fills the height left under the header instead of a fixed 260–460px box that forced scrolling; the sidebar is 240px and scrolls on its own.
- Lab bench: title shrinks, beakers and tool descriptions hide, all five tool cards sit in one row along the bottom of the bench (new hook classes `ml-lab-title`, `ml-tool-btn`, `ml-tool-art`, `ml-tool-label`, `ml-tool-desc`, `ml-lab-beaker` in [screens-c.jsx](src/games/mystery-lab/screens-c.jsx)).
- Map fills the height beside a 220px journal; Evidence Board comic panels drop to 88px tall (`ml-comic-panel` in [screens-d.jsx](src/games/mystery-lab/screens-d.jsx)).
- Commit: Fit Mystery Lab gameplay screens to landscape phone screens

## VERSION_148
- Mystery Lab is now drawn entirely in SVG. Every PNG it loaded (~65 files, 31 MB: clues, map sprites, ponds, lab bench + tools, mini-game props, intro cutscenes, opening map, title lockup, button icons, Detective Hoot) is redrawn as flat two-tone vector React components in the new [art/](src/games/mystery-lab/art/) folder: `clues.jsx`, `nature.jsx`, `buildings.jsx`, `lab.jsx`, `scenes.jsx`, `cutscenes.jsx`, `opening.jsx`, plus the `Art.jsx` wrapper (`label` → `role="img"` + `aria-label`, otherwise `aria-hidden`).
- Observation scene ([screens-b.jsx](src/games/mystery-lab/screens-b.jsx)) is one `<svg viewBox="0 0 1200 520">`. The backdrop bleeds far past the viewBox so any card shape is filled, and the clues are `<g role="button">` parts of the picture (keyboard: Tab + Enter/Space, dashed focus ring), so they scale with the scene and never drift. Clue positions live in `SCENE_CLUES` (scene units). Replaces `CLUE_POS`, `ClueWrapper`, `ClueSprite` and the PNG backdrop.
- Swapped every `<img>`/`<image>`/CSS `url()` in [screens-a.jsx](src/games/mystery-lab/screens-a.jsx), [screens-c.jsx](src/games/mystery-lab/screens-c.jsx), [ExpeditionMap.jsx](src/games/mystery-lab/ExpeditionMap.jsx) (`WorldSprite` is now a name → component map) and [world.jsx](src/games/mystery-lab/world.jsx). Cover/top-anchored crops use `preserveAspectRatio`; CSS gains `aspect-ratio` where elements size from one side, `img` selectors now target `svg` / `.ml-world-sprite`, and the dead `--opening-map` variable is gone.
- Deleted `public/games/mystery-lab/` (all PNGs, `PROMPTS.md`, `preview.html`). [mystery-lab-lab-tent.md](docs/asset-prompts/mystery-lab-lab-tent.md) marked superseded.
- Commit: Redraw all Mystery Lab art as responsive inline SVG and drop the PNG assets

## VERSION_149
- Mystery Lab: put the opening screen and the four intro cutscenes back on their original PNG art (the SVG redraw is only wanted for gameplay). [screens-a.jsx](src/games/mystery-lab/screens-a.jsx) and the cutscene/opening/Hoot rules in [styles.css](src/games/mystery-lab/styles.css) are back to their pre-VERSION_148 state, and the 18 PNGs they load (`cutscene/*`, `detective-hoot.png`, opening map, title lockup, button icons) are restored under `public/games/mystery-lab/`.
- Removed the now-unused `art/cutscenes.jsx`, `art/opening.jsx` and `DaisyShape` in [nature.jsx](src/games/mystery-lab/art/nature.jsx). Map, observation, lab and mini-game art stay SVG.
- Commit: Restore original PNG intro and cutscenes in Mystery Lab, keep SVG gameplay art

## VERSION_150
- Mystery Lab, landscape phones (≤ 520px tall): the top nav bar (HUD) is hidden and a round pause button sits in the top-right corner instead, same look as the Quake Ready / Food Chain pause button (two bars, 44px tap target). It opens a "PAUSED" menu (native `<dialog>`: Esc closes, focus is trapped and returned) with the HUD's info and controls: tests left, XP, case progress, Resume, Sound on/off, Light/Dark mode, Exit game.
- New `PauseMenu` in [shared.jsx](src/games/mystery-lab/shared.jsx) (+ `logOut` icon), rendered next to the HUD in [index.jsx](src/games/mystery-lab/index.jsx) on gameplay screens only (not the opening/intro). Styles + the phone swap in [expedition.css](src/games/mystery-lab/expedition.css); screens get a 54px right gutter on phones so the button never covers their own buttons. Removed the now-unused slim-HUD phone rules. Desktop/tablet unchanged.
- Commit: Replace Mystery Lab top bar with a pause button and menu on landscape phones

## VERSION_151
- Mystery Lab: removed the purple/blue/yellow oil-sheen stripes from the polluted pond art (`PondPollutedShape` in [scenes.jsx](src/games/mystery-lab/art/scenes.jsx)) — affects the Pond A observation scene and the case-report pond.
- Commit: Remove oil-sheen stripes from Mystery Lab polluted pond

## VERSION_152
- Removed the temporary dev-only viewport readout (`ViewportDebug.jsx` and its hook-up in `GamePlayPage.jsx`). Its readings showed Chrome on iPhone reports identical heights with the toolbar expanded or minimised, so the freed band can't be detected; decided to leave the layout as is.
- Corrected the comment on the cell-division frame rule in `PortraitGameFrame.css` to record that finding.
- Commit: Remove viewport debug readout; document iOS Chrome toolbar limitation

## VERSION_153
- Added three course-wide "open all" switches — Open all lessons, Open all quizzes, Open all games — to the Settings tab of both the admin and teacher portals (shared `src/components/portal/UnlockSettingsPanel.jsx`). When a switch is on, students skip that scope's prerequisites: lessons/weeks open without the previous quiz or week, a quiz opens without the lesson's signature interactive, every game opens without its related lesson. Publish / hide / schedule settings still apply.
- New `course_unlock_settings` table (one row per scope, missing row = off) with RLS (signed-in read, staff write — flagged tighten-before-production) and realtime, in `supabase/migrations/20261205000000_course_unlock_settings.sql`; `supabase/schema.sql` updated. Data access in new `src/lib/unlockSettings.js`.
- Wired the switches into `lessonGating.js` (`allOpen` param on `isWeekUnlocked` / `weekLockReason`), `LessonsPage.jsx`, `LessonContentPage.jsx` + `LessonTemplate.jsx` (lesson tab bar), and `App.jsx` (signature-interactive hold, Games hub `bypassLocks`, no "game unlocked" toast while games are open).
- Admin Settings tab: removed the placeholder School Profile / Branding / Notifications / Integrations sections (none were saved anywhere) and the now-unused `ScrollTrigger` registration and icon imports. Teacher Settings tab: replaced the "coming soon" placeholder.
- Commit: Add open-all lessons/quizzes/games switches to portal Settings
- Mystery Lab observation scene: re-spaced the clues so they sit where they make sense and stop crowding the reeds and pond rim (`SCENE_CLUES` in [screens-b.jsx](src/games/mystery-lab/screens-b.jsx)). Pond A: chemical vapour rises off the water at the left, dead fish float mid-pond (bigger), the murky patch sits where the factory sludge flows in, the thermometer is staked in the right bank. Pond B: clear-water ripples upper-left, healthy fish mid-pond (bigger), thermometer on the right bank. Drain pipe unchanged.
- Commit: Re-space Mystery Lab observation clues across the pond

## VERSION_153
- Animal Cell Level 1: redrew the dog sprite sheet [dog.svg](public/games/animal-cell/art/dog.svg). Filled, tapered legs with rounded paws replace the stroked tubes. The body and neck are one smooth shape with a haunch line and belly shading, the head is rounder with a cream muzzle, a bigger eye and a cheek blush, and the dog now wears a teal collar with a yellow tag and has a soft ground shadow. Active: trotting legs, ear flying back, tail up, tongue out. Idle: standing, ear hanging. Tired: sitting with its head drooped, half-closed eyes, a worried brow and a sweat drop. Collapsed: lying flat with its head on its front paws and eyes closed.
- Same ids, 220 × 180 cells, paws on y = 172 and the same mouth/nose anchors, so [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx) is unchanged. Added the collar/tag/sweat colours to [animal-cell.md](docs/asset-prompts/animal-cell.md).
- Commit: Redraw the Animal Cell dog sprites with cleaner shapes, collar and clearer poses

## VERSION_154
- Animal Cell Level 1: the room view now has a magnifying lens floating above the dog that shows one of its cells live (glucose/oxygen/energy/CO₂ streams, cytoplasm fading with health). A translucent cone runs from a dashed ring on the dog's body (it follows each pose) up to the lens, so one picture shows the whole animal and the inside of a cell together. The "Inside a cell" toggle still opens the full-size labelled cell. Lens geometry (`LENS`, `LENS_CELL_SCALE`, per-pose `body` anchors) is in [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx); the screen-reader label now mentions the lens.
- [AnimalCellView.jsx](src/games/animal-cell/AnimalCellView.jsx): new optional `className`, `isFramed` and placement props (x / y / width / height) so it can nest inside another SVG. The defaults keep Levels 1 and 3's normal cell view unchanged.
- Commit: Add a live magnified-cell lens to the Animal Cell dog view

## VERSION_155
- Animal Cell Level 1 lens: moved to the right-hand wall beside the dog and made bigger (`LENS` now `{ x: 254, y: 70, r: 64 }`, `LENS_CELL_SCALE` 0.45), in [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx). The dog moved left under the window (`DOG_X` 186 → 120) to make room. The cone is now drawn behind the dog so it doesn't wash over its head, and the breath puffs go forward and slightly down (`l 34 4`) so they don't run into the lens.
- Commit: Move the Animal Cell magnifying lens beside the dog and enlarge it

## VERSION_156
- Animal Cell Level 1 lens moved to the left-hand wall (`LENS = { x: 72, y: 72, r: 64 }`) in [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx). The dog moved back right (`DOG_X` 190). The window moved to the right wall, smaller (80 × 94 at 214, 10) so its sill clears the dog's head, and its floor sunlight and wall glow moved with it. Breath puffs go back up and to the right (`l 46 -38`).
- Commit: Move the Animal Cell lens to the left wall and the window to the right

## VERSION_157
- Animal Cell Level 1: the magnifying lens is now a button. Clicking it (or Enter/Space when focused) smoothly grows it 1.5× into the middle of the room (`LENS_ZOOM = { x: 160, y: 110, scale: 1.5 }`) so the cell and its labels are readable, with a 30% dark tint over the rest of the room. Clicking the lens again, clicking the tint or pressing Escape zooms back out. A "Tap the lens to zoom in" hint sits under the lens when it's small. The animation uses transform/opacity only and is off with the game's or the OS's reduced-motion setting. The focus ring is an orange lens rim. The scene SVG is now `role="group"` (an `img` can't contain a button). Files: [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx), [styles.css](src/games/animal-cell/styles.css).
- Commit: Click the Animal Cell lens to zoom into the magnified cell

## VERSION_158
- Plant Cell is now all SVG, like the Animal Cell game. All 49 PNGs in `public/games/plant-cell/art/` (≈ 11 MB: painted room plates, furniture, five plant stages, pot, soil, window, sun, beam, particles, full cell, water-cell parts, unused stoma/leaf art) and its `PROMPTS.md` are deleted.
  - New sprite sheets: [room.svg](public/games/plant-cell/art/room.svg) (`window-frame` with empty glass, `cabinet` with watering can + leaf pin board, `workbench` with microscope + terrarium + lamp) and [particles.svg](public/games/plant-cell/art/particles.svg) (`particle-sunlight` / `-water` / `-co2` / `-glucose` / `-oxygen`).
  - [PlantView.jsx](src/games/plant-cell/ui/PlantView.jsx) rewritten as one responsive SVG room (same approach as AnimalView): wall and floor bleed past the 320 × 220 viewBox so wide stages and upright phones show more room instead of bands. Layout matches the dog room: magnifying lens on the left wall, plant in the middle, window on the right wall. The plant is drawn in code from one droop number: the leaves turn down, narrow and fade from green to olive, and the stem tip flops, smoothly instead of cross-fading five pictures. Pot, soil (dry → wet colour), sun, moon, rain, curtains, bag, salt and drought cracks are all inline SVG.
  - Plant rooms get the same magnifying lens as the dog: a live leaf cell with a cone to a leaf, click to zoom 1.5×. The lens is now one shared component, [MagnifierLens.jsx](src/games/plant-cell/ui/MagnifierLens.jsx) + [LensCone.jsx](src/games/plant-cell/ui/LensCone.jsx), used by both PlantView and [AnimalView.jsx](src/games/animal-cell/AnimalView.jsx). Its CSS moved to the plant stylesheet as `pc-lens*`; the now-empty `src/games/animal-cell/styles.css` is deleted. Level 1 passes `cellRate` so its lens cell photosynthesises even though the room hides the outputs.
  - [CellView.jsx](src/games/plant-cell/ui/CellView.jsx) draws the cell inline from [organelles.js](src/games/plant-cell/data/organelles.js), so the Level 3 hotspots finally sit on the organelles. The vacuole grows with `vacuoleFill`. Two ribosome spots moved inside the membrane. It also takes `className` and placement props so it can sit in the lens.
  - [WaterCell.jsx](src/games/plant-cell/ui/WaterCell.jsx) (Level 2 in both cell games): wall, membrane, vacuole, nucleus, chloroplasts, turgor arrows, animal cell and burst scraps are plain SVG shapes.
- Briefs: [plant-cell.md](docs/asset-prompts/plant-cell.md) rewritten as the all-SVG brief. [plant-cell-water-cell.md](docs/asset-prompts/plant-cell-water-cell.md) marked superseded. [animal-cell.md](docs/asset-prompts/animal-cell.md) no longer points at deleted PNGs.
- Not changed: `src/assets/plantcell.png` (the game card thumbnail, also used by the Week 13 lesson).
- Commit: Convert Plant Cell art to SVG with a responsive room scene and shared magnifier lens

## VERSION_159
- About page: replaced Miguel's light-mode team photo with new formal headshot (`src/assets/MIGUEL.jpg`, 800×800 JPG, ~58 KB); removed old `MIGUEL.png`; updated import in `AboutPage.jsx`.
- Commit: Update Miguel's About page photo with new headshot

## VERSION_154
- Fixed the signup email-code screen on phones (`src/components/modals/AuthModal.jsx`, "Verify your email"): the 8 code boxes were a fixed 44px wide, so the row (408px) was wider than the card on any phone — worse with Android Chrome's page zoom — and the card clipped the first and last box out of reach. Boxes now share the row (`flex-1 min-w-0 max-w-11`, up to 44px each), the gap is 6px on phones (8px from `sm`), and the card's side padding is 20px on phones (32px from `sm`). Reproduced and checked in headless Chrome at 412/393/360/330/300px widths: before, boxes 1 and 8 were 30/21/4/0/0px visible; after, fully visible and tappable at every width.
- Commit: Fit signup code boxes on narrow and zoomed phone screens

## VERSION_155
- Fixed the sign-in/sign-up popups misaligning under phone text zoom (iPhone Chrome) and with long emails (`src/components/modals/AuthModal.jsx`). The tinted header band on the login/signup, forgot-password and "Verify your email" cards was a separate layer with a fixed height (136px / 136px / 204px), so taller text — text zoom, or a long email wrapping to two lines — ran past its edge. The tint is now the header's own background, so it always ends just below the header text; spacing at normal text size is unchanged (the forgot-password band now covers its whole description, which it never did before).
- Long emails on the "Verify your email" and "Check your email" screens now wrap at the "@" instead of mid-word (`withEmailBreak`, `break-words` instead of `break-all`).
- Section picker on signup keeps its name on one line with "…" (`truncate`) instead of wrapping out of its fixed 40px box.
- Commit: Make auth popup headers grow with text; wrap long emails at @

## VERSION_160
- `supabase/seed_demo_students.sql`: 20 more demo students per section — `7 - Obedience` now SQ-OB-001…055 (was 035), `7 - Optimistic` now SQ-OP-001…057 (was 037). Same random Week 1–3 progress. Re-running only adds the new ones (existing emails skipped).
- Commit: Seed 20 more demo students in each of Obedience and Optimistic

## VERSION_161
- `supabase/seed_demo_students.sql`: demo students cut to 20 per section (SQ-OB-001…020, SQ-OP-001…020) instead of 55/57. Running it now deletes any `@sciquest.demo` account numbered above 020 first; real students (non-demo emails) are never touched.
- Commit: Limit demo-student seed to 20 per section and trim extras

## VERSION_162
- `supabase/seed_demo_students.sql`: demo student numbers now use the real format `0126000XXXX` (e.g. 01260000075) with random, collision-checked last 4 digits instead of `SQ-OB-001`. Logins stay `sq-ob-NNN@sciquest.demo` / `sq-op-NNN@sciquest.demo`. Re-running converts already-seeded demo students still on old numbers; real students untouched.
- Commit: Use real 0126000XXXX student-number format for demo students

## VERSION_163
- Added `supabase/seed_teacher_account.sql` (manual seed, not a migration): teacher account `isbenigla@fatima.edu.ph` / `123456`, staff row (role `teacher`, I.S. Benigla), and My Sections links to `7 - Obedience` and `7 - Optimistic`. Idempotent; removal query in header.
- Commit: Add teacher account seed for I.S. Benigla

## VERSION_164
- Admin Teachers table: Classes and Students columns were hardcoded to 0. `fetchTeachers` in `src/lib/users.js` now counts Classes = the teacher's `teacher_sections` rows and Students = students whose section is one of those.
- Commit: Show real class and student counts in admin Teachers table

## VERSION_165
- `seed_demo_students.sql` and `seed_teacher_account.sql`: seeded demo students and the I.S. Benigla teacher account now copy the join time (`created_at` on `students`/`staff` and `auth.users`) of a random real student, so the admin tables match real accounts instead of showing "today". Re-runs don't reshuffle; real accounts untouched.
- Commit: Give seeded demo accounts real students' join times

## VERSION_166
- Fixed Food Chain Survival level select not resetting after an admin wipe. `admin-wipe-user-data` only clears Supabase rows, but the game reads unlock state from `localStorage['fcs_progress_v2']`.
  - `public/games/food-chain-survival/js/main.js`: added a `fcs:setProgress` postMessage listener that overwrites in-memory `progress`, mirrors it to localStorage, and re-renders the level grid.
  - `src/games/food-chain-survival/index.jsx`: on iframe load, fetches `game_progress` for this user via `getProgress`, maps rows to `{levelNum: {cleared, stars}}`, and posts `fcs:setProgress`. Supabase becomes the source of truth.
  - `src/lib/users.js`: `wipeUserData` now also clears `fcs_progress_v2` and `qr_progress_v1` from localStorage when the admin wipes their own account, so a same-browser standalone test reflects the reset.
- Commit: Hydrate Food Chain Survival level unlocks from Supabase so admin wipe actually resets them

## VERSION_167
- Fixed Food Chain Survival: the "What I learned" post-level modal did nothing on Levels 1 and 2, but worked on Level 3. Cause: `showPostEdu` called an `unlocked()` helper that was never defined, so clicking the button threw `ReferenceError`. Level 3 slipped through because it has no next level, which short-circuited the reference.
  - `public/games/food-chain-survival/js/main.js`: added a local `unlocked(meta)` that delegates to the shared `LS.chainUnlock(meta, G.LEVELS, progress)` — level 1 is always open, each later level unlocks once the previous is cleared.
- Commit: Fix Food Chain Survival "What I learned" modal failing on Levels 1 and 2

## VERSION_168
- Added a "Hot" ribbon to the Games hub that marks the game students are playing most right now, adjusts automatically from Supabase.
  - New `src/lib/games/hotGame.js` — groups the last 30 days of `game_sessions` by `game_id` client-side (RLS already lets any authenticated user read sessions; no student_id leaves this module). Winner needs ≥ 5 sessions AND ≥ 3 distinct players, so a brand-new drop or a single enthusiast can't trivially win; ties break on more distinct players. At most one game is marked hot; if no game clears the bar, no badge shows.
  - `src/pages/GamesHubPage.jsx`: added a `HotBadge` (flame icon, orange→red gradient pill, respects `prefers-reduced-motion`) in the top-right of the thumbnail, matching the existing category badge's top-left. `UnlockedCard` takes a new `isHot` prop; the hub fetches `fetchHotGameId` on mount and marks the matching card.
- Commit: Add auto-updating "Hot" badge to the most-played game on the Games hub

## VERSION_169
- Mobile lesson page: the floating "Try the Interactive" button is now a 56px round icon button (sparkles, or a check once done) instead of a wide text pill, and sits on the left directly above the notification bell instead of on the right.
  - `src/components/LessonTemplate.jsx`: `bottom-[92px] left-6 h-14 w-14 rounded-full`, icon-only with an `aria-label`/`title`; still hidden at `lg` and up, where the sidebar button shows.
- Commit: Make mobile interactive button a round icon stacked above the notification bell

## VERSION_170
- Synced the mobile lesson page's floating buttons: after a refresh, the round interactive button no longer appears before the notification bell; both now show up in the same frame once auth finishes loading.
  - `src/App.jsx`: new `isAuthReady = !loading`; the `NotificationBubble` render is gated on it and it's passed to `LessonContentPage`.
  - `src/pages/LessonContentPage.jsx` → `src/components/LessonTemplate.jsx`: new `isAuthReady` prop (defaults `true`, so the lesson editor preview is unchanged) gates the floating interactive button.
- Commit: Show the mobile interactive button and notification bell together after auth loads

## VERSION_171
- Pop-up toasts (XP, achievement, level-up, quiz graded, game unlocked) are now all one size: a 64px icon-only circle on phones, and a fixed 384×64 rounded pill from 640px up. Previously each kind sized to its text, and only XP/achievement toasts went icon-only on phones.
  - `src/components/XpToast.jsx`: shell is `h-16 w-16 rounded-full` → `sm:w-96` pill; text column is `sr-only` on phones (still read by screen readers), and each text line truncates with an ellipsis on desktop so long labels can't stretch the pill; the game-unlock chevron hides on phones. Removed the now-unused `isCompactOnMobile`.
- Commit: Make all pop-up toasts one size: circle on phones, fixed pill on desktop

## VERSION_172
- Games hub: new "Most played" row (top 3 games) between Live Quest and All games, answering the panel's defense suggestion. Each entry shows rank (1/2/3 with gold/silver/bronze + number), thumbnail, title, plays and players; tapping an unlocked one opens the game. Loading skeleton, empty state ("No plays yet…") and an error state with Try again.
  - `src/components/games/MostPlayedGames.jsx` (row, loads its own data) + `src/components/games/MostPlayedItem.jsx` (one ranked entry; locked games render as text with their unlock hint, not a dead button).
  - `src/pages/GamesHubPage.jsx`: renders the row; new `getLockReason` shared by the grid and the row so both agree on what's locked; All games section spacing `mt-5` → `mt-8`.
- Admin Settings tab: new "Games hub · Most played" panel with 3 switches — Rank by different players (default off = total plays), Only count the last 30 days (default off = all time), Show locked games (default on = shown with a lock + unlock hint). `src/components/portal/GamesHubSettingsPanel.jsx`, exported from `components/portal/index.js`, added to `AdminDashboardPage.jsx` SettingsTab.
- Data: `src/lib/games/most-played.js` (`fetchGamePlayStats` via RPC, pure `rankMostPlayed`) and `src/lib/games/hub-settings.js` (read/upsert the switches, camelCase ↔ snake_case).
- Plays are now actually recorded: `src/pages/GamePlayPage.jsx` starts a `game_sessions` row when a student opens a game and ends it on exit (nothing called `startSession` before, so the table was empty and the HOT badge could never appear). StrictMode-safe; staff aren't logged.
- Migrations: `20261211000000_games_hub_most_played.sql` (`games_hub_settings` one-row table, RLS: signed-in read / admin-only write; `game_play_stats()` SECURITY DEFINER aggregate returning per-game counts only) and `20261211000100_game_sessions_game_idx.sql` (index on `game_sessions (game_id, started_at)`). `supabase/schema.sql` updated.
- Commit: Add top-3 Most played row to Games hub with admin ranking switches and play tracking

## VERSION_173
- Added `supabase/seed_demo_game_plays.sql`: demo plays for the Games hub Most played row — #1 food-chain-survival (16 players, 38 plays), #2 matter-state-sandbox (15, 31), #3 quake-ready (15, 24); 46 players total. Built on the 40 demo students from `seed_demo_students.sql` (raises a clear error if they're missing; six demo students play two games). Fixed per-player play counts so totals are exact; times random within the last 27 days so the order holds under all three admin switches. Idempotent (re-run replaces only demo students' plays of these games), with a one-line removal query in the header. Manual dev/demo seed, not a migration.
- Commit: Add demo game-play seed for the Most played row (Food Chain, Matter Sandbox, Quake Ready)

## VERSION_174
- Halved the Most played demo data in `supabase/seed_demo_game_plays.sql`: #1 food-chain-survival 8 players / 19 plays, #2 matter-state-sandbox 8 / 16, #3 quake-ready 7 / 12 (23 players, all different demo students — no more overlap). Only needs 23 demo students now. Re-running replaces the previous 46-player data.
- Most played row hover animation (`src/components/games/MostPlayedItem.jsx`): card lifts 4px with a bigger shadow and orange border, thumbnail zooms to 110%, Play button grows to 110% with its icon nudging right; keyboard focus lifts the card too. All motion is `motion-safe:` (reduced-motion users get only the color/shadow change), and transitions name Tailwind v4's separate `translate`/`scale` properties so they animate instead of snapping. Locked entries stay still.
- Commit: Halve Most played demo data and add hover animation to the top-3 games

## VERSION_175
- Games hub: replaced the "Most played" widget row with a **"Class Fave"** badge on the top-right of each top-3 game card in the All games grid. Same ranking as before (play counts + admin switches). The rank number is never shown; the orange→red gradient shifts with rank instead (#1 `from-orange-600 via-red-600 to-rose-700`, #2 `from-orange-500 via-orange-600 to-red-600`, #3 `from-amber-500 via-orange-500 to-orange-600`). White ring + dark drop shadow keep it visible on light and dark thumbnails; text shadow keeps the white label legible. Locked top games (when the admin allows) wear it outside the grayscale so it stays in color. Screen readers hear "Class Fave: one of the 3 most played games of all time / in the last 30 days".
  - `src/pages/GamesHubPage.jsx`: `FaveBadge` replaces `HotBadge`; hub loads settings + play stats itself and computes `faveRanks`; `UnlockedCard`/`LockedCard` take `faveRank`; All games spacing back to `mt-5`.
  - Removed the single 30-day HOT badge (`src/lib/games/hotGame.js` deleted) so two badges don't fight for the same corner; also drops the client's raw `game_sessions` read.
  - Removed `src/components/games/MostPlayedGames.jsx` and `MostPlayedItem.jsx`.
  - `src/lib/games/most-played.js`: new `TOP_GAME_BADGE_LABEL = 'Class Fave'` (one place to rename the badge).
  - Admin panel copy now talks about the badge: title "Games hub · Class Fave badges", third switch renamed "Let locked games get the badge".
- Commit: Replace Most played row with rank-tinted "Class Fave" badges on the top-3 game cards

## VERSION_176
- Games hub sort control: the "All games" label is now a two-option control — **Favorites** (default: the top 3 most played games first, then the rest in course order) and **By week** (games grouped under "Unlocks after Week N, Lesson M" headings with the week title, plus "Open from the start" for Quake Ready). Search still filters within either view. Headings and cards share one grid so switching only reorders cards (no remount / refetch). The grid's entrance waits up to 1.5s for play counts so favorites don't jump to the top after the cards appear.
- Badge renamed "Class Fave" → **"Favorite"** with a heart icon; dropped the per-rank gradients and white ring. It now uses the lesson sidebar's orange CTA gradient + glow via a new shared `.cta-gradient` class in `src/index.css` (custom utilities layer, built from `--sq-orange` / `--sq-orange-deep`). The active sort button uses it too.
  - `src/pages/GamesHubPage.jsx`: `FavoriteBadge`, `SORT_OPTIONS`, week lookup from `weeksWithHidden` (hidden lessons still unlock games), `gridItems` with headings; cards take `isFavorite`.
  - `src/lib/games/most-played.js`: `TOP_GAME_BADGE_LABEL = 'Favorite'`; admin panel title now "Games hub · Favorites".
- Commit: Add Favorites / By week sort to the Games hub and restyle the Favorite badge with the shared CTA gradient

## VERSION_177
- Games hub "By week" view no longer adds full-width heading rows; it's the same 3-column grid, just reordered by the week (then lesson) that unlocks each game — Quake Ready (open from the start) first, Food Chain Survival (Week 19) last. Removed the heading rendering, `unlockGroupTitle` and the week-title lookup from `src/pages/GamesHubPage.jsx`.
- Commit: Make Games hub "By week" a plain reorder of the 3-column grid

## VERSION_178
- Smoother Games hub hovers: the card lift was snapping because Tailwind v4's `-translate-y-*` sets the `translate` property while the card only transitioned `transform`. Cards now transition `translate`, shadow and border over 500ms; thumbnail zoom 700ms; title color, Play button and its arrow 300ms — all on a new `ease-smooth` curve (ease-out-quint, `--ease-smooth` token in `src/index.css` `@theme`). Lifts/zooms are `motion-safe:`.
- Filter change animation: switching Favorites ↔ By week now glides every card from its old spot to its new one (FLIP with the Web Animations API, transform only, 550ms, interruptible mid-glide, skipped under reduced motion) — new `src/hooks/useFlipReorder.js`. The sort control's orange pill now slides between the two options instead of jumping (equal-width `inline-grid`, transform-only).
- Commit: Smooth Games hub hover animations and animate cards and pill when changing filters

## VERSION_179
- Lessons page week cards get the Games hub animations: smooth hover (lift, shadow and orange border over 500ms on `ease-smooth`, icon tile zooms to 110% over 700ms, Start/Continue chevron nudges right; motion-safe), and switching the quarter filter (All Topics / 1st / 2nd Quarter, desktop and mobile pills) now glides cards that stay to their new spots and fades up the ones that appear. Locked weeks stay still. Lesson cards now have a real shadow (`shadow-sm` → `hover:shadow-xl`): the old `shadow-card` / `shadow-card-hover` classes aren't defined anywhere, so they rendered nothing. `src/pages/LessonsPage.jsx`.
- `src/hooks/useFlipReorder.js`: also fades up elements that are new, or that were off screen before (where a long glide only reads as a streak), staggered 50ms each up to 300ms.
- Games hub Favorite badge is now teal instead of orange (orange was overused): new shared `.teal-gradient` in `src/index.css` from `--sq-teal` / `--sq-teal-deep`, the teal counterpart of `.cta-gradient`. Label text shadow slightly stronger (`text-shadow-black/40`).
- Commit: Animate Lessons page cards like the Games hub and make the Favorite badge teal

## VERSION_180
- Games hub Favorite badge is now a pastel pink gradient (Tailwind `pink-200` → `rose-300`, soft rose glow) with dark `rose-900` text and a `rose-600` heart, since white text isn't readable on a pastel. New `.pastel-pink-gradient` in `src/index.css` replaces the short-lived `.teal-gradient`; badge in `src/pages/GamesHubPage.jsx`.
- Commit: Make the Favorite badge a pastel pink gradient

## VERSION_181
- Fixed: Games hub cards didn't animate in after a page refresh. The favorites sort lands in the same render as the reveal, so React moves the card DOM nodes, and a moved node drops its CSS transition. The entrance now runs on the Web Animations API in a layout effect after the final order is set (same 40px fade-up, 700ms, 80ms stagger; skipped under reduced motion) in `src/pages/GamesHubPage.jsx`.
- The grid now waits for the profile, the student's lesson progress and the play counts (capped at `GRID_WAIT_MS` = 2000ms) before showing, so locks and order don't change mid-entrance; play data that arrives after the cards are shown is dropped instead of reshuffling them. New `isProgressReady` prop, fed by a `progressLoadedFor` state in `src/App.jsx`.
- Commit: Fix Games hub card entrance animation not playing after a refresh
