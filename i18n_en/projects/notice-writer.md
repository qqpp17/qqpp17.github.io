## Background

Being class monitor, the most draining part isn't the work itself — it's writing notices every day: time, place, who should attend, how to sign up, who to ask for leave, whether to mention benefits, and keeping the tone friendly. Every notice has to be organized from scratch, and details get dropped.

Notice Writer hands that repetitive work to AI: I turned my notice-writing rules into a reusable Skill. Give it the activity info and it drafts the notice in one shot.

## Live Demo

![Live demo](/img/projects/notice-writer-demo.gif)

Fill in the on-page demo form and a ready-to-send class notice with emoji labels is generated live below; empty fields are dropped automatically.

## What It Solves

- **Missing details**: 8 required fields (type / topic / time / place / audience / issuer / how to join / key content). If anything is missing it asks first — never guesses dates, invents places or makes up benefits
- **Inconsistent format**: title rules and a five-part body (lead → core info → sign-up → benefits & requirements → closing) are fixed
- **Wrong tone**: class notices use the icon-label format (⏰Time 📍Place 👥Audience 📋Content); college/whole-school notices use formal paragraphs. Chosen automatically from the audience
- **Language rules**: plain wording, mixed sentence lengths, no empty filler; avoids "firstly/secondly" and vague phrases like "of great significance"; flags date/weekday mismatches before writing
- **Self-check before delivery**: an 8-item checklist built into the Skill

## Skill Structure

```text
notice-writer/
├── SKILL.md                        # core rules: 5-step workflow + language guide + self-check
├── assets/
│   ├── class-notice-template.md    # icon-label template for class notices
│   └── notice-template.md          # five-paragraph template for formal notices
├── references/
│   └── writing-guide.md            # title types, structure sources, language pitfalls
└── README.md                       # installation, usage and four worked examples
```

## Try It Online

The generator below previews the icon-label class-notice format. Fill in your activity info — empty lines are omitted automatically, which is exactly what the Skill does.

<div class="ndemo" id="notice-demo">
  <h3>Notice Writer · Live Demo</h3>
  <div class="ndemo-sub">Fill in the activity info to preview a class notice in real time. Empty fields are dropped — one of the Skill's rules.</div>
  <div class="ndemo-grid">
    <div class="ndemo-field">
      <label>Notice type</label>
      <select id="nd-type">
        <option data-zh="活动招募" data-en="Activity Recruitment">Activity Recruitment</option>
        <option data-zh="志愿招募" data-en="Volunteer Recruitment">Volunteer Recruitment</option>
        <option data-zh="观众招募" data-en="Audience Recruitment">Audience Recruitment</option>
        <option data-zh="纪律提醒" data-en="Discipline Reminder">Discipline Reminder</option>
        <option data-zh="资料领取" data-en="Material Pickup">Material Pickup</option>
        <option data-zh="会议通知" data-en="Meeting Notice">Meeting Notice</option>
        <option data-zh="活动预告" data-en="Event Preview">Event Preview</option>
      </select>
    </div>
    <div class="ndemo-field">
      <label>Topic / Issuer</label>
      <input id="nd-theme" type="text" value="Class Committee: Science &amp; Tech Festival Class Meeting">
    </div>
    <div class="ndemo-field">
      <label>Date</label>
      <input id="nd-date" type="text" value="20 December 2026">
    </div>
    <div class="ndemo-field">
      <label>Weekday</label>
      <input id="nd-week" type="text" value="Sunday">
    </div>
    <div class="ndemo-field">
      <label>Time</label>
      <input id="nd-time" type="text" value="10:00–11:00">
    </div>
    <div class="ndemo-field">
      <label>Place</label>
      <input id="nd-place" type="text" value="Teaching Building B302">
    </div>
    <div class="ndemo-field">
      <label>Audience</label>
      <input id="nd-who" type="text" value="All classmates">
    </div>
    <div class="ndemo-field">
      <label>What to bring (optional)</label>
      <input id="nd-carry" type="text" placeholder="e.g. notebook, student ID">
    </div>
    <div class="ndemo-field full">
      <label>Key content</label>
      <textarea id="nd-content" placeholder="What participants should do">Arrangements and sign-up for the Science &amp; Tech Festival</textarea>
    </div>
    <div class="ndemo-field full">
      <label>Sign-up / leave request (optional)</label>
      <input id="nd-join" type="text" value="Message the League secretary for leave">
    </div>
    <div class="ndemo-field full">
      <label>Notes (optional)</label>
      <textarea id="nd-note" placeholder="Extra reminders">Any change of venue will be announced in the class group</textarea>
    </div>
  </div>
  <div class="ndemo-actions">
    <button type="button" class="ndemo-btn primary" id="nd-copy" data-zh="复制通知" data-en="Copy notice">Copy notice</button>
    <button type="button" class="ndemo-btn" id="nd-reset" data-zh="清空重填" data-en="Clear">Clear</button>
  </div>
  <textarea class="ndemo-output" id="nd-output" readonly></textarea>
</div>

<script src="/js/notice-demo.js"></script>

## Download & Install

1. Download the Skill package: [notice-writer-skill.zip](/downloads/notice-writer-skill.zip) (~10 KB)
2. Unzip and put the `notice-writer` folder under `~/.workbuddy/skills/` (project-level: `<project>/.workbuddy/skills/`)
3. In WorkBuddy, say "write a notice with Notice Writer" or use `@skill:notice-writer`, then paste the activity info

## Real Cases

- **Class meeting**: only "Dec 20, venue TBA, ask me for leave" was given → the Skill asked for the time slot first, then output the icon-label notice, defaulting the leave contact to the League secretary
- **Construction notice**: campus water pipe maintenance → asked for the time window, affected people and issuer, then drafted a formal paragraph-style notice
- **Graduation photo shoot**: the given date had already passed → the Skill flagged the conflict before writing
- **Classroom discipline reminder**: no sign-up or benefits needed; wrote item by item (time → phone → supplies → dress → mutual supervision), one icon each

## Design Notes

- **Ask before writing**: "never invent missing info" is a hard rule; better one extra question than a wrong date or place
- **Templates as skeletons**: two template files for two styles; missing label lines are deleted, never left empty
- **Rules that accumulate**: general requests from each revision are folded back into the Skill
- **Zero dependencies**: plain Markdown rules, no API or plugin required — any Agent that supports Skills can install it

## Takeaways

The hard part of a Skill isn't the prompt — it's breaking "what good looks like" into checkable rules: required-field list, title elements, icon table, banned phrases, delivery checklist. Concrete rules give stable output; vague rules let the model start inventing.
