# Bandariya Investigation Bureau

## Design specification

Status: Approved  
Date: 2026-08-11  
Primary viewport: mobile  
Intended visitor: Anamika  
Register: brand experience

## 1. Purpose

Build a private, mobile-first comedy website for Anamika, the creator's girl best friend. The experience presents a fictional classified investigation into the nickname "Bandariyaaaaah" and four harmless themes:

- Her ice-cream obsession
- Her lifelong mission to send reels
- Her affectionate nickname, Bandariyaaaaah
- Her sarcastic residence in "jail"

The page must feel savage, chaotic, and highly personal while remaining unmistakably affectionate. It must end with a genuine friendship message and leave no final trap after the sincere ending.

## 2. Boundaries

The website may exaggerate habits, rig fictional quizzes, reject fictional appeals, redact harmless text, and accuse the visitor of absurd crimes.

It must not include:

- Appearance-based insults
- Sexual or romantic implications
- Real insecurities, hardship, or family conflict
- Private screenshots, photographs, addresses, or identifying details
- Public humiliation or social sharing prompts
- Autoplay audio, flashing effects, or startling jump scares
- Analytics, tracking, accounts, cookies, or data submission

The intended visitor is Anamika alone. An unlisted URL and `noindex` reduce discovery but are not authentication. Actual access control, if required, must be provided by the deployment host rather than simulated in client-side JavaScript.

## 3. Creative direction

### Creative north star

**A government case file hijacked by an affectionate chaos goblin.**

The interface begins as a stern classified dossier, becomes increasingly biased and ridiculous, reaches a dark guilty verdict, then relaxes into a warm personal note. The comedy comes from official language applied to harmless best-friend habits.

### Hallmark structure

- Genre: playful
- Macrostructure: Narrative Workflow
- Theme: custom
- Theme vibe: classified dossier, affectionate chaos
- Navigation: N7 Brutal Slab
- Footer: Ft5 Statement
- Enrichment: none; the dossier itself is the visual object
- Structural exception: one evidence sheet sits slightly rotated and breaks the otherwise strict vertical rail

### Color system

- Paper: `oklch(94% 0.028 80)`, warm manila base
- Deep paper: `oklch(90% 0.035 78)`, evidence bands and secondary surfaces
- Light paper: `oklch(97% 0.018 82)`, lifted sheets and the sincere ending
- Ink: `oklch(20% 0.018 55)`, primary stamped text
- Soft ink: `oklch(36% 0.018 55)`, secondary text
- Muted ink: `oklch(50% 0.022 60)`, labels and annotations
- Rule: `oklch(72% 0.025 75)`, dividers and form lines
- Signal coral: `oklch(61% 0.18 28)`, warnings, stamps, selections, and verdict emphasis
- Focus coral: `oklch(58% 0.21 28)`, visible focus rings only

Signal coral must remain rare. It cannot become a section-wide decorative background except for the narrow security banner. The verdict uses coral text on dark ink, not a coral-filled viewport.

### Typography

- Display: Barlow Condensed, weights 700, 800, and 900
- Body: Geist, weights 400, 500, 600, and 700
- Labels: JetBrains Mono, weights 500 and 700
- Body floor: 16 CSS pixels
- Body line height: 1.55 to 1.65
- Body measure: at most 65 characters
- Display headlines: uppercase, normal style, condensed, and never italic
- Font loading: `font-display: swap` with metric-compatible fallbacks

The page must not use gradient text, pure black, pure white, generic emoji decoration, decorative glass effects, or a repeated grid of identical cards.

## 4. Experience flow

### Phase 0: Security breach

Display a narrow signal-coral banner:

> UNAUTHORIZED ACCESS DETECTED · CASE 001

The sticky bureau header contains the B.I.B. wordmark and the status "Suspect online." The header stays compact and never exposes a desktop navigation list on a phone.

### Phase 1: Open the case

Headline:

> CASE FILE: BANDARIYAAAAAH

Supporting copy:

> A confidential investigation into suspicious ice-cream activity, industrial-scale reel distribution, and one highly questionable jail resident.

A rotated stamp reads "Extremely suspicious." The only action is "Open evidence."

### Phase 2: Identify the suspect

The suspect profile contains:

- Alias: Bandariyaaaaah
- Real identity: classified until the sincere ending
- Residence: maximum-security "jail"
- Known weakness: ice cream
- Threat level: adorable, but concerning

The visual uses a CSS-built redacted silhouette. It must not imitate or suggest a real photograph of Anamika.

### Phase 3: Review the allegations

Charge A-01:

> Possession of suspicious quantities of ice cream

Response:

> Claims it was "just one scoop." Investigators remain unconvinced.

Charge A-02:

> Operating an unlicensed reel distribution network

Response:

> Frequency: yes. Operating hours: whenever I unlock my phone. Retirement plan: send even more reels.

Add this disclosure after the reel charge:

> Investigator complaint status: secretly loves it.

Charge A-03:

> Repeated Bandariya behavior

Response:

> Evidence is overwhelming. Further explanation would be redundant.

No fabricated realistic statistics may be used. Absurd qualitative labels are allowed because they are visibly jokes rather than false factual claims.

### Phase 4: Ice-cream testimony

Question:

> Could you survive seven days without ice cream?

Choices and responses:

- "Obviously" produces "Confidence detected. Evidence not detected."
- "No chance" produces "Finally, honest testimony."

Either choice reveals the response inline and unlocks the next phase. The page must not jump vertically when the response appears.

### Phase 5: Jail appeal

The primary action sequence is:

1. "Apply for release" produces "Rejected: excessive Bandariya activity."
2. "File appeal" produces "Appeal reviewed by the same biased investigator. Rejected again."
3. "Request final review" briefly produces "Release approved," then changes to "Release revoked: ice cream discovered in possession."

A secondary "I am innocent" control may move within its bounded area on the first two pointer attempts. On the third attempt it must remain stationary and activate normally. Keyboard activation must never move the control. The control must never cover text, leave the viewport, or cause layout shift.

### Phase 6: Rigged interrogation

Question 1:

> Why do you send so many reels?

- "Public service" produces "An unlicensed public service."
- "Because you love them" produces "Accurate. Complaint withdrawn."
- "I cannot stop" produces "Reel dependence confirmed."

Question 2:

> Are you actually a Bandariya?

- "No" produces "Denial recorded."
- "Maybe" produces "Partial confession accepted."
- "Absolutely" produces "Case closed early."

All paths unlock the same verdict. The selected option receives text, border, and color state changes so selection never depends on color alone.

### Phase 7: Final verdict

The paper changes to near-black ink and the display reads:

> GUILTY ON ALL COUNTS

Sentence:

> Continue sending reels for life, remain obsessed with ice cream, and tolerate being called Bandariyaaaaah forever.

The verdict is the single highest-contrast moment and the final aggressive visual treatment.

### Phase 8: Emotional double-cross

Transition label:

> WARNING · SINCERITY DETECTED · SYSTEM MALFUNCTION

Final troll:

> Unfortunately, being this annoying is not grounds for ending a friendship.

Final message:

> Anamika, jokes apart, I'm genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You'll always be my Bandariyaaaaah, and I'm lucky to call you my best friend.

Closing line:

> THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.

No joke, moving button, surprise animation, or fake error may appear after the final message.

## 5. Component boundaries

### SecurityBanner

Displays the breach warning and case number. It has no state and depends only on design tokens.

### BureauHeader

Displays the bureau mark and current case status. It becomes sticky without changing the reading order.

### CaseCover

Owns the headline, opening copy, stamp, and "Open evidence" action. It emits one `openCase` event.

### PhaseRail

Provides the numbered visual spine. It receives the current phase and marks completed phases without functioning as navigation.

### EvidenceSheet

Renders the silhouette, suspect facts, redactions, and exhibit mark. It contains no interaction state.

### AllegationList

Renders the three charges as semantic articles. It receives charge copy as data and contains no progression logic.

### InterrogationQuestion

Receives a question, labeled options, and response mapping. It emits a selected option identifier and renders the mapped response in an `aria-live="polite"` region.

### JailAppeal

Owns the appeal attempt count and the bounded innocence-button behavior. It emits `complete` after final review.

### VerdictBlock

Renders the verdict and sentence. It has no state and appears only after the required phases complete.

### SincerityFooter

Renders the final troll, Anamika's real name, the sincere message, and the closing line. It has no interactive elements.

## 6. State and data flow

The page uses one small client-side state object:

```text
caseOpened: boolean
iceCreamAnswer: "obviously" | "no-chance" | null
jailAttempt: 0 | 1 | 2 | 3
innocenceDodges: 0 | 1 | 2
reelAnswer: "public-service" | "love" | "cannot-stop" | null
bandariyaAnswer: "no" | "maybe" | "absolutely" | null
verdictUnlocked: boolean
```

Event handlers update state and then render only the affected component. Components cannot mutate another component's DOM directly.

The state may be mirrored to `sessionStorage` under one versioned key. On reload, invalid, missing, or incompatible values are discarded and the experience restarts safely. Nothing is transmitted across the network.

## 7. Motion and interaction

The page has at most three motion primitives:

1. One orchestrated opening sequence for the warning, case title, and stamp
2. A short opacity crossfade for answer-to-response transitions
3. A two- or three-pixel physical button press

Only `transform` and `opacity` may animate. Focus rings appear instantly. There is no parallax, custom cursor, infinite decorative animation, scroll hijacking, hover-only behavior, or universal section reveal.

With `prefers-reduced-motion: reduce`, the opening appears immediately, responses use opacity for no more than 150 milliseconds, and the innocence button does not move.

## 8. Responsive behavior

Base styles target a 320-pixel viewport. Enhancements use `min-width` media queries.

Required verification widths:

- 320 pixels
- 375 pixels
- 414 pixels
- 768 pixels
- 960 pixels for desktop composition

Rules:

- `html` and `body` use `overflow-x: clip`.
- No control label may wrap onto two lines.
- Every touch target is at least 44 by 44 CSS pixels.
- Long display words use `overflow-wrap: anywhere` and `min-width: 0`.
- The phase layout stays single-column below 960 pixels.
- The rotated evidence sheet reduces its angle at 320 pixels and never causes overflow.
- Desktop may expose a wider evidence-board composition, but DOM order remains identical to mobile.
- No feature or joke requires hover.
- Safe-area insets are respected for the top banner and bottom spacing.

## 9. Failure and fallback behavior

- Without JavaScript, all phases, responses, verdict copy, and final message remain visible in normal document order.
- If web fonts fail, metric-compatible condensed, sans, and monospace fallbacks preserve hierarchy and legibility.
- If `sessionStorage` is unavailable, the page continues with in-memory state.
- If saved state cannot be parsed, the state key is ignored without an error screen.
- If motion APIs are unavailable, all elements render in their final visual state.
- No asynchronous network operation is required after initial page load.

## 10. Accessibility

- Use semantic headings in order from `h1` through `h3`.
- Group question choices with `fieldset` and `legend` or an equivalent accessible radio pattern.
- Announce changed roast responses through `aria-live="polite"` only after a deliberate selection.
- Provide visible 3:1 focus indicators on every interactive element.
- Maintain at least 4.5:1 contrast for body text and 3:1 for large text and component boundaries.
- Do not use color, motion, sound, or hover as the sole signal.
- Decorative stamps, tape, and annotations are hidden from assistive technology.
- The CSS silhouette receives a short accessible label rather than exposing decorative shapes.
- Keyboard order follows visual and DOM order.
- Escape is not needed because the design uses no modal dialogs.

## 11. Testing and acceptance criteria

### Functional

- Every answer produces its exact mapped response.
- Every answer path unlocks the same verdict.
- The jail appeal advances through exactly three primary attempts.
- The innocence control moves at most twice for pointer input and never for keyboard input or reduced motion.
- Refresh restores valid session progress and rejects corrupt state.
- The sincere ending contains Anamika's name and has no interactive content after it.

### Responsive

- No horizontal scrollbar or clipped readable content at 320, 375, 414, 768, and 960 pixels.
- Buttons, labels, and navigation affordances remain on one line.
- The evidence sheet remains within the clipped document boundary.
- The sticky header does not cover focused content.

### Accessibility

- Complete the experience using only a keyboard.
- Complete the experience using a coarse-pointer mobile emulation.
- Verify visible focus, semantic headings, accessible names, and live-region behavior.
- Verify the reduced-motion variant contains no spatial joke movement.
- Verify contrast for all normal, selected, focus, disabled, and dark-verdict states.

### Progressive enhancement

- Disable JavaScript and confirm the complete story remains readable.
- Block web fonts and confirm no content overlaps or becomes unreadable.
- Disable `sessionStorage` and confirm progression still works for the current visit.

### Quality

- Run automated HTML validation, accessibility checks, and a production build.
- Run visual screenshots at every required width.
- Run the Hallmark slop test and resolve every applicable failure before handoff.
- Run an Impeccable polish pass after functional verification.

## 12. Implementation constraints

Use a static, single-page architecture with semantic HTML, modular CSS, and small JavaScript modules. Do not add React, Next.js, a database, a backend, an animation framework, or an icon package unless a later approved requirement makes one necessary.

Production code should separate:

- Design tokens
- Base and responsive styles
- Section-specific styles
- Case state and persistence
- Interrogation mappings
- Jail appeal behavior

The implementation plan will choose exact filenames and testing tools after this specification is reviewed.
