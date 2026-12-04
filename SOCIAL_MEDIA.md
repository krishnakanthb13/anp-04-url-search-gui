# Social Media Release Drafts

## Title
Released: URL-Search GUI v0.0.33

## LinkedIn
Just released URL-Search GUI v0.0.33 for Amplenote!

Building advanced Amplenote search links across Notes, Jots, Tasks, and Calendar used to mean memorizing query parameters, exact-quote rules, and ^tag/ exclusion syntax by hand. With v0.0.33, URL-Search GUI adds an interactive visual Search Builder right inside Amplenote alongside its fast slash-prompt workflow.

What is new in v0.0.33:
- Interactive Peek Viewer and Full Screen GUIs launched directly from Quick Open, adapting smoothly from narrow sidebars to two-column workspaces via CSS container queries
- Mode-aware Smart Sections that automatically disable and collapse unsupported filters when switching between Notes, Jots, Tasks, and Calendar
- Bounded Link History (last 20 links) with Pinning (keep up to 3 favorites safe from Clear and buffer eviction), single-entry Delete, and one-click Save to History
- Two-step confirmation guards on Reset, Clear, and Delete with a 4-second auto-revert so a stray click never wipes your filters or history
- An 8-theme cycler (4 Light + 4 Dark palettes), Quick Filter Presets, searchable tag and note pickers, and persistent filter state across note navigation

Explore the plugin and walkthrough video:
Install: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
Video: https://youtu.be/8Kzep71umQw
GitHub: https://github.com/krishnakanthb13/anp-04-url-search-gui

#Amplenote #Productivity #OpenSource #Dev #Update #JavaScript #PKM #NoteTaking

---

## Twitter/X
URL-Search GUI v0.0.33 for Amplenote 🚀 Visual search builder for Notes, Jots, Tasks & Calendar w/ pinned history, 8 themes & confirm safety!
Install: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
Video: https://youtu.be/8Kzep71umQw
#Amplenote

---

## Bluesky
URL-Search GUI v0.0.33 for Amplenote is live! Visual search builder across Notes, Jots, Tasks & Calendar w/ pinned history, 8 themes & 2-step confirm safety.
Install: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
Video: https://youtu.be/8Kzep71umQw
#Amplenote

---

## Mastodon
Released URL-Search GUI v0.0.33 for Amplenote!

Visual search builder across Notes, Jots, Tasks & Calendar:
- Mode auto-collapse & disabling
- Pinned Link History (up to 3 pins) + 2-step confirm guards
- 8 themes + container-query layout

Install: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
Video: https://youtu.be/8Kzep71umQw
GitHub: https://github.com/krishnakanthb13/anp-04-url-search-gui
#OpenSource #Amplenote #PKM #JavaScript

---

## Reddit
**Suggested Subreddits**: `r/Amplenote`, `r/NoteTaking`, `r/PKM`, `r/Productivity`, `r/javascript`, `r/webdev`, `r/SideProject`

**Suggested Title**: `[Showcase] URL-Search GUI v0.0.33 for Amplenote — Interactive Peek Viewer & Full Screen Search Builder with Pinned History & Container-Query Layout`

Hey everyone!

I just released **URL-Search GUI v0.0.33**, an open-source Amplenote plugin for constructing complex filtered search URLs and in-app search queries across **Notes**, **Jots**, **Tasks**, and **Calendar** without having to memorize `group=`, `tag=`, `references=`, or `^tag/` syntax.

### Why I built it
Amplenote supports deep URL & query filtering (`taskLists`, `untagged`, nested subtag isolation like `in: work,^work/`, boolean operators, note references in Tasks & Calendar), but typing and URL-encoding those combinations repeatedly is error-prone. I wanted both a fast in-note prompt (`{URL-Search GUI: Hack}`) and a live visual workspace inside Amplenote's Peek Viewer and Full Screen views.

### Key Features in v0.0.33
- **Dual-Surface Interactive GUI**: Launch `Search GUI (Peek Viewer)` in the sidebar or expand to `Search GUI (Full Screen)`. Layout uses CSS `@container` queries keyed to the embed's own width rather than the outer monitor viewport, so narrow sidebars stay single-column cleanly.
- **Mode-Aware Auto-Focus**: Switching between **Notes**, **Jots**, **Tasks**, and **Calendar** automatically disables and collapses unsupported filter cards while expanding supported ones.
- **Link History + Pinning**: Keeps your last 20 generated links in a modal with **Open**, **Copy**, **Pin/Unpin** (up to 3 pinned items immune to rolling eviction and Clear), single-row **Delete**, and a dedicated **Save to History** button.
- **Accident-Proof Destructive Controls**: **Reset**, **Clear**, and row **Delete** require a second click within 4 seconds (`Confirm ...?`) before running, and auto-revert otherwise.
- **Theme Cycler & Navigation Persistence**: 8 themes (4 Light, 4 Dark) plus persistent filter state across Amplenote note switches so navigating to another note never wipes your in-progress query.

### Under the Hood
- Pure DOM-free filter & history reducers in ESM (`embedState.js`) paired with a dependency-injected embed controller (`embedScriptFactory.js`) that is both serialized safely into the HTML embed (`<` and U+2028/2029 escaped) and unit-tested directly against the real rendered `<script>` in `jsdom` (`137/137` Jest tests passing).
- Navigation URLs are strictly validated via `new URL()` (`https:` + `www.amplenote.com` + `/notes`), and saved Markdown reports neutralize backticks, pipes, newlines, parentheses, and angle brackets.

- **One-Click Install (Amplenote Plugin Directory)**: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
- **Walkthrough Video (YouTube)**: https://youtu.be/8Kzep71umQw
- **Source & Docs (GitHub)**: https://github.com/krishnakanthb13/anp-04-url-search-gui

Would love feedback on any additional search presets or workflows you'd find useful!
