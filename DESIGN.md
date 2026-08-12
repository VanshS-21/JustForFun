---
name: "Bandariya Investigation Bureau"
description: "A classified dossier for one affectionate, absurd best-friend investigation."
colors:
  void: "oklch(17% 0.014 40)"
  void-deep: "oklch(12% 0.012 40)"
  void-raised: "oklch(23% 0.016 42)"
  void-edge: "oklch(31% 0.018 44)"
  paper: "oklch(95% 0.014 85)"
  paper-dim: "oklch(80% 0.016 80)"
  muted: "oklch(66% 0.018 70)"
  ink: "oklch(14% 0.012 40)"
  signal: "oklch(64% 0.235 27)"
  signal-bright: "oklch(72% 0.2 32)"
  signal-deep: "oklch(46% 0.18 27)"
  caution: "oklch(85% 0.17 92)"
  focus: "oklch(85% 0.18 95)"
  disabled-foreground: "oklch(72% 0.012 60)"
  disabled-surface: "oklch(26% 0.01 45)"
  disabled-border: "oklch(48% 0.012 50)"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3.25rem, 20vw, 7rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.25rem, 11vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.01em"
  lead:
    fontFamily: "Geist, Aptos, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  body:
    fontFamily: "Geist, Aptos, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Geist, Aptos, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.04em"
  outlier:
    fontFamily: "JetBrains Mono, Cascadia Mono, monospace"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  control: "0.25rem"
spacing:
  "2xs": "0.25rem"
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
  "2xl": "4rem"
  "3xl": "6rem"
components:
  security-banner:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    typography: "{typography.outlier}"
    padding: "0.5rem clamp(0.75rem, 4vw, 2.5rem)"
    height: "2.75rem"
  bureau-header:
    backgroundColor: "{colors.void-deep}"
    textColor: "{colors.paper}"
    padding: "0.5rem clamp(0.75rem, 4vw, 2.5rem)"
    height: "3.5rem"
  action-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1.5rem"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "2.75rem"
  button-secondary:
    backgroundColor: "{colors.void}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "2.75rem"
  choice:
    backgroundColor: "{colors.void}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    padding: "0.5rem"
    height: "2.75rem"
  choice-selected:
    backgroundColor: "{colors.void-deep}"
    textColor: "{colors.signal-bright}"
    typography: "{typography.body}"
    padding: "0.5rem"
    height: "2.75rem"
  evidence-sheet:
    backgroundColor: "{colors.void-raised}"
    textColor: "{colors.paper}"
    padding: "1.5rem"
  forensic-readout:
    backgroundColor: "{colors.void-deep}"
    textColor: "{colors.caution}"
    typography: "{typography.outlier}"
    padding: "0.75rem 1rem"
  verdict-block:
    backgroundColor: "{colors.void-deep}"
    textColor: "{colors.paper}"
    padding: "4rem clamp(0.75rem, 4vw, 2.5rem)"
  certificate-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "1.5rem"
  sincerity-statement:
    backgroundColor: "{colors.void-deep}"
    textColor: "{colors.paper}"
    padding: "6rem clamp(0.75rem, 4vw, 2.5rem)"
---

# Design System: Bandariya Investigation Bureau

## Overview

**Creative North Star: "A Government Case File Hijacked by an Affectionate Chaos Goblin"**

This is a private brand experience for one visitor holding a phone in one hand. It begins with the physical discipline of a government dossier, then lets affectionate chaos contaminate the evidence, the appeal process, and the verdict. The design stays legible and controlled even when the investigation becomes openly biased.

The system is tactile, theatrical, and mischievous. A near-black interrogation room, stamped condensed type at poster scale, hazard stripes, censor bars, forensic readouts, and one crooked evidence sheet create the object. Red behaves like an official warning mark, never a decorative wash. The one light surface in the whole file is the certificate at the end — a keepsake that reads as a real printed document.

It explicitly rejects generic corporate landing-page rhythm, AI-default gloss, and prank-page spectacle. The joke is the case file itself, so every visual move must strengthen that fiction or be removed.

**Key Characteristics:**

- A strict, numbered narrative rail with one deliberately rotated exhibit.
- Left-biased hierarchy, compact official labels, and oversized condensed findings.
- Dark layered surfaces, hard rules, and physical offset shadows instead of floating cards.
- Sparse signal red reserved for warnings, selections, censor bars, stamps, and the verdict.
- Caution yellow as the machine voice: scan brackets, forensic readouts, and revealed evidence.
- Mobile-first progressive disclosure that remains a complete readable story without JavaScript.
- A final shift from aggressive verdict to calm, sincere friendship statement.

## Colors

The palette is a near-black interrogation room lit by one signal red and one caution yellow, with warm paper reserved for the printed certificate.

### Primary

- **Signal Red** (`colors.signal`): the breach banner, active case marker, primary controls, and verdict stamp.
- **Bright Signal** (`colors.signal-bright`): small red type that needs to clear contrast on dark surfaces.
- **Deep Signal** (`colors.signal-deep`): rails, offsets, and the shadow beneath physical controls.

### Accent

- **Caution Yellow** (`colors.caution`): scan brackets, forensic readouts, deliberation log, and declassified evidence.
- **Focus Yellow** (`colors.focus`): focus indicators only, so keyboard focus stays unmistakable on every dark surface.

### Neutral

- **Interrogation Void** (`colors.void`): the continuous case-file surface.
- **Deep Void** (`colors.void-deep`): readouts, censor bars, the verdict band, and the sincere ending.
- **Raised Void** (`colors.void-raised`): evidence sheets, fieldsets, and control wells.
- **Void Edge** (`colors.void-edge`): dividers and control boundaries.
- **Case Paper** (`colors.paper`): primary copy, and the certificate card surface.
- **Dimmed Paper** (`colors.paper-dim`): secondary copy and supporting prose.
- **Muted Ink** (`colors.muted`): quiet metadata when primary hierarchy would be too loud.
- **Stamp Ink** (`colors.ink`): dark readable type on red, yellow, and certificate surfaces.
- **Disabled Trio** (`colors.disabled-foreground`, `colors.disabled-surface`, `colors.disabled-border`): a three-channel disabled state with readable contrast and no opacity tricks.

**The Rare Signal Rule.** Signal red is evidence, not wallpaper. Keep it to narrow warnings, focus, selection, stamps, censor bars, and the verdict.

**The Dark-Surface Rule.** Every focusable control sits on a dark surface, which is what lets one bright focus ring clear 3:1 everywhere; the certificate is the only light card and holds nothing focusable.

## Typography

**Display Font:** Barlow Condensed, with Arial Narrow and sans-serif fallbacks

**Body Font:** Geist, with Aptos and sans-serif fallbacks

**Outlier/Stamp Font:** JetBrains Mono, with Cascadia Mono and monospace fallbacks

**Character:** Barlow Condensed supplies the overconfident bureaucracy, Geist keeps every joke and interface label readable on a phone, and JetBrains Mono is the voice of the machine itself — the breach banner, the suspicion stamp, the forensic readout, the deliberation log, and the exhibit captions. The three faces never trade jobs.

### Hierarchy

- **Display** (`typography.display`): case title and guilty verdict only; uppercase, roman, and allowed to dominate.
- **Headline** (`typography.headline`): phase findings, question legends, and the current jail determination.
- **Title** (`typography.title`): allegation headings and compact supporting findings.
- **Lead** (`typography.lead`): cover deck, verdict sentence, and sincere body when the prose needs more presence.
- **Body** (`typography.body`): all running copy, with a 65ch maximum measure.
- **Label** (`typography.label`): compact metadata, controls, and closing notation in the Geist body family.
- **Outlier** (`typography.outlier`): the machine voice only — breach banner, suspicion stamp, forensic readout, deliberation log, exhibit captions; never running copy, headings, or control labels.

**The Roman Display Rule.** Headings are never italic. Emphasis comes from weight, size, rule work, and the rare red signal.

**The Readable File Rule.** Body copy never drops below 1rem, and display line-height never drops below 0.9 on wrapping uppercase text.

**The Signature Outlier Rule.** JetBrains Mono is the machine voice of the bureau: breach banner, suspicion stamp, forensic readout, deliberation log, and exhibit captions. Running copy, headings, and control labels stay in the body or display families.

## Elevation

The system is flat by default. Depth comes from paper overlap, a small hard offset, a double stamp border, or a deliberate rotation. There are no ambient blurs, floating glass layers, or soft card stacks.

### Shadow Vocabulary

- **Control Press** (`0.25rem 0.25rem 0 var(--color-signal-deep)`): the primary action rests against a red filing offset, then compresses on activation.
- **Paper Offset** (`0.5rem 0.5rem 0 var(--color-void-deep)`): evidence sheets and fieldsets separate from the surface beneath them without pretending to float.
- **Pressed Edge** (`inset 0 -0.125rem 0 var(--color-signal)`): the bureau mark gains a physical bottom edge while active.

**The Paper, Not Glass Rule.** Surfaces may overlap, rotate, or cast a hard offset. Blur, translucency, and decorative glass are forbidden.

## Motion

Motion is theatrical but bounded: a scanline sweeping the suspect photo, censor bars popping open in sequence, the verdict stamp slamming down with a single page shake, and the ending arriving one line at a time at reading pace.

**The Calm Path Rule.** Every animated reveal has a reduced-motion path that shows the complete content at once, never a truncated version of it.

## Components

The component language is physical and official: hard boundaries, compact labels, one clear state change at a time.

### Security Banner

- **Shape:** a full-width narrow slab with no radius.
- **Color:** signal coral with signal ink.
- **Type:** the outlier role, uppercase and split between breach notice and case number.
- **Behavior:** one entrance with the opening sequence; no persistent animation.

### Bureau Header

- **Shape:** a sticky paper slab with a heavy bottom filing rule.
- **Mark:** a 44px-minimum B.I.B. anchor in the display face.
- **States:** tokenized paper-deep hover on fine pointers, instant focus ring, and a two-pixel physical press.
- **Mobile treatment:** status remains compact; no desktop navigation list is introduced.

### Buttons and Primary Action

- **Shape:** a tight 0.25rem control radius with at least 44px height.
- **Primary:** stamped ink with lifted-paper label text in the body family and a coral hard offset.
- **Secondary:** lifted paper with stamped ink and an ink-soft hard offset.
- **States:** restrained hover, instant focus, physical active press, explicit disabled colors, and named loading, error, and success treatments.

### Testimony Choices

- **Structure:** native radio inputs inside full-width 44px-minimum labels.
- **Default:** lifted paper, stamped ink, and a filing-rule boundary.
- **Selected:** deep manila, deep signal text, and a matching border; selection is communicated by text weight, border, native radio state, and color.
- **Disabled:** the dedicated disabled trio, plus a not-allowed cursor and the native disabled attribute.

### Evidence Sheet

- **Shape:** a square-corner lifted sheet with a hard filing-rule offset.
- **Signature behavior:** a slight rotation, centered paper tape, a CSS-built redacted silhouette, and a definition-list evidence ledger.
- **Responsive treatment:** the silhouette is capped in one column, then the sheet becomes a two-track composition at 60rem.

### Narrative Rail

- **Structure:** five numbered case phases share one solid connector rail.
- **State:** completed phases invert to ink; the current target uses signal coral; visible headings do not repeat the numbers.
- **Rhythm:** paper, deep-paper, form, and verdict bands vary the pace without breaking DOM order.

### Verdict and Sincerity Statement

- **Verdict:** stamped-ink surface, lifted-paper sentence, and signal-coral display finding. It is the highest-contrast moment.
- **Sincerity:** lifted paper, normal-case headline, generous vertical space, and no controls after the closing line.

## Do's and Don'ts

### Do:

- **Do** treat every joke as evidence in one coherent fictional investigation.
- **Do** design for a phone held in one hand first, with 44px-minimum targets and one-line control labels.
- **Do** keep body text at 1rem or larger, running copy within 65ch, and wrapping display text at line-height 1 or greater.
- **Do** reserve signal coral for warnings, stamps, focus, selection, and the guilty verdict.
- **Do** use only transform and opacity for motion, then provide a calm reduced-motion equivalent capped at 150ms.
- **Do** preserve the exact narrative order and end all interaction before the sincere friendship statement.

### Don't:

- **Don't** create generic corporate landing pages with a centered hero and repeated feature-card grid.
- **Don't** use AI-default glassmorphism, gradient text, purple neon, or interchangeable rounded cards.
- **Don't** make juvenile prank pages that rely on flashing screens, uncontrolled jump scares, or inaccessible motion.
- **Don't** use public humiliation, cruel insults, sexual jokes, appearance-based jokes, or jokes that expose private information.
- **Don't** make an overly sentimental friendship page that loses the mock-investigation premise before the ending.
- **Don't** use pure black, pure white, decorative emoji, fake browser chrome, or fabricated realistic statistics.
- **Don't** add a joke, moving control, surprise animation, fake error, or call to action after the final friendship line.
