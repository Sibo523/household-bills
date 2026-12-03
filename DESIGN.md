# Design notes

The UI follows the [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill's guidance for a personal-finance mobile app.

- **Style:** Minimalism & Swiss. Clean, high contrast, functional.
- **Colors:** trust blue + profit green on dark. All colors are CSS variables at the top of `src/styles.css`. Light theme follows the phone's setting.
  - Green (`--color-accent`): main actions and money you save or have paid.
  - Blue (`--color-primary`): the selected option (split / months chips).
  - Amber: what's left to pay.
- **Font:** Inter, bundled with the app (works offline). Amounts use `.num` (tabular digits) so they line up.
- **Icons:** Lucide SVG icons only, no emoji.
- **Accessibility checks:** text contrast ≥ 4.5:1 in both themes, touch targets ≥ 44px, visible focus rings, labeled icon buttons, dialogs trap focus, close on Escape and return focus, reduced-motion respected, minimum text size 12px.
