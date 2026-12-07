# THE WHITE SHOW ARCHIVE
## Product Requirements Document v2.0

**Project:** The White Show Archive  
**Website:** https://sssiiiiiii.github.io/white-show-archive/  
**Repository:** https://github.com/sssiiiiiii/white-show-archive  
**Existing local project:** `wsa`  
**Primary platform:** Mobile web  
**Scope:** Update existing application, not a complete redesign  
**Status:** Implementation-ready draft, subject to decisions listed in Section 12

---

## 1. OBJECTIVE

Update the existing White Show Archive website with two new experiences:

1. A full-screen video entrance before users enter the archive.
2. Three interactive publications, each introduced through an assembly interaction involving fragments of paper.

The three supplied publications must be displayed as vertically scrollable documents after the interaction.

**Do not rebuild the existing website or introduce unrelated features.**

Retain its overall identity as a minimal, experimental, interactive archive of the Central Saint Martins White Show.

The intended user journey is:

**Video entrance → Existing archive homepage → Select publication → Assemble paper fragments → Read publication → Return to archive.**

---

## 2. EXISTING WEBSITE

### 2.1 Current Application

The website currently includes:

- An entrance interface.
- An interactive field of names.
- Falling or spatial name-card interactions.
- Zoom, pan and touch navigation.
- A classlist.
- Individual name lookup.
- Individual archival content.
- Memory submission entry point.
- An About section.
- Foreground publications.
- A Hide Publications feature.

### 2.2 Existing Codebase

The current local project uses:

```text
wsa/
├── assets/
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── data.js
│   ├── pile.js
│   └── publications.js
└── index.html
```

This structure was visible in the existing VS Code project. Claude must inspect the current repository rather than assume that the above file list is exhaustive or unchanged.

### 2.3 Preservation Requirements

The following features must remain functional:

- Existing name data and year associations.
- Falling-name animation.
- Name-field pan and zoom.
- Name lookup.
- Classlist.
- Individual archives.
- Memory submission interface.
- About section.
- Back navigation.
- Hide Publications.

Do not delete working code merely to simplify implementation.

Do not replace the existing visual language with a new design system.

### 2.4 Architecture Constraint

The existing archive should continue to operate as one integrated experience.

The new video entrance acts as a pre-entry screen.

The publication assembly interaction is an additional interaction state, not an entirely separate application.

---

## 3. NEW VIDEO ENTRANCE

### 3.1 Objective

Create a cinematic first encounter with the archive.

When a visitor opens the website, they should see a full-screen video rather than immediately entering the interactive name archive.

The video establishes the visual atmosphere before the visitor begins exploring.

### 3.2 Provided Asset

**Filename:** `AQN5-WEMJPJ-GMfmmubdC9PjyvWuHbd4tr8p5RvFtMNsRCh32H4jSeF7QFUYD8C6fzWfV0xyEpDppcgs__vj4WIvLBgAbR-jxuCEX_gLVw.mp4`

Verified properties:

- Format: MP4.
- Video codec: H.264.
- Audio: Present, AAC.
- Resolution: 536 × 954 pixels.
- Orientation: Portrait.
- Duration: 4.6 seconds.
- Frame rate: 30 fps.

The video contains monochrome fashion imagery.

**Important:** Use the actual 4.6-second video. Do not generate new footage, create artificial extra frames, or assume the original is 20 seconds long.

A horizontal desktop version will be supplied separately.

### 3.3 Entrance Layout

**FR-01. Full-screen video**

The video must:

- Occupy the entire visible mobile viewport.
- Respect mobile browser viewport dimensions.
- Maintain the original aspect ratio.
- Avoid stretching.
- Avoid introducing visible borders or decorative frames.
- Use `object-fit: cover` where appropriate.
- Keep the principal subject visible where possible.
- Respect safe areas on devices with notches or bottom home indicators.

The video is the principal visual element. Do not add decorative backgrounds, gradients or additional illustrations.

**FR-02. Playback**

The video should:

- Begin automatically when permitted by the browser.
- Start muted to support autoplay.
- Use inline playback on iOS.
- Display a usable static poster if autoplay is blocked or the video fails.
- Avoid a visible browser-native video-control interface during the entrance.
- Not require audio for comprehension.

The existence of an audio track must not prevent muted autoplay.

**FR-03. Entry control**

A visible action must allow visitors to enter the archive.

Working label:

`ENTER ARCHIVE`

Its exact typography and position should be consistent with the existing website.

Tapping the control:

1. Ends or dismisses the entrance.
2. Transitions to the existing homepage.
3. Removes the entrance overlay from the interactive area.
4. Allows the normal homepage interactions to begin.

**FR-04. Ending behaviour**

The video must not leave users on an unusable black screen when playback finishes.

Default proposed behaviour:

- Play once.
- Retain the final frame or poster.
- Keep the entrance control available.
- Wait for the user to enter.

Do not automatically navigate away unless specified otherwise.

**FR-05. Replay and repeat visits**

Proposed initial behaviour:

- Show the entrance on a fresh website visit.
- Do not replay it while navigating between publications and the homepage.
- Provide an optional way to revisit the entrance only if needed.

Persistence across browser refreshes is not currently required.

### 3.4 Desktop Behaviour

A horizontal video asset will be supplied later.

Until then:

- Use the portrait video.
- Preserve its proportions.
- Avoid excessive cropping.
- Keep the entry control visible.
- Use a neutral surrounding background where needed.

Do not fabricate or automatically generate a horizontal version.

### 3.5 Entrance Acceptance Criteria

- [ ] Opening the homepage displays the video entrance.
- [ ] The video plays inline on mobile where autoplay is supported.
- [ ] The entry action works even if autoplay fails.
- [ ] Entering the archive reveals the existing homepage.
- [ ] Returning from a publication does not replay the video.
- [ ] No content is obscured by the iPhone notch or bottom safe area.
- [ ] No browser-native fullscreen video player is forced open.

---

## 4. PUBLICATION SYSTEM: REDUCE TO THREE

### 4.1 Objective

Replace the previous larger selection of editorial publications with exactly three publications based on the newly supplied source files.

Do not add placeholder publications.

Do not create additional editorial stories based on earlier concepts.

### 4.2 Publication Inventory

#### Publication A. Collective / Backstage Memory

**Source:** `Presentation (2).pptx`

Format:

- 10 slides.
- Landscape 16:9.
- Photographs and archival quotations.

Content includes:

- Reflections on the collective and collaborative nature of the show.
- Historical backstage photographs.
- Recollections of the preparation process.
- Accounts of disagreements, exhaustion and excitement.
- Images of garments and working environments.
- Contributions from different White Show years.

The presentation includes quotations attributed to Hywel Davies and several former participants, with photographer and designer credits.

**Required preparation:**

Convert the supplied PowerPoint to a 10-page PDF.

Preserve:

- Slide order.
- Existing photographs.
- Existing text.
- Typography and positioning as closely as possible.
- Attribution.
- Original landscape proportions.

Do not rewrite the quotations, redesign the slides or remove credits.

#### Publication B. Sensory Archive

**Source:** `RESET Show scent piece.pdf`

Format:

- 9 pages.
- Portrait A4.

The publication is titled *The sensory archive* and is curated by Nancy Hartley-Blake.

The content includes:

- Retrospective scent diaries.
- Memories from former White Show and RESET Show participants.
- Perfume-like descriptions of remembered experiences.
- References to calico, sewing machines, iron, coffee, beeswax, studios and other sensory memories.
- Experiences associated with the shows across several years.

**Required preparation:**

Use the existing PDF without rewriting or altering its content.

Preserve the full nine-page sequence.

#### Publication C. Sketch Archive

**Source:** `scan_26016677_2026-11-19-15-53-21 (1).pdf`

Format:

- 5 pages.
- Portrait.

The file contains scanned visual material, including hand-drawn garment illustrations.

The drawings have faint marks, substantial white space and variable tonal density.

Page 2 is predominantly black and must be preserved unless the user explicitly requests its removal.

**Required preparation:**

Use the original five-page PDF.

Do not:

- Auto-crop the pages.
- Increase contrast aggressively.
- Remove the black page.
- Regenerate drawings.
- Add annotations.
- Invent titles or credits within the source pages.

### 4.3 Publication Titles

Use the following only as working identifiers in code:

```js
[
  {
    id: "collective-memory",
    source: "Presentation (2).pptx",
    pages: 10
  },
  {
    id: "sensory-archive",
    source: "RESET Show scent piece.pdf",
    pages: 9
  },
  {
    id: "sketch-archive",
    source: "scan_26016677_2026-11-19-15-53-21 (1).pdf",
    pages: 5
  }
]
```

Final public-facing titles require confirmation.

Do not display the original upload filenames as editorial titles.

---

## 5. PUBLICATION DISCOVERY ON THE HOMEPAGE

### 5.1 Objective

Present the three publications as objects that are part of the archive rather than standard website links.

They must be visually distinguishable from the underlying field of names.

### 5.2 Visual Representation

**FR-06. Three publication objects**

The homepage must contain exactly three publication entry points.

Each represents one of the supplied documents.

The objects should reference:

- Paper.
- Printed matter.
- Fragments.
- Physical archival material.
- Incomplete documents.

Avoid:

- Conventional cards.
- Uniform square thumbnails.
- Generic document icons.
- Floating 3D cubes.
- Decorative gradients.
- Arbitrary stock imagery.

Preferred direction: Irregular fragments of paper, derived from the actual publications.

### 5.3 Relationship to the Collective Archive

The existing names remain as the background archive.

The publication objects sit visually above the name field.

They should:

- Be easy to identify.
- Be large enough to tap on a phone.
- Remain accessible regardless of the density of names.
- Not obscure the complete name field unnecessarily.
- Work with the existing Hide Publications feature.

### 5.4 Hide Publications

Preserve the existing control.

When Hide Publications is activated:

- Hide the three publication entry points.
- Leave the name archive accessible.
- Keep zoom, pan, classlist and search functional.
- Restore the same three publication objects when shown again.

Do not remove the toggle.

---

## 6. ASSEMBLY INTERACTION

### 6.1 Concept

The visitor encounters a fragmented publication.

To access it, the visitor brings the fragments together, reconstructing a complete paper or page.

The action represents the reconstruction of an archive from surviving pieces of memory.

The interaction should feel physical and intuitive, not like a difficult mobile game.

### 6.2 Interaction Entry

**FR-07. Select publication**

When a visitor taps one of the three publication objects:

1. Open a dedicated assembly state.
2. Identify the selected publication.
3. Display the paper fragments for that publication.
4. Allow the visitor to manipulate the pieces.

The existing homepage must remain recoverable.

### 6.3 Fragment Structure

**FR-08. Paper fragments**

Recommended initial implementation:

- Three or four fragments per publication.
- Irregular torn-paper edges.
- Each fragment contains a different portion of a page image from its corresponding document.
- Pieces share the same original source image.
- Correctly assembled pieces reconstruct the complete image.
- No invented illustration or visual content.

Use one selected page or cover from each publication as the source of the puzzle.

The fragments should not merely be arbitrary rectangles with labels.

### 6.4 Assembly Mechanics

**FR-09. Drag and snap**

Mobile interaction:

- Touch and drag a fragment.
- Move the fragment around the assembly area.
- Release it near the correct position.
- Automatically snap into place when within a defined tolerance.

Desktop interaction:

- Click and drag.
- Release to snap.

Do not require the visitor to manually rotate fragments unless approved.

Fragments should start in their correct orientation.

### 6.5 Puzzle Completion

**FR-10. Completion state**

When every fragment is in its correct position:

1. Lock the completed arrangement.
2. Present the reconstructed page briefly.
3. Trigger a minimal completion transition.
4. Open the corresponding publication.

Avoid:

- Confetti.
- Game scores.
- Completion percentages.
- Bright success effects.
- Sound effects unless explicitly requested.
- Unnecessary celebratory animations.

### 6.6 Alternative Access

**FR-11. Accessibility fallback**

Provide a discreet alternative to solving the puzzle.

Working label:

`OPEN PUBLICATION`

This allows visitors to access the document immediately.

The puzzle must be optional for practical access, especially for people with motor accessibility needs.

### 6.7 Return Behaviour

**FR-12. Close assembly**

If the user closes the assembly interface before completing it:

- Return to the homepage.
- Restore the existing canvas state.
- Do not reset the entire archive.
- Do not replay the entrance video.

### 6.8 Repeat Access

After a publication has been opened, the visitor should still be able to return to it.

The initial implementation does not require account-based tracking of solved puzzles.

Do not introduce user authentication.

### 6.9 Assembly Acceptance Criteria

- [ ] Three publication entry points exist.
- [ ] Each opens the correct assembly experience.
- [ ] Fragments derive from the actual source document.
- [ ] All fragments respond to touch dragging.
- [ ] Fragments snap into their intended locations.
- [ ] Completing the reconstruction opens the correct document.
- [ ] A direct-access alternative exists.
- [ ] Leaving the interaction returns to the same homepage state.
- [ ] No fragment can become permanently inaccessible outside the viewport.

---

## 7. PUBLICATION READER

### 7.1 Objective

Display each publication as a continuous vertical reading experience.

The reader should resemble scrolling through a visual editorial publication, not interacting with a generic PDF application.

### 7.2 Reader Format

**FR-13. Vertical scroll**

All three publications must:

- Render page by page.
- Follow the original document order.
- Allow ordinary vertical scrolling.
- Fit within the mobile viewport width.
- Maintain each page's aspect ratio.
- Preserve the original content.

Do not replace the source material with regenerated HTML approximations.

### 7.3 Format-Specific Requirements

**Collective Memory: 10 landscape pages**

- Display landscape pages at their full proportional width within the mobile viewport.
- Preserve slide compositions.
- Allow users to inspect smaller details without permanently cropping the slides.
- Do not reflow the original slide text into new blocks.

**Sensory Archive: 9 portrait pages**

- Display all nine pages.
- Preserve text order and typography.
- Avoid cropping the upper and lower margins.
- Support a readable zoomed-in view for dense text if needed.

**Sketch Archive: 5 portrait pages**

- Preserve the original white space.
- Preserve all five pages, including the predominantly black second page.
- Avoid image-processing effects that alter the drawings.
- Maintain the visibility of faint pencil marks as faithfully as practical.

### 7.4 Reader Controls

**FR-14. Minimal navigation**

Required:

- Close or back.
- Publication title.
- Vertical scrolling.

Optional:

- Page indicator.
- Download original PDF.
- Zoom into individual pages.

Do not add:

- A large PDF toolbar.
- Thumbnail sidebars.
- Annotations.
- Comment interfaces.
- Social sharing panels.
- Page-turning effects.

### 7.5 PDF Rendering

**FR-15. Document rendering**

Implement a browser-compatible PDF reading system.

Preferred approach:

- Convert PDFs to high-quality page images at build time, or
- Use a PDF rendering library such as PDF.js if appropriate.

Choose the simplest technically reliable implementation.

The viewer must work on mobile Safari and Chrome.

Avoid depending solely on native embedded PDF behaviour, since the requirement is a consistent vertically scrolling reading layout.

### 7.6 Page Loading

For mobile performance:

- Load or decode visible pages first.
- Lazy-load subsequent pages.
- Preserve document order.
- Reserve appropriate page space to reduce layout jumps.
- Use appropriately sized images.
- Do not display blurry thumbnails as the final reading resolution.

If generating page images, retain the original PDF as an archival source.

### 7.7 Return to Homepage

**FR-16. Reader exit**

Tapping Back or Close must:

- Dismiss the publication.
- Restore the underlying homepage.
- Preserve the previous archive position and zoom.
- Avoid replaying the video entrance.
- Avoid rerunning the falling-name animation unnecessarily.

### 7.8 Reader Acceptance Criteria

- [ ] All three publications open successfully.
- [ ] All original pages are present and in order.
- [ ] Portrait and landscape proportions are preserved.
- [ ] Users can scroll vertically on an iPhone.
- [ ] Text and images are not cut off.
- [ ] The scanned drawings remain visually faithful.
- [ ] Closing restores the homepage.
- [ ] Media loads without major layout shifts.

---

## 8. UPDATED SITE ARCHITECTURE

```text
THE WHITE SHOW ARCHIVE
│
├── VIDEO ENTRANCE
│   ├── Full-screen video
│   └── Enter Archive
│
└── HOME: EXISTING INTERACTIVE ARCHIVE
    │
    ├── COLLECTIVE NAME FIELD
    │   ├── Falling names
    │   ├── Pan / Zoom
    │   ├── Classlist
    │   ├── Lookup
    │   ├── Individual archive
    │   └── Memory submission
    │
    ├── PUBLICATIONS (THREE ONLY)
    │   │
    │   ├── Collective / Backstage Memory
    │   │   ├── Paper assembly
    │   │   └── 10-page vertical reader
    │   │
    │   ├── Sensory Archive
    │   │   ├── Paper assembly
    │   │   └── 9-page vertical reader
    │   │
    │   └── Sketch Archive
    │       ├── Paper assembly
    │       └── 5-page vertical reader
    │
    ├── Hide / Show Publications
    └── About
```

No new public-facing sections beyond this structure.

The assembly state and publication reader should be implemented as views within the current application architecture where possible.

---

## 9. DESIGN CONSTRAINTS

### 9.1 Visual Language

Preserve the website's existing minimalist visual identity.

Desired characteristics:

- Minimal.
- Experimental.
- Archival.
- Editorial.
- Typographic.
- Material.
- Visually restrained.
- Mobile-first.

### 9.2 Explicit Exclusions

Do not introduce:

- AI-style gradients.
- Generic SaaS styling.
- Rounded dashboard cards.
- Excessive shadows.
- Glassmorphism.
- Decorative icons.
- Stock photography.
- Decorative 3D graphics.
- Unnecessary explanatory text.
- New navigation menus unrelated to this scope.
- New publications.
- Invented historical material.

### 9.3 Editorial Authenticity

All publication content must originate from the supplied files.

Do not:

- Fabricate quotations.
- Modify attribution.
- Invent dates.
- Regenerate images.
- Rearrange source pages.
- Correct artwork without approval.
- Add fabricated archival artifacts.

The torn-paper interaction may use cropped fragments of a publication image, but those fragments must reconstruct the actual source.

---

## 10. TECHNICAL IMPLEMENTATION REQUIREMENTS

### 10.1 Modify the Existing Repository

Before making changes, Claude must:

1. Inspect `index.html`.
2. Inspect `css/style.css`.
3. Inspect `js/app.js`.
4. Inspect `js/pile.js`.
5. Inspect `js/publications.js`.
6. Inspect `js/data.js`.
7. Identify the existing navigation and state-management mechanisms.
8. Identify the existing publication rendering system.

Do not assume a particular framework.

Do not replace working modules without a specific reason.

### 10.2 Suggested Asset Structure

The following is a proposed organization, not a mandatory renaming of existing files:

```text
assets/
├── video/
│   └── entrance-mobile.mp4
│
├── publications/
│   ├── collective-memory.pdf
│   ├── sensory-archive.pdf
│   └── sketch-archive.pdf
│
└── publication-previews/
    ├── collective-memory/
    ├── sensory-archive/
    └── sketch-archive/
```

Generated puzzle assets may be stored separately or produced from the publication page images.

Do not duplicate large media files unnecessarily.

### 10.3 Video Performance

- Use `muted`, `playsinline` and autoplay-compatible attributes.
- Provide a poster or fallback state.
- Avoid unnecessarily loading multiple video formats.
- Do not force sound on.
- Do not block the entire archive if the video fails.

### 10.4 Puzzle Implementation

- Support pointer and touch interactions.
- Prevent unwanted browser scrolling during active dragging.
- Restore normal scrolling after dragging.
- Use reasonable snap tolerance.
- Prevent fragments from escaping the accessible viewport.
- Respect screen rotation and viewport resizing.
- Keep animations lightweight.

### 10.5 State Management

At minimum, distinguish:

```text
ENTRANCE
HOME
ASSEMBLING_PUBLICATION
READING_PUBLICATION
INDIVIDUAL_ARCHIVE
OTHER_EXISTING_VIEWS
```

The transition from publication reader back to homepage must preserve the underlying canvas state.

### 10.6 Hosting

The existing site is deployed with GitHub Pages.

The implementation must remain compatible with static hosting unless a feature explicitly requires a backend already present in the project.

Use repository-relative asset paths where possible.

Do not hardcode local filesystem paths.

### 10.7 Responsiveness

Test at minimum:

- Narrow mobile portrait.
- Standard iPhone portrait.
- Larger mobile portrait.
- Mobile landscape.
- Desktop browser.

Ensure controls remain reachable within safe areas.

---

## 11. DELIVERY REQUIREMENTS FOR CLAUDE CODE

### 11.1 Implementation Order

**Step 1. Inspect the existing application**

Map the current views, event handlers and publication structure.

**Step 2. Prepare the source assets**

- Add the supplied mobile MP4.
- Convert the PowerPoint to PDF.
- Retain both supplied PDFs.
- Generate only the necessary page previews or puzzle fragments.

**Step 3. Implement the entrance**

Insert the video entrance before the current homepage.

**Step 4. Replace the publication inventory**

Remove superseded publication entries and register exactly the three supplied documents.

**Step 5. Implement paper assembly**

Build the touch-compatible fragment interaction for each publication.

**Step 6. Implement vertical publication reading**

Ensure all pages render faithfully and scroll continuously.

**Step 7. Integrate navigation**

Connect entrance, homepage, puzzle and reader without breaking existing navigation.

**Step 8. Test**

Check functionality, mobile layout and all existing features.

### 11.2 Completion Report

After implementing, Claude must report:

- Files modified.
- Files added.
- Assets converted.
- Functional changes.
- Tests performed.
- Features preserved.
- Known limitations.
- Any unresolved questions.

### 11.3 Restrictions

Do not automatically:

- Push to GitHub.
- Merge branches.
- Change deployment settings.
- Delete unrelated files.
- Replace existing historical records.
- Recreate the entire website.

Complete local implementation and testing first.

### 11.4 Definition of Done

The update is complete when:

1. The visitor sees the supplied video on opening the website.
2. The visitor can enter the existing archive.
3. Exactly three publications appear.
4. Each publication opens an interactive paper assembly.
5. The paper pieces can be assembled on mobile.
6. Completing or bypassing the assembly opens the correct publication.
7. All 24 document pages render in their original order.
8. The user can scroll through each publication vertically.
9. The user can close a publication and return to the existing archive.
10. The original classlist, search, name interactions, About and memory submission interface still work.

---

## 12. DECISIONS REQUIRING CONFIRMATION

The following are not finalized and must not be silently treated as confirmed design decisions:

**D-01. Entrance playback:** Whether video loops or plays once, and whether Enter is available immediately.

**D-02. Video presentation:** Whether the video fills the mobile screen with cropping or remains fully visible with margins.

**D-03. Publication puzzle:** Whether visitors assemble one fragmented page per publication or fragments that collectively represent all three publications.

**D-04. Puzzle difficulty:** Whether fragment assembly is required or optional.

**D-05. Fragment imagery:** Which specific source page represents each publication on the homepage and in the puzzle.

**D-06. Publication labels:** Final public-facing titles.

**D-07. PowerPoint conversion:** Whether the 10-slide presentation must retain the current slide design exactly or whether a revised PDF will be supplied.

Until these decisions are confirmed, implement only reversible, minimal design defaults.

**Highest priority: Preserve the existing website and integrate the actual assets without adding unrelated design elements or interactions.**