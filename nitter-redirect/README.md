# Twitter/X to Nitter Redirect

A Tampermonkey userscript that redirects Twitter/X links to Nitter instances. Because your mental health matters and Twitter/X is a complete disaster.

---

## I Hate Twitter/X

Let me be clear: I have nothing against the people who post there. Journalists, emergency services, content creators — many of them use Twitter/X as a real-time news outlet, and I respect that. I follow firefighter accounts, independent journalists, and first responders who post breaking information directly on Twitter because that's where the real-time data is.

But I refuse to create an account just to read what people are saying. I shouldn't need to log in to see what's happening in the world. I miss the old Twitter where you could just consume content without the platform breathing down your neck, demanding engagement, and selling your attention to the highest bidder.

And don't get me started on the "free speech" excuse. Unlimited hate speech, coordinated disinformation campaigns, and foreign-funded bot networks manipulating what you see isn't "free speech" — it's algorithmic manipulation. The old Twitter had problems too, but at least it wasn't an open sewer of bad-faith actors trying to push an agenda.

If you're like me and you just want to read without interacting, without creating an account, without being part of the engagement machine — Nitter is your friend. Use it. Don't let Twitter/X dictate how you consume information.

---

## Why Nitter?

Nitter is an open-source alternative to Twitter/X that gives you:

- **No account required** — Read any public tweet without logging in
- **No ads** — Clean, distraction-free reading experience
- **No algorithmic timeline** — Chronological tweets as intended
- **No data harvesting** — No tracking, no "suggested content," no surveillance capitalism
- **Fast** — Lightweight, responsive, actually works
- **Open source** — Community-driven, transparent, no corporate bullshit

It's everything Twitter/X should have been. What a concept.

## Features

- **Automatic redirect** from `twitter.com` / `x.com` to your chosen Nitter instance
- **9 configurable instances** with geographic indicators
- **Floating action button** for quick instance switching on any page
- **Toggle on/off** — disable redirect when you need to access Twitter/X directly
- **Keyboard navigation** — Full accessibility with arrow keys, Enter, and Escape
- **Keyboard shortcuts** in modal (↑↓ navigate, Enter select, Esc close)
- **Skip link** for screen reader users
- **Timeout handling** — If redirect fails, use the button to switch manually
- **Persistence** — Your selected instance is saved across sessions
- **Accessibility** — ARIA labels, roles, and semantic HTML throughout

## Supported Instances

| Flag | Instance | Notes |
|------|----------|-------|
| :flag_nl: | nitter.net | Netherlands |
| :flag_us: | nitter.poast.org | USA |
| :flag_us: | xcancel.com | USA |
| :flag_us: :flag_de: | nitter.catsarch.com | USA/Germany |
| :flag_de: | nitter.tiekoetter.com | Germany |
| :flag_tr: | lightbrd.com | Turkey |
| :flag_us: | nitter.space | USA |
| :flag_fi: | nitter.privacyredirect.com | Finland |
| :flag_cl: | nuku.trabun.org | Chile |

Instances may go offline or become unavailable. If one instance doesn't work, use the floating button to select a different one.

## Installation

1. Install the **[Tampermonkey](https://tampermonkey.net/)** browser extension for Chrome, Firefox, Edge, Safari, or Opera.
2. Click on the `nitter-redirect.user.js` file in this repository.
3. Tampermonkey should detect the script. Click **Install**.
4. That's it. The script will automatically run on Twitter/X and Nitter pages.

## Usage

### Automatic Redirect

When you visit `twitter.com` or `x.com`, the script automatically redirects you to your selected Nitter instance. This behavior can be disabled using the toggle in the popup.

### Floating Button

A small floating button (bottom-right corner) appears on all supported pages:

- **Click** the button to open the quick-switch popup
- **Toggle** the redirect on/off
- **Select** a different Nitter instance from the list
- **Click outside** or press **Esc** to close the popup

### Instance Selector Modal

When redirect fails or times out, a modal appears allowing you to select a new instance:

- **↑ / ↓** — Navigate the instance list
- **Enter** — Select the highlighted instance
- **Esc** — Close the modal

### Persistence

Your selected instance and redirect preference are saved using Tampermonkey's storage and persist across browser sessions.

## Technical Notes

- The script runs at `document-start` for early redirect
- Redirect timeout is set to 5 seconds before falling back to manual selection
- Falls back to the first available instance if the selected one times out
- Styles are injected once and reused across page navigations
- Supports `prefers-reduced-motion` for accessibility

## License

This project is personal and unlicensed. Do whatever you want with it. Seriously.

## Contributing

If an instance stops working, open an issue or submit a PR.

**Adding your instance?** Open a PR or fork this repo. Just credit the original authors and you're good.

**Own a Nitter instance and don't want it listed?** Open an issue and I'll remove it.

## Support Nitter

Nitter is created and maintained by **zedeus**. If this tool is useful to you, consider supporting the project:

- [Liberapay](https://liberapay.com/zedeus)
- [GitHub](https://github.com/zedeus/nitter)

## Disclaimer

This userscript is **not affiliated with** the Nitter project or its creators, nor with Twitter/X or its parent company. It's just a personal tool I made because I wanted to read tweets without creating an account.

Use responsibly. Be nice to instance operators — they host this out of their own pocket.
