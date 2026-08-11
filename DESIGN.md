---
name: "Bandariya Investigation Bureau"
description: "A classified dossier for one affectionate, absurd best-friend investigation."
colors:
  paper: "oklch(94% 0.028 80)"
  paper-deep: "oklch(90% 0.035 78)"
  paper-light: "oklch(97% 0.018 82)"
  ink: "oklch(20% 0.018 55)"
  ink-soft: "oklch(36% 0.018 55)"
  muted: "oklch(50% 0.022 60)"
  rule: "oklch(72% 0.025 75)"
  signal: "oklch(61% 0.18 28)"
  signal-deep: "oklch(48% 0.16 28)"
  signal-ink: "oklch(16% 0.018 55)"
  focus: "oklch(58% 0.21 28)"
  disabled-foreground: "oklch(34% 0.015 55)"
  disabled-surface: "oklch(91% 0.022 80)"
  disabled-border: "oklch(50% 0.018 60)"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3.5rem, 19vw, 6.5rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2rem, 10vw, 3.15rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.015em"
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
    fontSize: "0.75rem"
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
    textColor: "{colors.signal-ink}"
    typography: "{typography.outlier}"
    padding: "0.5rem clamp(0.75rem, 4vw, 2.5rem)"
    height: "2.75rem"
  bureau-header:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "0.5rem clamp(0.75rem, 4vw, 2.5rem)"
    height: "3.5rem"
  action-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "2.75rem"
  button-secondary:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "2.75rem"
  choice:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "0.5rem"
    height: "2.75rem"
  choice-selected:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.signal-deep}"
    typography: "{typography.body}"
    padding: "0.5rem"
    height: "2.75rem"
  evidence-sheet:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    padding: "1.5rem"
  verdict-block:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    padding: "4rem clamp(0.75rem, 4vw, 2.5rem)"
  sincerity-statement:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    padding: "6rem clamp(0.75rem, 4vw, 2.5rem)"
---

# Design System: Bandariya Investigation Bureau

## Overview

**Creative North Star: "A Government Case File Hijacked by an Affectionate Chaos Goblin"**

This is a private brand experience for one visitor holding a phone in one hand. It begins with the physical discipline of a government dossier, then lets affectionate chaos contaminate the evidence, the appeal process, and the verdict. The design stays legible and controlled even when the investigation becomes openly biased.

The system is tactile, theatrical, and mischievous. Warm manila surfaces, stamped condensed type, filing rules, redactions, and one crooked evidence sheet create the object. Coral behaves like an official warning mark, never a decorative wash. The final paper-light statement releases the visual pressure only after the dark verdict has landed.

It explicitly rejects generic corporate landing-page rhythm, AI-default gloss, and prank-page spectacle. The joke is the case file itself, so every visual move must strengthen that fiction or be removed.

**Key Characteristics:**

- A strict, numbered narrative rail with one deliberately rotated exhibit.
- Left-biased hierarchy, compact official labels, and oversized condensed findings.
- Warm paper layers, hard rules, and physical offset shadows instead of floating cards.
- Sparse signal coral reserved for warnings, selections, focus, and verdict emphasis.
- Mobile-first progressive disclosure that remains a complete readable story without JavaScript.
- A final shift from aggressive verdict to calm, sincere friendship statement.

## Colors

The palette is a warm filing cabinet of manila papers and brown-black ink, punctuated by one terracotta-coral signal.

### Primary

- **Signal Coral** (`colors.signal`): the narrow breach banner, active case marker, and verdict emphasis.
- **Deep Signal Coral** (`colors.signal-deep`): stamps, selected testimony, disclosure rules, and physical action shadows.
- **Focus Coral** (`colors.focus`): focus indicators only, so keyboard focus remains immediate and unmistakable.

### Neutral

- **Manila Paper** (`colors.paper`): the continuous dossier surface and sticky bureau header.
- **Deep Manila** (`colors.paper-deep`): testimony responses, the jail band, hover feedback, and selected choices.
- **Lifted Paper** (`colors.paper-light`): evidence sheets, fieldsets, controls, and the sincere ending.
- **Stamped Ink** (`colors.ink`): primary copy, rails, borders, and the dark verdict surface.
- **Soft Stamped Ink** (`colors.ink-soft`): secondary copy and silhouette material.
- **Annotation Ink** (`colors.muted`): quiet metadata when primary hierarchy would be too loud.
- **Filing Rule** (`colors.rule`): dividers, control boundaries, and offset paper shadows.
- **Signal Ink** (`colors.signal-ink`): dark readable type on the coral security banner.
- **Disabled Trio** (`colors.disabled-foreground`, `colors.disabled-surface`, `colors.disabled-border`): a three-channel disabled state with readable contrast.

**The Rare Signal Rule.** Signal coral is evidence, not wallpaper. Keep it to narrow warnings, focus, selection, stamps, and the verdict headline.

**The Dark-Surface Rule.** Every ink-dark surface explicitly switches its text to lifted paper or signal coral in the same component rule.

## Typography

**Display Font:** Barlow Condensed, with Arial Narrow and sans-serif fallbacks

**Body Font:** Geist, with Aptos and sans-serif fallbacks

**Outlier/Stamp Font:** JetBrains Mono, with Cascadia Mono and monospace fallbacks

**Character:** Barlow Condensed supplies the overconfident bureaucracy, Geist keeps every joke and interface label readable on a phone, and JetBrains Mono appears only as the security breach banner and suspicion stamp. The three faces never trade jobs.

### Hierarchy

- **Display** (`typography.display`): case title and guilty verdict only; uppercase, roman, and allowed to dominate.
- **Headline** (`typography.headline`): phase findings, question legends, and the current jail determination.
- **Title** (`typography.title`): allegation headings and compact supporting findings.
- **Lead** (`typography.lead`): cover deck, verdict sentence, and sincere body when the prose needs more presence.
- **Body** (`typography.body`): all running copy, with a 65ch maximum measure.
- **Label** (`typography.label`): compact metadata, controls, and closing notation in the Geist body family.
- **Outlier** (`typography.outlier`): the security breach banner and suspicion stamp only; never general metadata, controls, numerals, or closing notation.

**The Roman Display Rule.** Headings are never italic. Emphasis comes from weight, size, rule work, and the rare coral signal.

**The Readable File Rule.** Body copy never drops below 1rem, and display line-height never drops below 1 on wrapping uppercase text.

**The Signature Outlier Rule.** JetBrains Mono is a deliberately scarce third face: it appears only in the security breach banner and suspicion stamp. Metadata, controls, labels, and numerals stay in the body or display families.

## Elevation

The system is flat by default. Depth comes from paper overlap, a small hard offset, a double stamp border, or a deliberate rotation. There are no ambient blurs, floating glass layers, or soft card stacks.

### Shadow Vocabulary

- **Control Press** (`0.25rem 0.25rem 0 var(--color-signal-deep)`): the primary action rests against a coral filing offset, then compresses on activation.
- **Paper Offset** (`0.5rem 0.5rem 0 var(--color-rule)`): evidence sheets and fieldsets separate from the paper beneath them without pretending to float.
- **Pressed Edge** (`inset 0 -0.125rem 0 var(--color-ink)`): the bureau mark gains a physical bottom edge while active.

**The Paper, Not Glass Rule.** Surfaces may overlap, rotate, or cast a hard offset. Blur, translucency, and decorative glass are forbidden.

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
