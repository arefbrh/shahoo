# SHAHOO 24-item oil catalog — Staging verification

Date: 2026-12-23
Branch: `feat/catalog-24-oils-30-60-120-draft`
PR: #133 (draft; not merged)
Neon project: `shahoo-staging` (`morning-voice-81212343`)
Neon branch: `oil-encyclopedia-v32-integration` (`br-raspy-river-b9kyn1t1`)

## Database write and verification

Inserted only into the named Neon Staging branch:
- 24 product parent rows, all `status='draft'`.
- 72 variants: 30ml, 60ml and 120ml for each product. Variant rows are `status='active'` because the catalog schema accepts active/inactive variants, while parent draft status prevents public listing.
- 72 inventory rows with `on_hand=0` and `reserved=0`.
- 14 encyclopedia links, all `mapping_status='pending'`; no mapping was approved.
- No `product_images` rows were created.

A subsequent read-only verification returned 24 distinct catalog products, 72 variants and 72 zero-stock rows. All 24 products were draft. The three stored price columns per product matched the agreed 30ml base price, 3%-discounted size multiple, and downward rounding to a price ending in 8.

## Existing catalog collision

Staging already contains a published black-seed oil:
- Existing: `prod-black-seed-oil`, SKU `SH-BSO`, slug `prod-black-seed-oil`.
- New draft: `shahoo-oil-001`, SKU `SHO-001`, slug `oil-black-seed`.

The new row was deliberately left draft and separate. Before publishing, decide whether to update the existing product, replace it, or retain it as a separate catalog item. Do not publish both without resolving the duplicate.

## Encyclopedia review holds

All 14 links are pending. In particular:
- Rosemary and tea tree records are essential-oil records; confirm that the supplied products are essential oils, not fixed oils.
- Bitter almond needs verified product type and composition before any customer-facing content.
- Kondosh and saqqez remain unmapped due to uncertain identity.
- Animal-derived entries and several other oils remain unmapped pending verified supplier identity/specification.
- No usage instructions, therapeutic claims, origin, organic status, ingredients or customer suitability were inferred.

## Deployment and CI blocker

Vercel project `shahoo` (`prj_xG91Dq0QOMB5m4lUir3v9aiJpMC9`) is linked to GitHub repository `arefbrh/shahoo`, not `shahoo-workspace/shahoo` where PR #133 exists. Vercel returned no preview deployment for the PR branch. GitHub returned no workflow runs and no commit status checks for the PR head commit at the time of inspection.

The Vercel project was not re-linked, no new Vercel project was created, and no deployment was triggered. Production database and live deployment were not modified.

## Next steps

1. Reconcile which GitHub repository is canonical and ensure the Vercel Git integration points to it.
2. Run the existing GitHub Actions quality, project-test, PostgreSQL, security and Windows jobs on the actual source branch.
3. Build a protected Preview deployment against Staging only and verify product listing, variant selection, stock-zero behavior and admin editing.
4. Resolve the existing published black-seed duplicate and review product identity/safety holds.
5. Only after owner review, consider publication. No Production migration, publication, merge or deployment is authorized by this report.
