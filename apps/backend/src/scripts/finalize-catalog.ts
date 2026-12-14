import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createInventoryLevelsWorkflow,
  createShippingOptionsWorkflow,
} from "@medusajs/medusa/core-flows";

const DEMO_HANDLES = ["t-shirt", "sweatshirt", "sweatpants", "shorts", "test-product-zz"];

export default async function finalize({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const productModule = container.resolve(Modules.PRODUCT);

  // ---- A. Draft the demo / test products so the storefront is clean ----
  try {
    const { data: products } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "status"],
    });
    const toDraft = products
      .filter((p: any) => DEMO_HANDLES.includes(p.handle) && p.status !== ProductStatus.DRAFT)
      .map((p: any) => ({ id: p.id, status: ProductStatus.DRAFT }));
    if (toDraft.length) {
      for (const p of toDraft) {
        await productModule.updateProducts(p.id, { status: ProductStatus.DRAFT });
      }
      logger.info(`A. Drafted ${toDraft.length} demo/test product(s).`);
    } else {
      logger.info("A. No demo products to draft.");
    }
  } catch (e: any) {
    logger.info(`A. Draft demo FAILED: ${e.message}`);
  }

  // ---- B. Inventory for items lacking a level (i.e. the Dr Burgener products) ----
  try {
    const { data: locations } = await query.graph({
      entity: "stock_location",
      fields: ["id"],
    });
    const locationId = locations[0].id;

    const { data: allItems } = await query.graph({
      entity: "inventory_item",
      fields: ["id"],
    });
    const { data: levels } = await query.graph({
      entity: "inventory_level",
      fields: ["inventory_item_id"],
    });
    const haveLevel = new Set(levels.map((l: any) => l.inventory_item_id));
    const missing = allItems.filter((i: any) => !haveLevel.has(i.id));

    if (missing.length) {
      await createInventoryLevelsWorkflow(container).run({
        input: {
          inventory_levels: missing.map((i: any) => ({
            location_id: locationId,
            stocked_quantity: 500,
            inventory_item_id: i.id,
          })),
        },
      });
      logger.info(`B. Inventory set for ${missing.length} item(s) (500 each).`);
    } else {
      logger.info("B. All inventory items already have levels.");
    }
  } catch (e: any) {
    logger.info(`B. Inventory FAILED: ${e.message}`);
  }

  // ---- C. Switzerland CHF shipping option ----
  try {
    const { data: sets } = await query.graph({
      entity: "fulfillment_set",
      fields: ["id", "name", "service_zones.id", "service_zones.name"],
    });
    const chSet = sets.find((s: any) => s.name === "Switzerland delivery");
    if (!chSet) {
      logger.info("C. Switzerland fulfillment set not found.");
      return;
    }
    const zoneId = chSet.service_zones?.[0]?.id;
    logger.info(`C. Switzerland set ${chSet.id}, zone=${zoneId}`);

    const { data: locations } = await query.graph({
      entity: "stock_location",
      fields: ["id"],
    });
    const { data: profiles } = await query.graph({
      entity: "shipping_profile",
      fields: ["id", "type"],
    });
    const shippingProfile = profiles.find((p: any) => p.type === "product") ?? profiles[0];

    // Ensure stock location <-> fulfillment set link (ignore if present)
    try {
      await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: locations[0].id },
        [Modules.FULFILLMENT]: { fulfillment_set_id: chSet.id },
      });
      logger.info("C. Linked stock location to Switzerland set.");
    } catch (e: any) {
      logger.info(`C. Link skipped (likely exists): ${e.message}`);
    }

    if (!zoneId) {
      logger.info("C. No service zone id — cannot create shipping option.");
      return;
    }

    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Livraison Suisse — offerte",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: zoneId,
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
    logger.info("C. Switzerland CHF shipping option created.");
  } catch (e: any) {
    logger.info(`C. Switzerland shipping FAILED: ${e.message}`);
  }

  logger.info("=== finalize complete ===");
}