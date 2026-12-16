# Storefront layout and review

[Design library](README.md) · [Brand comparisons](comparisons.md) · [Evidence and sources](evidence.md)

Use this guide when selling a product. A shopper deciding whether a pair of shorts fits needs different information from someone configuring a watch. Adapt the sequence to the question delaying the decision.

## Follow the shopping journey

| Page | What the visitor needs | Starting arrangement |
| --- | --- | --- |
| Homepage or campaign | Is this relevant to me? | One recognizable product or use case, a concrete benefit and a clear way to explore. Keep the first action reachable without dismissing a promotion. |
| Collection or search | Which items should I consider? | Consistent photo crops, name, price, distinguishing variant and availability. Keep filters and sorting discoverable. Preserve choices and scroll position on return. |
| Product | Will this work for me and what does it cost? | Product identity, photos, price, evidence of fit, required options, purchase action and fulfillment terms. Put supporting stories, detailed reviews and related items below. |
| Cart | Did I choose correctly? | Show image, color, size, quantity, price and a way to edit or remove each item. Show estimated total and remaining uncertainties near checkout. |
| Checkout | What am I committing to? | Make final costs, delivery choice and the consequence of the last action explicit. Preserve valid entries after a recoverable error. Confirm success clearly. |

For visual categories, offer several useful views per card when available. On desktop, a hover preview can show a second image. Give keyboard and touch users equivalent access. On mobile, support swiping and a deliberate way to open the product. Reserve image dimensions to avoid shifting cards as pictures load.

## Product detail layout

Use these as starting values and adjust them to the real content. See the [measured ranges](comparisons.md#measured-layout) and the [shared spacing scale](README.md#a-starting-spacing-scale).

### Desktop

Start with about 60–65% of the usable width for imagery, a 400–440px purchase column and a 32–64px gap when space allows. Let the gallery shrink before the controls become cramped. Switch layout when the content needs it. Keep the purchase column sticky only if every control remains reachable at the current viewport height and zoom.

```text
Gallery and thumbnails        Product name and price
                              Rating and review count when available
                              One benefit the photos cannot explain
                              Color name and swatches
                              Size                         Size guide
                              Available sizes and fit evidence
Alternate view  Detail        Primary purchase action
                              Delivery estimate and return terms

Product story and specifications
Customer reviews
Complementary products
```

### Mobile

Start with 16–20px side insets for text and allow photography to use the full width. Keep the product recognizable without losing its name and price below a stack of banners. For a model-led image that makes the garment ambiguous, try placing a short title and price above it.

```text
Compact navigation
Swipeable gallery and image position
Name, price and rating
Short benefit
Color and selected variant
Size                    Size guide
Size choices and model measurements
Purchase action
Delivery and return information
Details, reviews and related products
```

Try a 48–56px primary action. If a fixed bottom action helps, display it only when the in-page action is offscreen. Respect device safe areas and the keyboard. Keep one accessible action and one state owner. Check that the last line of content, error messages and modal controls remain visible.

### How the action responds

| Situation | Action and result |
| --- | --- |
| A required size is missing | **Select size** moves to the selector and makes the required choice clear. Avoid silently choosing the first available size. |
| All choices are valid | **Add to bag** includes the current price where space allows. Confirm the exact variant and prevent repeat submissions while adding. |
| A color change affects stock | Preserve valid selections. Explain an invalid combination and offer available options. Use **Notify me** only if that service exists. |
| The item was added | Confirm the item, size and quantity. Offer **View bag** and a way to continue shopping. |
| Adding fails | Preserve the selection and explain how to retry. |

Keep the size guide within reach of the selector. Expose common sizes as labeled controls, indicate unavailable sizes in text or accessible state, and use both a color name and a swatch. Show truthful model measurements and the size worn. Place estimated shipping, thresholds or a cost calculator beside return terms near the action.

## Give every photograph a job

For a running short, plan a sequence around the buyer's questions. Combine shots when one image answers several questions. Use a shorter sequence when extra images add no information.

| View | Question it answers |
| --- | --- |
| Isolated garment | What are the shape, color and inseam? |
| On a person | Where does it sit on the waist and thigh? |
| Rear or side | What does the cut look like from another angle? |
| In motion | How does it move during a run? |
| Fabric close-up | What can I see about texture, seams or lining? |
| A phone in a pocket | Will the equipment I carry fit? |
| Another body type | How might a different fit look? |

Test whether to lead with the product or a person. Keep the next useful view easy to find. Provide a selectable thumbnail strip or grid on desktop. Give the phone gallery a position indicator and labeled controls. Keep the selected color, photos, stock and price in sync.

## Decide what to test

1. Choose one change. Examples include the opening photo, an inline versus fixed purchase button or the position of a recommendation. Keep price, inventory, promotions and other page content comparable.
2. Define who sees the change and choose a primary outcome before the test. For a collection experiment, use orders or revenue per eligible visitor exposed to the collection. Counting only visitors who clicked can obscure the effect of the change.
3. Follow the journey from product impression to click, option selection, successful addition, checkout and purchase. Inspect cancellations, returns, load time and accessibility problems. More clicks with fewer completed orders call for investigation.
4. Compare desktop and phone behavior. Where traffic is limited, watch someone find a size, estimate the delivered price and correct a wrong selection. Record friction without attaching a speculative sales percentage.
5. Document the decision, audience and limits of the result. The starter does not install analytics or tracking. Use approved data sources and keep customer details out of the design notes.
