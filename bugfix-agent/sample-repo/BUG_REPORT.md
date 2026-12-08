# BUG-482: Negative order total with spring promo code

**Reported by:** Support, via customer ticket
**Severity:** High (checkout blocked)

A customer applied the promo code `SPRING15` at checkout and the order summary
showed a total of **-$740.88**. Coupons created through the old admin panel
(entered as a number, e.g. `10`) still work fine. `SPRING15` was created in the
new CMS last week.

Expected: 15% off the subtotal, then tax.
