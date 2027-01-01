## GameMode

A GNOME extension that helps me switch my display between modes quicker:

- Default: for general use, work, anything else
- HDR + Local Dimming: for games that properly support HDR
- Fake HDR + Local Dimming: for other games that don't have HDR support, increases brightness and contrast instead

### Motivation

**What I have**: Fedora with GNOME and a Xiaomi Mini LED display.

**What I want**: turn HDR and Local Dimming on for gaming, turn them both off work.

It's a pain in the butt to turn HDR on and off in GNOME: go to Settings -> Displays -> Turn HDR on/off -> Apply Changes. Same with Local Dimming on my display — sometimes I feel like its control knob will die young if I do this too often.

This extension makes toggling these modes on and off so much quicker and lets me control everything programmatically.

### Features

- [x] Shows a quick settings toggle button with 3 modes
- [x] Toggles HDR on/off via DBus
- [ ] Toggles Local Dimming on my display via DDC/CI (_fortunately, there's a way to do that on my exact model_)
- [ ] Toggles "Fake HDR" on/off by changing the brightness and contrast

### WIP

- [ ] Should better sync selected UI state with actual operations (currently might break in case of failures)
- [ ] Should properly track new monitors
- [ ] BUG: might disable HDR for non-primary monitor

### AI

This project serves several purposes: it actually solves the problem described above for me, and it also lets me forget about agents, AI, tokens and all that crap that we now have, and have fun exploring and building something from scratch. Thus, this one's made by me alone without the help of AI.
