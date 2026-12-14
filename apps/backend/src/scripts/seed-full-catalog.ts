import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createInventoryLevelsWorkflow,
  deleteProductsWorkflow,
} from "@medusajs/medusa/core-flows";
import { CATALOG } from "./catalog-full";

// Indicative CHF -> EUR rate for the demo price list (brand prices natively in CHF).
const EUR_RATE = 1.07;

// Merge duplicate category slugs coming from the live taxonomy.
const CAT_MERGE: Record<string, string> = {
  "skincare-solutions2": "skincare-solutions",
};

// Clean up a few display names from the live API.
const CAT_NAME_FIX: Record<string, string> = {
  "cleansing-line": "Cleansing Line",
};

function cleanHandle(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extractFormat(name: string): string {
  const m = name.match(/\((\d+\s*(?:ml|g))\)/i);
  return m ? m[1].replace(/\s+/g, " ") : "Signature";
}

export default async function seedFullCatalog({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const catalog = CATALOG as any;

  logger.info("=== Dr Burgener Switzerland — FULL catalog seed ===");
  logger.info(`Source: ${catalog.products.length} produits, ${Object.keys(catalog.categories).length} catégories (extraction live).`);

  // ---- 1. Resolve existing infrastructure (seeded by initial-data-seed) ----
  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  });
  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name"],
  });
  const { data: profiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id", "name", "type"],
  });

  const salesChannel = salesChannels[0];
  const stockLocation = locations[0];
  const shippingProfile =
    profiles.find((p: any) => p.type === "product") ?? profiles[0];

  // ---- 2. Remove all existing products for a clean re-seed ----
  try {
    const { data: existing } = await query.graph({
      entity: "product",
      fields: ["id"],
    });
    const ids = existing.map((p: any) => p.id);
    if (ids.length) {
      await deleteProductsWorkflow(container).run({ input: { id: ids } as any });
      logger.info(`Removed ${ids.length} existing product(s).`);
    }
  } catch (e: any) {
    logger.info(`Product cleanup skipped: ${e.message}`);
  }

  // ---- 3. Build the deduplicated category set ----
  const catMeta: Record<string, { name: string }> = {};
  for (const [slug, info] of Object.entries(catalog.categories) as [
    string,
    any,
  ][]) {
    const merged = CAT_MERGE[slug] ?? slug;
    if (!catMeta[merged]) {
      let name = info?.name ?? merged;
      if (CAT_NAME_FIX[merged]) name = CAT_NAME_FIX[merged];
      catMeta[merged] = { name };
    }
  }

  const catInputs = Object.entries(catMeta).map(([slug, meta]) => ({
    name: meta.name,
    handle: cleanHandle(slug),
    is_active: true,
    metadata: { origin: "drburgener-live-extract", wc_slug: slug },
  }));

  const { result: categories } = await createProductCategoriesWorkflow(
    container
  ).run({ input: { product_categories: catInputs } });

  // Map handle -> id (handles we set are unique after the SQL reset).
  const catByHandle: Record<string, string> = {};
  for (const c of categories as any[]) {
    catByHandle[c.handle] = c.id;
  }
  logger.info(`Created ${categories.length} categories.`);

  // ---- 4. Create the 59 products ----
  const productsInput = catalog.products.map((p: any) => {
    const format = extractFormat(p.name);
    const chfAmount = typeof p.price === "number" ? p.price : 0;
    const eurAmount = Math.round(chfAmount * EUR_RATE * 100) / 100;

    const catIds = (p.categories || [])
      .map((c: any) => CAT_MERGE[c.slug] ?? c.slug)
      .map((s: string) => catByHandle[cleanHandle(s)])
      .filter((id: any, i: number, a: any[]) => id && a.indexOf(id) === i);

    const description = (p.description || p.short_description || "").trim();

    return {
      title: p.name,
      handle: cleanHandle(p.slug) || cleanHandle(p.name),
      description,
      status: ProductStatus.PUBLISHED,
      shipping_profile_id: shippingProfile.id,
      category_ids: catIds,
      images: (p.images || []).map((url: string) => ({ url })),
      metadata: {
        wc_id: p.wc_id,
        permalink: p.permalink,
        origin: "drburgener-live-extract",
        concerns: (p.categories || []).map((c: any) => c.name),
        on_sale: !!p.on_sale,
      },
      options: [{ title: "Format", values: [format] }],
      variants: [
        {
          title: format,
          options: { Format: format },
          prices: [
            { amount: chfAmount, currency_code: "chf" },
            { amount: eurAmount, currency_code: "eur" },
          ],
        },
      ],
      sales_channels: [{ id: salesChannel.id }],
    };
  });

  const { result: created } = await createProductsWorkflow(container).run({
    input: { products: productsInput },
  });
  logger.info(`Created ${created.length} products.`);

  // ---- 5. Inventory levels for every new inventory item ----
  try {
    const { data: invItems } = await query.graph({
      entity: "inventory_item",
      fields: ["id"],
    });
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: invItems.map((item: any) => ({
          location_id: stockLocation.id,
          stocked_quantity: 500,
          inventory_item_id: item.id,
        })),
      },
    });
    logger.info(`Inventory set for ${invItems.length} items.`);
  } catch (e: any) {
    logger.info(`Inventory skipped: ${e.message}`);
  }

  logger.info("=== FULL catalog seed complete ===");
}