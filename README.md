# Ragaza Studio — Source-First Interaction & Motion Vault

An obsidian-dark, orange-accented (`#111111` / `#ff5f00`) multi-page interactive web studio & effects vault built in **pure HTML5, CSS3, Vanilla JavaScript, and Python** — **zero `.tsx` files, zero React/bundler overhead**, and **100% GitHub Pages ready**.

## Live Preview on GitHub Pages

This repository includes `.nojekyll` and `.github/workflows/deploy.yml` so you can preview the entire multi-page website directly from GitHub:

1. Create a new GitHub repository (e.g. `ragaza-studio`) and push this folder to `main`:
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/ragaza-studio.git
   git push -u origin main
   ```
2. Open **Repository Settings → Pages → Source** and select **GitHub Actions**.
3. Your site will auto-deploy to `https://<YOUR_USERNAME>.github.io/ragaza-studio/`.

## Local Preview (Python)

```bash
python3 scripts/dev_server.py
# Open http://127.0.0.1:8080/
```

## Python CLI Commands

```bash
python3 scripts/ragaza_cli.py list             # List all 16 interactive effects
python3 scripts/ragaza_cli.py add ribbon-drift # Export standalone HTML/CSS/JS bundle
python3 scripts/ragaza_cli.py check-links      # Audit all internal links for GitHub Pages
```

## Interlinked Pages

| Page | File | Highlights |
| --- | --- | --- |
| **Home** | `index.html` | Session preloader, 60fps interactive canvas hero, kinetic split-letter nav, 3-step live showcase (mini-demo switcher, CLI simulator, live physics tuner), Bento spotlight grid, 4 playable featured demos, billing toggle, FAQ |
| **Effects Vault** | `effects.html` | Search, category & Free/Pro filters, 16 live interactive effect cards, full **Playground Modal** with speed/color sliders & copyable HTML/CSS/JS/Python code |
| **Templates** | `templates.html` | Multi-page studio kits with live Desktop / Tablet / Mobile responsive viewport previewer |
| **Docs** | `docs.html` | Scroll-spy sidebar, installation, Python CLI reference, motion tokens, GitHub Pages guide |
| **Pricing** | `pricing.html` | Quarterly / Yearly / Lifetime toggle, comparison table, demo checkout modal |
| **Community** | `community.html` | Showcase wall with `localStorage`-persisted upvotes and "Submit Your Build" modal |
| **Blog** | `blog.html` | Engineering & motion articles with interactive full-article reader modal |
| **Sign In** | `signin.html` | Split-screen auth with live canvas backdrop & persistent local demo session |
| **Legal** | `legal.html` | Tabbed License Agreement, Terms of Service, Privacy Policy, Refund Policy |

## Keyboard Shortcuts

- `⌘K` / `Ctrl+K` — Open global fuzzy Command Palette across all pages & effects
- `M` — Toggle custom magnetic cursor on desktop
- `ESC` — Close any active modal or playground
