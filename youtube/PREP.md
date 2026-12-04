# YouTube Video Preparation (PREP.md)

This document contains packaging metadata, a synchronized Gemini 3.8 Flash TTS director prompt, and a user-centric walkthrough script for the **URL-Search GUI Plugin** (`v0.0.33`) in Amplenote.

---

## 1. Packaging Metadata

### Title Options
- **Option A (Clear & Direct):** How to Use the URL-Search GUI Plugin in Amplenote
- **Option B (Benefit-driven):** Build Complex Amplenote Search Links Visually: Peek Viewer, Full Screen Builder & Link History

### Thumbnail Plan
- **Background:** Solid Amplenote dark mode color (`#1E1E1E`).
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** uppercase, vibrant Amplenote blue (`#007AFF`), centered near the top.
  - **"URL-SEARCH GUI"** immediately below in stark white, extra-large, bold typography, with a smaller accent pill reading **"Peek Viewer + Search Links"**.
- **Visual/Icon:** Official Amplenote logo/icon in the bottom right corner and a clean magnifying-glass search badge accent on the left.

### Description

🔎 COMPLETE GUIDE TO THE URL-SEARCH GUI PLUGIN FOR AMPLENOTE

Build, preview, save, and open complex filtered searches across Amplenote Notes, Jots, Tasks, and Calendar without memorizing URL syntax or query operators. In this walkthrough, we cover both the interactive Peek Viewer and Full Screen visual search builder, one-click presets, smart mode filtering, 8 light and dark themes, pinned Link History, two-step confirmation safety, and the quick in-note Hack prompt.

🔗 ESSENTIAL LINKS & RESOURCES
* Install URL-Search GUI Plugin: https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1
* Watch Walkthrough (YouTube): https://youtu.be/8Kzep71umQw
* GitHub Repo: https://github.com/krishnakanthb13/anp-04-url-search-gui
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

⏱️ VIDEO TIMESTAMPS
0:00 - Introduction & Overview
0:32 - Zero-Setup Configuration & Launching Peek Viewer / Full Screen
1:01 - Search In Modes, Auto-Collapse & Quick Presets
1:40 - Visual Filter Cards (Groups, Tags, Note References & Keyword Operators)
2:32 - Live Command Center, Clickable Links & Report Notes
3:03 - Link History Modal, Pinning & Safety Confirmation Guards
3:43 - 8-Theme Cycler, Keyboard Shortcuts & Note-Navigation Persistence
4:01 - Quick In-Note Prompt Command (Hack) & Wrap-Up

📋 FEATURE BREAKDOWN

INTERACTIVE GUI (PEEK VIEWER & FULL SCREEN)
* Dual Launch Modes: Open "Search GUI (Peek Viewer)" in your sidebar or "Search GUI (Full Screen)" from Quick Open, and expand from Peek Viewer to Full Screen anytime.
* Responsive Layout: Automatically shows a single column in narrow sidebars or mobile views and switches to a sticky two-column workspace on wider views.
* Zero Setup: Requires zero plugin settings; reads your workspace tags and recently opened notes automatically.

MODE ROUTING & VISUAL FILTERS
* Mode Tabs: Switch between Notes, Jots, Tasks, and Calendar while unsupported filter sections automatically disable and collapse to keep you focused.
* Quick Presets & Accordion Controls: One-click presets for Untagged Notes, Edited Today, Shared w/ Me, Active Plugins, and Vault Notes, plus Collapse All and Expand All controls.
* Groups & Additional Groups: Categorized Include and Exclude toggles across Folders, Tags & People, Shared, Date, Tasks, and Low-Level groups, plus comma-separated extra group inputs.
* Tags & Subtag Isolation: Search workspace tags with note counts and color indicators, add nested tags, and toggle Exclude Child Subtags (^tag/).
* Note References & Keywords: Search recently opened notes, wrap Exact Match phrases in quotes, and quick-insert quotes, parentheses, AND, OR, and NOT operators.

LIVE COMMAND CENTER, HISTORY & SAFETY
* Direct Navigation & Actions: Click the generated link or Open Link button to jump straight to that search view, Copy URL, Copy Query, Save to New Note ("URL-Search Report"), or Save to History.
* Pinned Link History: Stores your last 20 generated links with Pin/Unpin (up to 3 pinned favorites), Open, Copy, single-entry Delete, and pin-safe Clear.
* Two-Step Confirm Guards: Reset, Clear, and Delete require a second confirmation click within 4 seconds and revert automatically if left unconfirmed.
* 8 Themes & Shortcuts: Cycle through 4 Light and 4 Dark palettes, use Ctrl/Cmd+Enter to open ready links, and switch notes without losing your active filters.

IN-NOTE QUICK PROMPT (HACK)
* `{URL-Search GUI: Hack}`: Guided 12-field dialog inside any note supporting group dropdowns, additional comma-separated groups, tags, note references, keywords, mode selection, and direct Open, Save to New Note, or inline cursor insertion.

#Amplenote #PKM #ProductivityTools #NoteTaking #SearchWorkflow #Plugin

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** (`gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts` with `automatic_function_calling: {'disable': True}`):

```text
AUDIO PROFILE:
Voice: Professional, friendly software educator with clear diction and a calm, steady cadence.
Accent: Neutral American English.
Pacing: Conversational and factual, unhurried, with clean pauses between UI sections.

SCENE:
Setting: Quiet desktop screencast studio booth, close-mic voiceover with clean room tone and zero echo.

DIRECTOR'S NOTES:
Deliver as a clear end-user tutorial with zero hype or developer jargon.
Spell out technical acronyms cleanly: U-R-L, G-U-I, U-U-I-D, C-S-V, A-N-D, O-R, N-O-T.
Avoid reading markdown punctuation or raw brackets aloud.
Honor <long pause> tags for natural pacing.

TRANSCRIPT:
[warmly] Welcome! In this walkthrough, we're taking a look at the U-R-L Search G-U-I plugin for Amplenote. If you ever build filtered searches across Notes, Jots, Tasks, or Calendar, memorizing U-R-L parameters and exclusion syntax gets tedious fast. This plugin gives you both an interactive visual builder inside Peek Viewer or Full Screen, and a quick guided prompt right inside any note. Let's walk through everything you can do with it.

<long pause>

[confident] First, let's talk configuration and launching. You can grab the plugin from the Amplenote Plugin Marketplace, and there are zero settings you need to configure before getting started. To open the visual builder anywhere in Amplenote, press Control-O or Command-O for Quick Open, and pick either Search G-U-I Peek Viewer or Search G-U-I Full Screen. Peek Viewer opens right in your sidebar with an expand button at the top if you want to pop out into Full Screen, and the layout adapts automatically whether your panel is wide or narrow.

<long pause>

[clear enunciate] At the top of the builder, you'll see the Search In tabs for Notes, Jots, Tasks, and Calendar. Each view supports different filters. As you click between tabs, the builder automatically disables and collapses the sections that aren't supported in that target view, while expanding the ones you can use. Right underneath, five quick presets let you jump straight to Untagged Notes, Edited Today, Shared with Me, Active Plugins, or Vault Notes in a single click. You also have Collapse All and Expand All buttons for tidy navigation, plus an Active Filters bar where you can remove any chip individually.

<long pause>

Next are the four filter sections. In Groups, which applies to Notes search, you can click plus to include or minus to exclude items across Folders, Tags and People, Shared notes, Dates, Tasks, and Low-Level states, plus type extra comma-separated groups below. In Tags, your workspace tags appear with note counts and color dots; you can filter the list, press Enter to add nested or custom tags, and toggle Exclude Child Subtags if you want a parent tag without its subtags. In Note References, supported in Tasks and Calendar, you can search your recently opened notes and pick included or excluded references. And in Keyword and Operators, you can type a search phrase, turn on Exact Match quotes, or tap quick-insert chips for phrase quotes, A-N-D, O-R, N-O-T, and parentheses.

<long pause>

On the right, or stacked neatly on narrow screens, is the Live Command Center. As you toggle filters, it updates both the clickable Amplenote search U-R-L and the equivalent in-app query in real time. Click the generated link or press Open Link in Amplenote—or use Control-Enter or Command-Enter—to jump directly to that filtered view. You can also Copy the U-R-L, Copy the Query, Save to a New Note titled U-R-L Search Report, or click Save to History to store the link without leaving your current note.

<long pause>

Let's look at the History modal and safety controls. Clicking History in the header opens your last twenty generated search links, newest first. You can Pin up to three favorite links so they stay safe from rolling eviction and Clear, Open or Copy any entry, Delete a single row, or Clear unpinned links while keeping your pins intact. Notice also that destructive buttons—Reset, History Clear, and row Delete—use two-step confirmation. Clicking once arms the button with a red Confirm prompt, and clicking a second time within four seconds runs the action. Wait four seconds, and it reverts safely on its own.

<long pause>

[confident] To customize the look, click the Theme button in the header to cycle through eight palettes—four Light and four Dark—all remembered across sessions. Even better, your active filters, collapsed cards, and history remain preserved if you click between different notes in Amplenote, only clearing filters when you confirm Reset.

<long pause>

Finally, if you prefer staying inside the editor without opening the sidebar, just type open brace, Hack, close brace inside any note to launch the quick twelve-field prompt dialog. Pick your include or exclude groups, optional additional groups, tags, note references, keyword, target view, exact match or subtag options, and choose whether to open the link right away, save a report note, or insert the summary at your cursor.

<long pause>

[warmly] That covers the entire U-R-L Search G-U-I workflow for Amplenote. You can check the links in the description below for the GitHub repository and more Amplenote plugins. Thanks for watching!
```

---

## 3. Walkthrough Script (User-Focused, Strict 1-to-1 Sync)

### **Introduction**
> **Speaker**: "Welcome! In this walkthrough, we're taking a look at the **URL-Search GUI** plugin for Amplenote. If you ever build filtered searches across Notes, Jots, Tasks, or Calendar, memorizing URL parameters and exclusion syntax gets tedious fast. This plugin gives you both an interactive visual builder inside Peek Viewer or Full Screen, and a quick guided prompt right inside any note. Let's walk through everything you can do with it."

---

### **Section 1: Zero Setup & Launching Peek Viewer / Full Screen**
> **Speaker**: "First, let's talk configuration and launching. You can grab the plugin from the Amplenote Plugin Marketplace, and there are **zero settings** you need to configure before getting started.
>
> **TL;DR Launch Options:**
> - **Quick Open (`Ctrl-O` / `Cmd-O`)**: Choose **Search GUI (Peek Viewer)** to open inside the sidebar, or **Search GUI (Full Screen)** for a full-page workspace.
> - **Flexible Layout**: Use the header **Full Screen** button in Peek Viewer to expand anytime, and the layout adapts automatically between wide two-column and narrow single-column screens."

---

### **Section 2: Search In Modes, Auto-Collapse & Quick Presets**
> **Speaker**: "At the top of the builder, you'll see the **Search In** tabs for **Notes**, **Jots**, **Tasks**, and **Calendar**. Each view supports different filters. As you click between tabs, the builder automatically disables and collapses unsupported sections while expanding the ones you can use.
>
> **TL;DR Mode & Navigation Controls:**
> - **Quick Presets**: One-click pills for **Untagged Notes**, **Edited Today**, **Shared w/ Me**, **Active Plugins**, and **Vault Notes**.
> - **Section & Filter Chips**: **Collapse All** and **Expand All** buttons keep the workspace tidy, and the **Active Filters** bar lets you remove any active chip in one click."

---

### **Section 3: Visual Filter Sections**
> **Speaker**: "Next are the four filter sections:
> - **Groups (Notes Only)**: Click `+` to include or `-` to exclude groups across Folders, Tags & People, Shared notes, Dates, Tasks (`taskLists`), and Low-Level states, plus type extra comma-separated groups below.
> - **Tags (Notes, Tasks, Jots)**: Browse your workspace tags with note counts and color dots, press `Enter` to add nested or custom tags, and toggle **Exclude Child Subtags (`^tag/`)** to isolate parent tags cleanly.
> - **Note References (Tasks, Calendar)**: Search your recently opened notes and pick included or excluded note references (the first included note populates the URL reference parameter).
> - **Keyword & Operators (Notes, Tasks, Jots)**: Enter search terms, toggle **Exact Match (`"..."`)**, or tap quick-insert chips for `"phrase"`, `AND`, `OR`, `NOT`, and `( )`."

---

### **Section 4: Live Command Center & Actions**
> **Speaker**: "In the **Live Command Center**, both your clickable Amplenote search link and equivalent in-app query update in real time as you change filters.
>
> **TL;DR Action Buttons:**
> - **Open Link in Amplenote** (or click the link directly / press `Ctrl+Enter` or `Cmd+Enter`): Navigates Amplenote directly to that filtered search view.
> - **Copy URL / Copy Query**: Copies either the generated URL or the in-app query string with inline `"Copied!"` feedback.
> - **Save to New Note**: Creates a structured Markdown summary in a note titled `URL-Search Report`.
> - **Save to History**: Saves ready links straight into your Link History without navigating or creating a note."

---

### **Section 5: Link History, Pinning & Safety Confirmation Guards**
> **Speaker**: "Clicking **History** in the header opens your last **20** generated search links, newest first.
>
> **TL;DR History & Safety Controls:**
> - **Pinning**: Pin up to **3** favorite links so they stay safe from rolling eviction and from **Clear**.
> - **Row & Modal Actions**: **Open**, **Copy**, **Delete** a single row, or **Clear** unpinned links while keeping pinned favorites intact. Press `Escape` to close the modal.
> - **Two-Step Confirmation**: Destructive buttons—**Reset**, history **Clear**, and row **Delete**—arm on the first click (`Confirm reset?`, `Confirm clear?`, `Confirm delete?`) and auto-revert cleanly after **4 seconds** if you do not click again."

---

### **Section 6: 8-Theme Cycler & Note-Navigation Persistence**
> **Speaker**: "To customize the appearance, click the **Theme** button in the header to cycle through **8 palettes**—4 Light (*Mint Studio*, *Nordic Slate*, *Warm Paper*, *Violet Mist*) and 4 Dark (*Midnight Teal*, *Obsidian Gold*, *Arctic Aurora*, *Emerald Night*). Plus, your active filters, collapsed cards, and history remain intact as you navigate between different notes in Amplenote, clearing filters only when you confirm **Reset**."

---

### **Section 7: Quick In-Note Prompt Command (`{URL-Search GUI: Hack}`)**
> **Speaker**: "Finally, if you prefer staying inside the editor without opening a panel, type `{ Hack }` inside any note to open the guided **12-field prompt dialog**. Pick your include and exclude groups, optional extra comma-separated groups, tags, note references, keyword, target view, exact match or subtag toggles, and choose **Open URL Directly**, **Save to New Note**, or **Submit** to insert the report at your cursor.
>
> That covers the entire URL-Search GUI workflow for Amplenote! Check the links in the description for the GitHub repository and more Amplenote plugins. Thanks for watching!"
