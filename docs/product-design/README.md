# Product design library

Start here when a new project needs a visual identity. Keep the way people find information, make a choice and recover from a mistake familiar. Let the product, audience and available imagery shape how that experience looks.

| Question | Open |
| --- | --- |
| How do other brands handle the same decision? | [Running apparel and Apple Watch comparisons](comparisons.md) · 16 views, sizes and annotated observations |
| Where should a product, its price and its controls go? | [Storefront guide](storefront.md) · page layouts, photo sequence, purchase states and experiments |
| Which recommendations have evidence behind them? | [Research notes](evidence.md) · studies, usability findings and their limits |
| How does the agent apply this material? | [Product design skill](../../.agents/skills/product-design/SKILL.md) |

## Before the first screen

**Choose comparisons by task.** Start with the intended customer, the decision they're trying to make and the main uncertainty stopping them. Compare a few current alternatives serving that customer. Add an adjacent example when it answers a specific question, such as how to explain a complicated configuration.

**Compare like with like.** Inspect equivalent products, price ranges and journey stages. A campaign homepage and a purchase form solve different problems. Check narrow and wide layouts using consistent viewport sizes. Capture the initial view and the point of decision. Record promotional interruptions, localized prices and variant availability where they affect the result. Keep screenshots free of account data.

**Make a judgment.** For each example, record the date, URL, device width, visible behavior, tradeoff and what to adopt or avoid. Look for an unmet customer need. Use original art, copy and assets. If a page is unavailable, mark the gap. The [reference study](comparisons.md) illustrates the method and has a fixed observation date.

## Project brief

In a new project, put the agreed direction in its [design guide](../design-system.md) so future contributors can reuse it. Keep this library as background. A short answer per row is enough.

| Decision | What to record |
| --- | --- |
| Customer and task | Who arrives, where they came from, what they need to decide and what success looks like |
| Competitors | Dated page links and the most relevant observation, limitation and opportunity from each |
| Direction | A specific mood, the main visual subject and the brand detail that makes the work recognizable |
| Hierarchy | First thing to notice, first useful action, supporting proof and what can wait |
| Art direction | Type scale and weights, palette roles, density, photography, crops, icon style and motion |
| Responsive behavior | What moves, what collapses, what stays visible and which state must survive resizing |
| Validation | A task someone can complete, a primary outcome, a possible downside and a decision worth testing |

**Example for a trail label.** Help runners decide whether shorts can carry their phone comfortably. Lead with an uncluttered silhouette and follow with a moving runner and a loaded pocket. Use strong type for the product name, quiet measurement labels and one high-contrast action. Desktop pairs the gallery with a purchase column. Mobile puts the pocket detail one swipe away and keeps fit help beside size selection. A cleaner opening image trades away immediate evidence of fit, so compare it with an on-body opening.

## How much freedom does a project have?

| Decision type | How to apply it |
| --- | --- |
| Required | Keep controls accessible, preserve state, use truthful claims and respect the project's [runtime rules](../../AGENTS.md#runtime-dependencies). |
| Recommended | Start with familiar interactions, useful photography and clear visual groups. Adapt the type, colors, spacing and composition to the brief. |
| Experiment | Test competing choices such as image order, sticky actions and review placement against an outcome meaningful to this project's users. |

## Shared principles

- **Hierarchy.** Start with the most important decision. Make the main action easy to distinguish from secondary links. Give each section a purpose. Use framing, lines, shadows or panels only where they clarify grouping.
- **Typography and color.** Set a small set of reusable type roles. Try them with real prices, long names and translated labels. Define text, surface, accent, focus and status colors. Pair color with a label or shape. Keep text legible over the full range of image crops.
- **Spacing.** Keep labels visually close to their controls. Leave more room between separate decisions. Use the same spacing for recurring relationships. Protect the space that helps the user understand the page, and cut gaps that separate a choice from its consequence.
- **Interaction.** Show selection, focus, progress, success and recoverable errors. Make hover enhancements available on touch and keyboard. Use motion to explain a change and respect reduced motion.
- **Responsive layout.** Prefer CSS and shared components. When desktop and mobile need different controls, give them one state owner. Preserve drafts, selections, focus and navigation history. Follow the [starter's layout conventions](../design-system.md).
- **Trust.** Use verified benefits, reviews, stock and delivery information. Leave out fabricated urgency, misleading defaults and interruptions that obscure the user's task.

### A starting spacing scale

These are adjustable design tokens in CSS pixels. See [the reasoning behind proximity and target size](evidence.md#spacing-and-accessibility).

| Gap | Starting use |
| ---: | --- |
| 4 | Closely related details |
| 8 | Icon and label, adjacent size buttons |
| 12 | A label and its controls |
| 16 | Component padding |
| 24 | A cluster of related content |
| 32 | Separate decisions such as color and size |
| 48 | Major groups of controls |
| 64 | Separate page sections |
| 96 | An editorial transition |
| 128 | Large storytelling break when the viewport allows |

## Review the rendered work

1. Compare the first view and the decision point at 390 × 844 and 1440 × 900. Try 320px, the breakpoint on both sides, large text and a short viewport. Check whether people can identify the subject, the next action and the cost or consequence.
2. Complete the task with a keyboard and with touch. Check the focus indicator, reading order, labels, contrast, image alternatives and reduced motion. Verify that fixed controls leave the last field and errors reachable.
3. Exercise long content, missing imagery, slow loading, empty results, unavailable options and failed actions. Look for layout shifts and duplicate submissions.
4. Resize during a task with a child dialog open. Return to the parent and verify the draft, selection and Back behavior. On the demo branch, use [Flowboard](../../README.md#try-the-explorer) to compare the same real view at both widths.
5. Report observed problems and remaining uncertainties. Keep a visual preference separate from a measurable claim about outcomes.
