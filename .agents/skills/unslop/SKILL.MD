---
name: unslop
description: Audits UI for vibecoded AI design cliches (gratuitous gradients, glowing borders, arbitrary padding) and systematically refactors layout, typography, and color tokens into clean production design.
---
# Unslop UI Skill

When requested to "unslop" a component or layout:
1. **Remove AI Tropes:** Eliminate gratuitous background mesh gradients, unnecessary neon glows/shadows, arbitrary nested border-radii, and emoji-laden labels.
2. **Standardize Spacing & Layout:** Replace inconsistent margins/paddings with a consistent scale (4px/8px multiples). Ensure flex and grid hierarchies are predictable.
3. **Calm Color & Contrast:** Constrain the palette to semantic slate/neutral foundations with a single purposeful accent color. Verify WCAG AA contrast.
4. **Refactor Code:** Directly rewrite the target file, outputting clean Tailwind/CSS tokens without superfluous wrapping divs.