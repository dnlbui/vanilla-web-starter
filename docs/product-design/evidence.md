# Evidence for product design decisions

[Design library](README.md) · [Storefront guide](storefront.md) · [Brand comparisons](comparisons.md)

Reviewed December 16, 2026. Match the claim to what researchers measured. A field experiment can compare purchase behavior in its setting. A usability study can explain where people get stuck. A screenshot records a design choice. A conversion estimate for a new project needs its own data.

## Product imagery

**Show meaningfully different views.** A [randomized field experiment in Decision Support Systems](https://www.sciencedirect.com/science/article/pii/S0167923619300752) studied 22,051 visitors and 15,942 products on a European fashion and lifestyle platform. Relative to a single static image, alternative photos increased purchase likelihood, both alone and in combination with zoom. Zoom alone decreased it in that setting. If resources are limited, photograph the missing angles and functional details first. Keep accessible enlargement available.

**Test which photo leads.** In [two image-order experiments](https://www.emerald.com/jpbm/article-abstract/33/5/604/1231608/Presentation-order-effect-of-product-images-on?redirectedFrom=fulltext), subjects more readily imagined a garment when a simple image preceded a contextual model photo in a pair. With a longer series, leading with the contextual photo worked better on that measure. The studies measured mental imagery and purchase intentions. Completed orders remain an open question. Compare an isolated product with an on-body lead while holding the rest of the gallery constant.

**Make fit easier to judge.** Across 11 studies, 10 preregistered, [research on size-inclusive model photography](https://link.springer.com/article/10.1007/s11747-024-01034-9) found that seeing a model closer to one's own size could reduce perceived fit risk and help purchase decisions. Show relevant body types when possible, identify the size worn and supply measurements. [Baymard's apparel research](https://baymard.com/research-articles/apparel-5-best-practices) also supports human-model imagery and fit information from reviews.

**Let people find the next image.** [Baymard's gallery testing](https://baymard.com/research-articles/always-use-thumbnails-additional-images) found that people often explored photos first. Desktop thumbnails supported direct access to a particular view. Mobile participants routinely swiped with little prompting. Pair swipe with labeled controls, a position indicator and keyboard access.

## Product discovery and placement

- [Baymard's product list research](https://baymard.com/research-articles/secondary-hover-information) recommends access to at least three images per item for visually driven categories. Give customers a way to inspect cut, scale or texture without opening every item. Avoid loading full galleries for an entire collection up front.
- A [randomized field experiment on recommendation lists](https://epub.ub.uni-muenchen.de/131577/) found that the second and third slots could outperform the first for the relevant item. Surrounding it with less relevant choices boosted its own clicks while reducing clicks overall. Prioritize relevant recommendations and measure the whole experience. Rankings in a recommendation strip may behave differently from a catalog grid.
- [Three studies of horizontal placement](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.841480/full) found that evaluation depended on the type of product. Participants evaluating products by specifications favored a different arrangement from participants evaluating products by experience. The studies measured evaluations. A left gallery and right purchase column are a familiar starting point for left-to-right storefronts, with no universal guarantee about sales.

## Choosing and buying

**Visible options.** [Baymard's size-selection testing](https://baymard.com/research-articles/use-buttons-for-size-selection) found that a dropdown can force repeated opening and scrolling to check stock across colors. Expose common sizes, make unavailable combinations clear and provide a nearby guide. For a very large range, consider grouping choices by length or another meaningful attribute.

**Total cost.** In [Baymard's product-page study](https://baymard.com/research-articles/show-shipping-costs-on-product-pages), 64% of participants looked for shipping costs before deciding to add an item. That figure measures information seeking. Show the applicable estimate, threshold or calculator close to the decision, with the return terms easy to find.

**Persistent mobile action.** [Zipify's merchant split test](https://zipify.com/mobile-sticky-button-split-test-results/) compared an inline action with fixed header and footer variants. The vendor reported relative lifts of 10% in add-to-cart clicks and 9% in order conversion for the footer over the original in its first test. This single business is a reason to run an experiment. Check actual orders, mistaken additions, viewport obstruction and ease of choosing options before adopting the pattern.

## Spacing and accessibility

- [Google's first-impression research](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/) found that people rated visually simpler, familiar website structures as appealing, even during very short exposures. That outcome concerns perceived aesthetics. Let photography and typography convey the brand while controls remain easy to recognize.
- [USWDS spacing units](https://designsystem.digital.gov/design-tokens/spacing-units/) use multiples of 8px with some smaller steps. This is a reusable system convention. The [starting scale](README.md#a-starting-spacing-scale) is a design recommendation. No exact margin or button height here has a proven conversion benefit.
- [W3C label guidance](https://www.w3.org/WAI/tutorials/forms/labels/) and [grouping guidance](https://www.w3.org/WAI/tutorials/forms/grouping/) explain why proximity and programmatic relationships both matter. Keep a size guide with its size choices. Use a fieldset and legend for related native options.
- [WCAG 2.2 target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) sets a 24 × 24 CSS pixel minimum at level AA with exceptions, including a spacing exception. The enhanced criterion uses 44 × 44. Aim for generous touch targets, particularly for repeated small controls.

## Extending the evidence

Add a date, a direct link, the population and task, the outcome actually measured, a limitation and the resulting design decision. Preserve conflicting results where context differs. Keep project experiments with their own product and audience so they do not silently become universal defaults.
