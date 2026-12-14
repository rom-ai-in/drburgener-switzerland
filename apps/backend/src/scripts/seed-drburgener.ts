import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createInventoryLevelsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  deleteProductsWorkflow,
} from "@medusajs/medusa/core-flows";
import { PRODUCTS, COLLECTIONS } from "./drburgener-catalog";

// CHF -> EUR indicative rate for the demo price list (brand prices natively in CHF).
const EUR_RATE = 1.07;

function extractFormat(subtitle: string): string {
  const m = subtitle.match(/(\d+\s*(?:ml|g|days|pcs|capsules?))/i);
  return m ? m[1].replace(/\s+/g, " ") : "Signature";
}

export default async function seedDrBurgener({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const storeModule = container.resolve(Modules.STORE);
  const fulfillmentModule = container.resolve(Modules.FULFILLMENT);

  logger.info("=== Dr Burgener Switzerland — catalog seed ===");

  // ---- 1. Resolve existing infrastructure (seeded by initial-data-seed) ----
  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  });
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "name", "supported_currencies"],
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
  const store = stores[0];
  const stockLocation = locations[0];
  const shippingProfile = profiles.find((p) => p.type === "product") ?? profiles[0];

  // ---- 2. Add CHF to the store's supported currencies ----
  try {
    const current = store.supported_currencies ?? [];
    if (!current.some((c: any) => c.currency_code === "chf")) {
      await storeModule.updateStores(store.id, {
        supported_currencies: [
          ...current,
          { currency_code: "chf", is_default: false },
        ],
      } as any);
      logger.info("CHF added to store supported currencies.");
    } else {
      logger.info("CHF already supported by store.");
    }
  } catch (e: any) {
    logger.info(`Store currency update skipped: ${e.message}`);
  }

  // ---- 3. Remove demo / test products for a clean luxury catalog ----
  try {
    const { data: existing } = await query.graph({
      entity: "product",
      fields: ["id", "handle"],
    });
    const ids = existing.map((p: any) => p.id);
    if (ids.length) {
      // Runtime accepts { id: string[] }; the generated input type is narrower, so cast.
      await deleteProductsWorkflow(container).run({ input: { id: ids } as any });
      logger.info(`Removed ${ids.length} existing/demo product(s).`);
    }
  } catch (e: any) {
    logger.info(`Product cleanup skipped: ${e.message}`);
  }

  // ---- 4. Create collection categories ----
  const { result: categories } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: COLLECTIONS.map((c) => ({
        name: c.name,
        is_active: true,
        metadata: { name_fr: c.name_fr, tagline: c.tagline, handle: c.handle },
      })),
    },
  });
  const catByName: Record<string, string> = {};
  categories.forEach((c: any) => (catByName[c.name] = c.id));
  logger.info(`Created ${categories.length} collection categories.`);

  // ---- 5. Create the Dr Burgener products ----
  const productsInput = PRODUCTS.map((p) => {
    const format = extractFormat(p.subtitle);
    const collection = COLLECTIONS.find((c) => c.handle === p.collection);
    return {
      title: p.name,
      handle: p.handle,
      description: p.description,
      status: ProductStatus.PUBLISHED,
      shipping_profile_id: shippingProfile.id,
      category_ids: collection && catByName[collection.name]
        ? [catByName[collection.name]]
        : [],
      images: p.thumbnail ? [{ url: p.thumbnail }] : [],
      metadata: {
        name_fr: p.name_fr,
        description_fr: p.description_fr,
        subtitle: p.subtitle,
        concerns: p.concerns,
        collection_handle: p.collection,
        draft_copy: !!p.draft,
        origin: "drburgener-refactor",
      },
      options: [{ title: "Format", values: [format] }],
      variants: [
        {
          title: format,
          options: { Format: format },
          prices: [
            // catalog prices are stored in minor units (centimes); Medusa expects major units
            { amount: p.price / 100, currency_code: "chf" },
            { amount: Math.round(p.price * EUR_RATE) / 100, currency_code: "eur" },
          ],
        },
      ],
      sales_channels: [{ id: salesChannel.id }],
    };
  });

  const { result: created } = await createProductsWorkflow(container).run({
    input: { products: productsInput },
  });
  logger.info(`Created ${created.length} Dr Burgener products.`);

  // ---- 6. Inventory levels for the new products ----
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

  // ---- 7. Switzerland region + CHF shipping (authentic Swiss checkout) ----
  try {
    const { result: regions } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Switzerland",
            currency_code: "chf",
            countries: ["ch"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    const chRegion = regions[0];

    const fulfillmentSet = await fulfillmentModule.createFulfillmentSets({
      name: "Switzerland delivery",
      type: "shipping",
      service_zones: [
        {
          name: "Switzerland",
          geo_zones: [{ country_code: "ch", type: "country" }],
        },
      ],
    });
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    });

    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Livraison Suisse — offerte",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: fulfillmentSet.service_zones[0].id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Standard",
            description: "Livraison en 2-3 jours ouvrés.",
            code: "standard_ch",
          },
          prices: [{ currency_code: "chf", amount: 0 }],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
      ],
    });
    logger.info(`Switzerland region (${chRegion.currency_code}) + CHF shipping created.`);
  } catch (e: any) {
    logger.info(`Switzerland region skipped: ${e.message}`);
  }

  logger.info("=== Dr Burgener seed complete ===");
}