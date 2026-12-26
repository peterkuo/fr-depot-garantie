# France Deposit 10% Penalty (Restitution Dépôt de Garantie)

**Website (pending publish):** <https://peterkuo.github.io/fr-depot-garantie/> · [Public Directory](https://peterkuo.github.io/webApps/)

A 100% client-side, offline-capable calculator and formal demand letter (*Mise en demeure*) generator for French residential rental security deposits under **Article 22 of Law No. 89-462 of 6 July 1989**.

> **Region scope (`FR`):** Designed exclusively for French residential leases (unfurnished or furnished primary residences). UI is available in French (`fr`) and English (`en`); the generated *Mise en demeure* letter uses official legal French.
>
> **Disclaimer:** Local simulation for informational purposes only — does not constitute formal legal advice.

## Features

- **1-month / 2-month statutory deadline check** based on key return date (*remise des clés*) and move-out inspection (*état des lieux de sortie*: conforming vs. non-conforming).
- **10% monthly late penalty calculator** (*majoration légale*): applies 10% of **monthly rent excluding charges** (*loyer en principal*) for each monthly period started late, with guards for forwarding address notification and optional 20% condominium (*copropriété*) provisional holdback.
- **Printable Mise en demeure (LRAR)** formatted for A4 print/PDF or clipboard copy.
- **100% local & offline**: zero server uploads, zero external CDNs, single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Updates and offline use

Browser tabs check for a new release on open or reload. Installed Home Screen apps keep a separate cache and update manually via **? → Check for updates and install**. Use **? → Download offline HTML** (or `Ctrl+S` / `⌘S`) to save a fixed standalone HTML snapshot.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
