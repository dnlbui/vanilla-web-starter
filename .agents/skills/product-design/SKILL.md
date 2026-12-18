---
name: product-design
description: Establish a visual direction for a new product or redesign using current competitors and shared design principles. Use for product UI, storefront layout and conversion reviews. Keep routine fixes within the existing visual direction.
---

# Product design

Before designing a new project or a major redesign, read the [design brief and review criteria](../../../docs/product-design/README.md) and any existing project direction. Respect the user's audience, brand assets, business goal and constraints.

For a [confirmed React Native WebView target](../../../AGENTS.md#optional-react-native-webview), check who handles Back, safe areas and keyboard insets. Keep focused fields and actions visible, preserve drafts across rotation and resume, and provide a browser fallback for essential native actions. Mobile layout alone does not trigger these host checks.

1. Research current, relevant alternatives for the same audience and task. Compare equivalent pages on desktop and mobile. Record dated links, what you actually observed and which ideas fit this product. If access is limited, identify the gaps and label any assumptions.
2. Recommend a distinct visual direction before building. Explain the first thing people should notice, the next action and one meaningful tradeoff. When a choice needs user input, give a recommendation. For implementation work, keep the agreed direction in the project's design guide. For discussion, present it in chat.
3. Apply the shared layout, accessibility and interaction principles to the project's own content. Reuse the [existing components and state](../../../docs/design-system.md). For an established project, follow its decisions and limit fresh research to the part being reconsidered.
4. Apply the [loading rules](../../../AGENTS.md#loading-states) to each asynchronous interaction. Match skeletons to the final layout on slow first loads, keep content visible on refresh and show submission feedback next to the action.
5. Check rendered layouts at wide and narrow widths, including layout shifts and reduced motion for loading states. Report the behavior you verified. Distinguish observations, usability guidance and hypotheses about conversion. Never promise a lift from another site's results.

For commerce, use the [storefront guide](../../../docs/product-design/storefront.md). Consult the [evidence](../../../docs/product-design/evidence.md) when weighing a decision and the [dated comparisons](../../../docs/product-design/comparisons.md) for examples of how to analyze a page. Choose competitors relevant to the new product, even when they look nothing like the examples.
