let debounceTimer = null;
let cachedRates = null;
let cachedAt = 0;
let observer = null;
let observedRoot = null;
let reattachObserverTimer = null;
let lastKnownUrl = window.location.href;
let navigationBurstTimerIds = [];
let urlPollTimer = null;
let converterEnabled = true;
let technodomProductPageLateRenderTimer = null;

const CACHE_TTL = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 7000;
const OBSERVER_REATTACH_DELAY_MS = 1000;
const NAVIGATION_BURST_DELAYS_MS = [0, 400, 1200, 2500, 4000];
const URL_POLL_INTERVAL_MS = 500;
const TECHNODOM_PRODUCT_PAGE_LATE_RENDER_MS = 4500;
const BOX_RENDER_VERSION = "2";
const BOX_CLASS = "td-converter-box-v2";
const LEGACY_BOX_CLASS = "td-converter-box";
const ANY_BOX_SELECTOR = `.${BOX_CLASS}, .${LEGACY_BOX_CLASS}`;
const INSTANCE_ID = `td-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const SAVED_PRODUCTS_KEY = "savedProducts";
const PRODUCT_CARD_CLASS_HINT = '[class*="ProductCard"]';
const TECHNODOM_CATALOG_CARD_SELECTOR =
  '.products__item, article.product, .category-product, .product-list__item, [data-testid="category-page-list-item"], [data-testid="product-card"], [class*="ProductList_item"]';
const SHOP_CATALOG_CARD_SELECTOR = ".multisearch-page__product, .bx_catalog_item";
const SULPAK_CATALOG_CARD_SELECTOR = ".product__item.product__item-js, .product__item";
const ISPACE_CATALOG_CARD_SELECTOR = ".search-product, .carousel-product";
const ITMAG_CATALOG_CARD_SELECTOR =
  '.item[data-entity="item"], .catalog-block__info-inner';
const DNS_CATALOG_CARD_SELECTOR = ".catalog-product";
const FORCECOM_CATALOG_CARD_SELECTOR =
  ".catalog-block__info-inner, .catalog-list__item, .catalog-list__info";
const APLTECH_CATALOG_CARD_SELECTOR = ".product__info";
const FLEXCOM_CATALOG_CARD_SELECTOR = ".cs-product-gallery, .cs-product-gallery__item";
const ALTERNATIVE_CARD_CONTAINER_SELECTOR = ".product__price-container";
const ALTERNATIVE_CARD_PRICE_SELECTOR = ".product__current-price";
const TECHNODOM_HOST_RE = /(^|\.)technodom\.kz$/i;
const SHOP_HOST_RE = /(^|\.)shop\.kz$/i;
const SULPAK_HOST_RE = /(^|\.)sulpak\.kz$/i;
const ISPACE_HOST_RE = /(^|\.)ispace\.kz$/i;
const ITMAG_HOST_RE = /(^|\.)itmag\.kz$/i;
const DNS_HOST_RE = /(^|\.)dns-shop\.kz$/i;
const FORCECOM_HOST_RE = /(^|\.)forcecom\.kz$/i;
const APLTECH_HOST_RE = /(^|\.)apltech\.kz$/i;
const FLEXCOM_HOST_RE = /(^|\.)flexcom\.kz$/i;
const PRICE_NODE_SELECTOR = [
  'p[data-testid="product-price"]',
  ".ProductCardPrices_pricesInfo__b58jF",
  ".ProductPricesVariantB_block__hevXI",
  ".product__price-container",
  ".product__current-price",
  ".item_current_price",
  ".current_price",
  ".item-block-price",
  ".product__price",
  ".product__item-price",
  ".product-price_price-value",
  ".search-product_price-value",
  ".product-buy__price",
  ".price__new-val",
  ".app-price",
  ".cs-goods-price__value",
  "[data-qaid='product_price']",
  ".price",
].join(", ");
const TECHNODOM_PRODUCT_TITLE_SELECTORS = [
  'meta[property="og:title"]',
  'h1[data-testid="product-title"]',
  ".ProductHeader h1",
  "[data-testid='product-header'] h1",
  "[class*='ProductHeader'] h1",
  "[class*='PdpHeader'] h1",
  "[class*='ProductPage'] h1",
  'h1[class*="Typography"]',
  ".product__title",
];
const TECHNODOM_CARD_TITLE_SELECTORS = [
  '[data-testid="product-title"]',
  '[class*="ProductCard"] a[title]',
  '[class*="ProductCard"] h2',
  '[class*="ProductCard"] h3',
  "h2",
  "h3",
  "h4",
  "a[title]",
];
const SHOP_PRODUCT_TITLE_SELECTORS = [
  "#pagetitle",
  "h1.bx-title",
  'meta[property="og:title"]',
];
const SHOP_PRODUCT_PRICE_SELECTORS = [
  ".item_current_price",
  ".current_price",
  '[id$="_price"]',
];
const SHOP_CARD_TITLE_SELECTORS = [
  ".product-item-title a",
  ".product-item-title",
  ".bx_catalog_item_title_text",
  ".bx_catalog_item_title a",
  "a[title]",
];
const SULPAK_PRODUCT_TITLE_SELECTORS = [
  "h1.title__xmedium",
  'meta[property="og:title"]',
];
const SULPAK_PRODUCT_PRICE_SELECTORS = [".product__price"];
const SULPAK_CARD_TITLE_SELECTORS = [
  ".product__item-name a",
  ".product__item-name",
  "[data-name]",
  "a[title]",
];
const ISPACE_PRODUCT_TITLE_SELECTORS = [
  "h1.product-page_name",
  'meta[property="og:title"]',
];
const ISPACE_PRODUCT_PRICE_SELECTORS = [".product-price_price-value"];
const ISPACE_CARD_TITLE_SELECTORS = [
  ".entity-card_name[data-title]",
  ".entity-card_name-text",
  ".entity-card_name",
  ".entity-card_image-wrapper[aria-label]",
];
const ITMAG_PRODUCT_TITLE_SELECTORS = [
  "h1.title_section",
  'meta[property="og:title"]',
];
const ITMAG_PRODUCT_PRICE_SELECTORS = [".price", '[id$="_price"]'];
const ITMAG_CARD_TITLE_SELECTORS = [
  ".main__recommended-list-title",
  ".catalog-block__info-title",
  "a[title]",
];
const DNS_PRODUCT_TITLE_SELECTORS = [
  "h1.product-card-top__title",
  "h1.product-card__title",
  "h1",
  'meta[property="og:title"]',
];
const DNS_PRODUCT_PRICE_SELECTORS = [
  ".product-buy:not(.catalog-product__buy) .product-buy__price",
  ".product-buy__price",
];
const DNS_CARD_TITLE_SELECTORS = [
  ".catalog-product__name a",
  ".catalog-product__name",
  ".catalog-product__title a",
  ".catalog-product__title",
  "a[title]",
];
const FORCECOM_PRODUCT_TITLE_SELECTORS = [
  "h1",
  'meta[property="og:title"]',
];
const FORCECOM_PRODUCT_PRICE_SELECTORS = [
  ".catalog-detail__price .price__new-val",
  ".catalog-detail__price meta[itemprop='price']",
];
const FORCECOM_CARD_TITLE_SELECTORS = [
  ".catalog-block__info-title a",
  ".catalog-block__info-title",
  ".catalog-list__info-title a",
  ".catalog-list__info-title",
  ".js-popup-title",
  "a.dark_link",
  "a[itemprop='url']",
  "a[title]",
];
const APLTECH_PRODUCT_TITLE_SELECTORS = [
  "h1",
  ".sp__title",
  ".product__name",
  'meta[property="og:title"]',
];
const APLTECH_PRODUCT_PRICE_SELECTORS = [
  ".sp__cart-block .app-price",
];
const APLTECH_CARD_TITLE_SELECTORS = [
  ".product__name",
  ".product__title",
  "a[title]",
];
const FLEXCOM_PRODUCT_TITLE_SELECTORS = [
  '[data-qaid="product_name"]',
  "h1",
  'meta[property="og:title"]',
];
const FLEXCOM_PRODUCT_PRICE_SELECTORS = [
  ".b-product-cost .b-product-cost__price [data-qaid='product_price']",
];
const FLEXCOM_CARD_TITLE_SELECTORS = [
  ".cs-product-gallery__title",
  ".cs-product-gallery__name",
  ".cs-product-gallery__product-name",
  "a[title]",
  "h2",
  "h3",
];

function ensureConverterVisibilityStyle() {
  const styleId = "td-converter-visibility-style";
  let styleEl = document.getElementById(styleId);

  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = styleId;
    document.documentElement.append(styleEl);
  }

  styleEl.textContent = `
    html[data-td-converter-enabled="false"] ${ANY_BOX_SELECTOR} {
      display: none !important;
    }

    .${LEGACY_BOX_CLASS} {
      display: none !important;
    }

    .${BOX_CLASS}:not([data-render-version="${BOX_RENDER_VERSION}"]) {
      display: none !important;
    }
  `;
}

function syncConverterVisibility() {
  document.documentElement.dataset.tdConverterEnabled = converterEnabled
    ? "true"
    : "false";
}

function isTechnodom() {
  return TECHNODOM_HOST_RE.test(window.location.hostname);
}

function isShopKz() {
  return SHOP_HOST_RE.test(window.location.hostname);
}

function isSulpak() {
  return SULPAK_HOST_RE.test(window.location.hostname);
}

function isISpace() {
  return ISPACE_HOST_RE.test(window.location.hostname);
}

function isItmag() {
  return ITMAG_HOST_RE.test(window.location.hostname);
}

function isDnsShop() {
  return DNS_HOST_RE.test(window.location.hostname);
}

function isForcecom() {
  return FORCECOM_HOST_RE.test(window.location.hostname);
}

function isApltech() {
  return APLTECH_HOST_RE.test(window.location.hostname);
}

function isFlexcom() {
  return FLEXCOM_HOST_RE.test(window.location.hostname);
}

function getStoreName() {
  if (isShopKz()) return "Shop.kz";
  if (isSulpak()) return "Sulpak";
  if (isISpace()) return "iSpace";
  if (isItmag()) return "ITMag";
  if (isDnsShop()) return "DNS Shop";
  if (isForcecom()) return "Forcecom";
  if (isApltech()) return "AplTech";
  if (isFlexcom()) return "Flexcom";
  return "Technodom";
}

function parseKztPrice(priceText) {
  const rawText = String(priceText || "");
  // Promotional cards can contain both the crossed-out and current prices.
  // Use the last explicitly labelled KZT amount (the current price in the
  // supported storefront markup) instead of joining both figures together.
  const labelledPrices = Array.from(
    rawText.matchAll(
      /(?:\d{1,3}(?:[\s\u00a0]\d{3})+|\d+)(?:[,.]\d{1,2})?\s*(?:₸|тг\.?|тенге)/gi
    )
  );
  const nonInstallmentPrices = labelledPrices.filter((match) => {
    const textAfterPrice = rawText.slice((match.index || 0) + match[0].length, (match.index || 0) + match[0].length + 24);
    return !/^(?:\s*\/|\s*за\s+)\s*мес\.?/i.test(textAfterPrice);
  });
  const priceValue =
    nonInstallmentPrices.at(-1)?.[0] || labelledPrices.at(-1)?.[0] || rawText;
  const normalized = priceValue
    .replace(/\s+/g, "")
    .replace(/[^\d,.-]/g, "");

  if (!normalized) return 0;

  const decimalMatch = normalized.match(/([.,])(\d{2})$/);
  const integerPart = decimalMatch
    ? normalized.slice(0, decimalMatch.index)
    : normalized;

  return Number(integerPart.replace(/[^\d-]/g, ""));
}

function formatPrice(value) {
  return Number(value || 0)
    .toLocaleString("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .replace(/\s/g, "&nbsp;");
}

function sanitizeText(text) {
  return (text || "").replace(/\s+/g, " ").trim();
}

function cleanTechnodomTitle(text) {
  return sanitizeText(String(text || "").replace(/\s*\|\s*Technodom.*$/i, ""));
}

function normalizeTitle(title) {
  return sanitizeText(title).toLocaleLowerCase("ru-RU");
}

function normalizeColor(title) {
  const normalized = normalizeTitle(title);
  const colorMap = [
    ["starlight", "starlight"],
    ["серый космос", "spacegray"],
    ["space gray", "spacegray"],
    ["spacegrey", "spacegray"],
    ["midnight", "midnight"],
    ["темная ночь", "midnight"],
    ["тёмная ночь", "midnight"],
    ["sky blue", "skyblue"],
    ["небесно-голубой", "skyblue"],
    ["silver", "silver"],
  ];

  for (const [needle, value] of colorMap) {
    if (normalized.includes(needle)) return value;
  }

  return "";
}

function buildComparisonKey(title) {
  const normalized = normalizeTitle(title)
    .replace(/[\(\)\[\],.:;|/\\]+/g, " ")
    .replace(/\b(sn|s\/n|серия|модель|model)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const codeMatches = normalized.match(/[a-z0-9]{4,}/gi) || [];
  const priorityCodes = codeMatches.filter((token) => /\d/.test(token));

  if (priorityCodes.length) {
    return priorityCodes.slice(0, 4).join("|");
  }

  return normalized;
}

function extractMatch(title, regex) {
  return normalizeTitle(title).match(regex)?.[1] || "";
}

function buildMatchProfile(title) {
  const normalized = normalizeTitle(title);
  const skuMatches = Array.from(
    new Set(
      (normalized.match(/[a-z]{1,5}\d[a-z0-9/-]{2,}/gi) || []).map((value) =>
        value.replace(/\//g, "")
      )
    )
  );

  const modelMatches = Array.from(
    new Set(normalized.match(/\ba\d{4}\b/gi) || [])
  );

  return {
    family: normalized.includes("macbook air") ? "macbook air" : "",
    chip: extractMatch(normalized, /\b(m1|m2|m3|m4)\b/i),
    ram: extractMatch(normalized, /\b(8|16|24|32|36)\s*(?:gb|гб)\b/i),
    storage: extractMatch(normalized, /\b(128|256|512|1024|1)\s*(?:ssd|gb|гб|tb|тб)\b/i),
    size:
      extractMatch(normalized, /\b(13(?:[.,]\d)?|15(?:[.,]\d)?)[" ]/i) ||
      extractMatch(normalized, /\b(13(?:[.,]\d)?|15(?:[.,]\d)?)\b/i),
    color: normalizeColor(normalized),
    skuMatches,
    modelMatches,
  };
}

function getTextFromSelectors(root, selectors) {
  for (const selector of selectors) {
    const node = root.querySelector(selector);
    if (!node) continue;

    const value =
      node.tagName === "META"
        ? node.getAttribute("content") || node.getAttribute("href")
        : node.textContent ||
          node.getAttribute("title") ||
          node.getAttribute("data-name") ||
          node.getAttribute("data-title") ||
          node.getAttribute("aria-label") ||
          node.getAttribute("href");
    const text = sanitizeText(value);
    if (text) return text;
  }

  return "";
}

function isGenericTechnodomTitle(title) {
  const normalized = normalizeTitle(title);
  return !normalized || normalized === "поиск" || normalized === "search";
}

function getTechnodomProductTitle() {
  for (const selector of TECHNODOM_PRODUCT_TITLE_SELECTORS) {
    const node = document.querySelector(selector);
    if (!node) continue;

    const rawValue =
      node.tagName === "META"
        ? node.getAttribute("content")
        : node.textContent || node.getAttribute("title");
    const title = cleanTechnodomTitle(rawValue);
    if (isGenericTechnodomTitle(title)) continue;
    return title;
  }

  const fallbackTitle = cleanTechnodomTitle(document.title);
  return isGenericTechnodomTitle(fallbackTitle)
    ? "Товар без названия"
    : fallbackTitle;
}

function cleanupConvertedPrices() {
  document.querySelectorAll(ANY_BOX_SELECTOR).forEach((node) => node.remove());
  document
    .querySelectorAll("[data-converted-key], [data-last-conversion-key]")
    .forEach((node) => {
      delete node.dataset.convertedKey;
      delete node.dataset.lastConversionKey;
    });
}

function isExpectedConverterBox(box) {
  if (!box?.classList?.contains(BOX_CLASS)) return false;

  return (
    box.dataset.renderVersion === BOX_RENDER_VERSION &&
    box.dataset.ownerId === INSTANCE_ID &&
    Boolean(box.querySelector(".td-converter-box__label")) &&
    Boolean(box.querySelector(".td-save-product-button")) &&
    Boolean(box.querySelector(".td-converter-box__status"))
  );
}

function cleanupUnexpectedConverterBoxes(scope = document) {
  const root = scope instanceof Element || scope instanceof Document ? scope : document;
  root.querySelectorAll(ANY_BOX_SELECTOR).forEach((box) => {
    if (!isExpectedConverterBox(box)) {
      box.remove();
    }
  });
}

function findCardContainer(node) {
  return (
    node.closest(SHOP_CATALOG_CARD_SELECTOR) ||
    node.closest(SULPAK_CATALOG_CARD_SELECTOR) ||
    node.closest(ISPACE_CATALOG_CARD_SELECTOR) ||
    node.closest(ITMAG_CATALOG_CARD_SELECTOR) ||
    node.closest(DNS_CATALOG_CARD_SELECTOR) ||
    node.closest(FORCECOM_CATALOG_CARD_SELECTOR) ||
    node.closest(APLTECH_CATALOG_CARD_SELECTOR) ||
    node.closest(FLEXCOM_CATALOG_CARD_SELECTOR) ||
    node.closest('[data-testid="product-card"]') ||
    node.closest('[data-testid="category-page-list-item"]') ||
    node.closest(".ProductItem_itemLink__cud7j") ||
    node.closest('[class*="ProductItem_itemLink"]') ||
    node.closest('[class*="ProductCardV_card"]') ||
    node.closest(TECHNODOM_CATALOG_CARD_SELECTOR) ||
    node.closest('[class*="ProductCard"]') ||
    node.closest("article") ||
    node.closest("li") ||
    node.parentElement
  );
}

function getSavedProducts() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ [SAVED_PRODUCTS_KEY]: [] }, (result) => {
      resolve(Array.isArray(result[SAVED_PRODUCTS_KEY]) ? result[SAVED_PRODUCTS_KEY] : []);
    });
  });
}

function setSavedProducts(items) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [SAVED_PRODUCTS_KEY]: items }, resolve);
  });
}

async function saveProductForComparison(product) {
  const cleanTitle = sanitizeText(product.title) || "Товар без названия";
  const items = await getSavedProducts();
  const nextItem = {
    id: product.id,
    title: cleanTitle,
    titleKey: normalizeTitle(cleanTitle),
    compareKey: buildComparisonKey(cleanTitle),
    profile: buildMatchProfile(cleanTitle),
    store: getStoreName(),
    productUrl: product.productUrl,
    prices: product.prices,
    savedAt: new Date().toISOString(),
  };

  const existingIndex = items.findIndex(
    (item) => item.store === nextItem.store && item.productUrl === nextItem.productUrl
  );

  if (existingIndex >= 0) {
    items[existingIndex] = nextItem;
  } else {
    items.push(nextItem);
  }

  await setSavedProducts(items);
}

function isInsideTechnodomCatalogCard(node) {
  return Boolean(node?.closest?.(TECHNODOM_CATALOG_CARD_SELECTOR));
}

function isInsideSulpakCatalogCard(node) {
  return Boolean(node?.closest?.(SULPAK_CATALOG_CARD_SELECTOR));
}

function isInsideShopCatalogCard(node) {
  return Boolean(node?.closest?.(SHOP_CATALOG_CARD_SELECTOR));
}

function isInsideISpaceCatalogCard(node) {
  return Boolean(node?.closest?.(ISPACE_CATALOG_CARD_SELECTOR));
}

function isInsideItmagCatalogCard(node) {
  return Boolean(node?.closest?.(ITMAG_CATALOG_CARD_SELECTOR));
}

function isInsideDnsCatalogCard(node) {
  return Boolean(node?.closest?.(".catalog-product__buy"));
}

function isInsideForcecomCatalogCard(node) {
  return Boolean(
    node?.closest?.(".catalog-block__info-inner, .catalog-list__info-bottom")
  );
}

function isInsideApltechCatalogCard(node) {
  return Boolean(node?.closest?.(APLTECH_CATALOG_CARD_SELECTOR));
}

function isInsideFlexcomCatalogCard(node) {
  return Boolean(node?.closest?.(".cs-product-gallery__price"));
}

function getTechnodomProductPageTarget() {
  const productPriceCandidates = Array.from(
    document.querySelectorAll('p[data-testid="product-price"]')
  ).filter(
    (node) =>
      !node.closest(PRODUCT_CARD_CLASS_HINT) &&
      !isInsideTechnodomCatalogCard(node)
  );

  if (productPriceCandidates[0]) {
    const priceEl = productPriceCandidates[0];
    const priceBlock =
      priceEl.closest(".ProductPricesVariantB_block__hevXI") ||
      priceEl.parentElement;
    return {
      priceEl,
      priceBlock,
      renderAnchor: priceBlock,
    };
  }

  const alternativePriceEl = Array.from(
    document.querySelectorAll(
      `${ALTERNATIVE_CARD_CONTAINER_SELECTOR} ${ALTERNATIVE_CARD_PRICE_SELECTOR}`
    )
  ).find((node) => {
    const container = node.closest(ALTERNATIVE_CARD_CONTAINER_SELECTOR);
    return (
      !container?.closest(PRODUCT_CARD_CLASS_HINT) &&
      !isInsideTechnodomCatalogCard(container)
    );
  });

  if (alternativePriceEl) {
    const priceBlock =
      alternativePriceEl.closest(ALTERNATIVE_CARD_CONTAINER_SELECTOR) ||
      alternativePriceEl.parentElement;
    return {
      priceEl: alternativePriceEl,
      priceBlock,
      renderAnchor: priceBlock,
    };
  }

  const fallbackPriceEl = document.querySelector(
    ".ProductPricesVariantB_block__hevXI p.Typography.Typography__Heading.Typography__Heading_H1"
  );

  const priceBlock =
    fallbackPriceEl?.closest(".ProductPricesVariantB_block__hevXI") ||
    fallbackPriceEl?.parentElement;

  return {
    priceEl: fallbackPriceEl,
    priceBlock,
    renderAnchor: priceBlock,
  };
}

function getSimpleProductPageTarget(selectors) {
  const priceEl = selectors.map((selector) => document.querySelector(selector)).find(Boolean);
  const priceBlock = priceEl?.parentElement || priceEl;

  return {
    priceEl,
    priceBlock,
    renderAnchor: priceBlock,
  };
}

function getFilteredProductPageTarget(selectors, isInsideCatalogCard) {
  const priceEl = selectors
    .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
    .find((node) => !isInsideCatalogCard(node));
  const priceBlock = priceEl?.parentElement || priceEl;

  return {
    priceEl,
    priceBlock,
    renderAnchor: priceBlock,
  };
}

function getDnsProductPageTarget() {
  const priceEl = DNS_PRODUCT_PRICE_SELECTORS
    .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
    .find((node) => !isInsideDnsCatalogCard(node));
  const priceBlock = priceEl?.closest(".product-buy") || priceEl?.parentElement || priceEl;

  return {
    priceEl,
    priceBlock,
    renderAnchor: priceBlock,
  };
}

function getPriceText(priceNode) {
  return priceNode?.matches?.("meta[itemprop='price']")
    ? priceNode.getAttribute("content")
    : priceNode?.textContent;
}

function getFlexcomProductPagePrice() {
  return parseKztPrice(
    document.querySelector("[data-qaid='product_price']")?.textContent
  );
}

function getProductPageTarget() {
  if (isShopKz()) {
    return getFilteredProductPageTarget(SHOP_PRODUCT_PRICE_SELECTORS, isInsideShopCatalogCard);
  }
  if (isSulpak()) {
    return getFilteredProductPageTarget(SULPAK_PRODUCT_PRICE_SELECTORS, isInsideSulpakCatalogCard);
  }
  if (isISpace()) {
    return getFilteredProductPageTarget(ISPACE_PRODUCT_PRICE_SELECTORS, isInsideISpaceCatalogCard);
  }
  if (isItmag()) {
    return getFilteredProductPageTarget(ITMAG_PRODUCT_PRICE_SELECTORS, isInsideItmagCatalogCard);
  }
  if (isDnsShop()) {
    return getDnsProductPageTarget();
  }
  if (isForcecom()) {
    return getFilteredProductPageTarget(
      FORCECOM_PRODUCT_PRICE_SELECTORS,
      isInsideForcecomCatalogCard
    );
  }
  if (isApltech()) {
    return getFilteredProductPageTarget(
      APLTECH_PRODUCT_PRICE_SELECTORS,
      isInsideApltechCatalogCard
    );
  }
  if (isFlexcom()) {
    return getFilteredProductPageTarget(
      FLEXCOM_PRODUCT_PRICE_SELECTORS,
      isInsideFlexcomCatalogCard
    );
  }
  return getTechnodomProductPageTarget();
}

function getProductPageTitle() {
  if (isShopKz()) {
    return (
      getTextFromSelectors(document, SHOP_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isSulpak()) {
    return (
      getTextFromSelectors(document, SULPAK_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isISpace()) {
    return (
      getTextFromSelectors(document, ISPACE_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isItmag()) {
    return (
      getTextFromSelectors(document, ITMAG_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isDnsShop()) {
    return (
      getTextFromSelectors(document, DNS_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isForcecom()) {
    return (
      getTextFromSelectors(document, FORCECOM_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isApltech()) {
    return (
      getTextFromSelectors(document, APLTECH_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  if (isFlexcom()) {
    return (
      getTextFromSelectors(document, FLEXCOM_PRODUCT_TITLE_SELECTORS) ||
      sanitizeText(document.title.replace(/\s*\|.*$/, "")) ||
      "Товар без названия"
    );
  }

  return (
    getTechnodomProductTitle() ||
    "Товар без названия"
  );
}

function isInsideSupportedCatalogCard(node) {
  return (
    isInsideTechnodomCatalogCard(node) ||
    isInsideShopCatalogCard(node) ||
    isInsideSulpakCatalogCard(node) ||
    isInsideISpaceCatalogCard(node) ||
    isInsideItmagCatalogCard(node) ||
    isInsideDnsCatalogCard(node) ||
    isInsideForcecomCatalogCard(node) ||
    isInsideApltechCatalogCard(node) ||
    isInsideFlexcomCatalogCard(node)
  );
}

function getJsonAttribute(node, attributeName) {
  try {
    return JSON.parse(node?.getAttribute?.(attributeName) || "{}");
  } catch (_err) {
    return {};
  }
}

function getCatalogProductTitle(priceBlock) {
  const card = findCardContainer(priceBlock);
  if (!card) return "Товар без названия";

  if (isShopKz()) {
    const shopProduct = getJsonAttribute(card, "data-product");
    const dataProductName = sanitizeText(shopProduct.name || shopProduct.item_name);
    if (dataProductName) return dataProductName;

    const shopTitle = getTextFromSelectors(card, SHOP_CARD_TITLE_SELECTORS);
    if (shopTitle) return shopTitle;
  }

  if (isSulpak()) {
    const dataName = sanitizeText(card.getAttribute("data-name"));
    if (dataName) return dataName;

    const sulpakTitle = getTextFromSelectors(card, SULPAK_CARD_TITLE_SELECTORS);
    if (sulpakTitle) return sulpakTitle;
  }

  if (isISpace()) {
    const ispaceTitle = getTextFromSelectors(card, ISPACE_CARD_TITLE_SELECTORS)
      .replace(/^go to\s+/i, "");
    if (sanitizeText(ispaceTitle)) return sanitizeText(ispaceTitle);
  }

  if (isItmag()) {
    const itmagTitle = getTextFromSelectors(card, ITMAG_CARD_TITLE_SELECTORS)
      .replace(/^картинка\s+/i, "")
      .replace(/\s+магазин\s+itmag\.kz$/i, "");
    if (sanitizeText(itmagTitle)) return sanitizeText(itmagTitle);
  }

  if (isDnsShop()) {
    const dnsTitle = getTextFromSelectors(card, DNS_CARD_TITLE_SELECTORS);
    if (dnsTitle) return dnsTitle;
  }

  if (isForcecom()) {
    const forcecomTitle = getTextFromSelectors(card, FORCECOM_CARD_TITLE_SELECTORS);
    if (forcecomTitle) return forcecomTitle;
  }

  if (isApltech()) {
    const apltechTitle = getTextFromSelectors(card, APLTECH_CARD_TITLE_SELECTORS);
    if (apltechTitle) return apltechTitle;
  }

  if (isFlexcom()) {
    const flexcomTitle = getTextFromSelectors(card, FLEXCOM_CARD_TITLE_SELECTORS);
    if (flexcomTitle) return flexcomTitle;
  }

  const explicitTitle = getTextFromSelectors(card, TECHNODOM_CARD_TITLE_SELECTORS);
  if (explicitTitle) return explicitTitle;

  const linkedTitle = sanitizeText(
    card.querySelector("a")?.getAttribute("title") ||
      card.querySelector("a")?.textContent
  );

  return linkedTitle || "Товар без названия";
}

function getProductUrl(sourceNode) {
  if (!isTechnodom() && !isInsideSupportedCatalogCard(sourceNode)) {
    const canonicalHref = document.querySelector('link[rel="canonical"]')?.href;
    return canonicalHref || window.location.href;
  }

  const card = findCardContainer(sourceNode);
  const link =
    card?.querySelector(".product-item-title a[href]") ||
    card?.querySelector(".product__item-name a[href]") ||
    card?.querySelector(".product__item-images[href]") ||
    card?.querySelector(".entity-card_name[href]") ||
    card?.querySelector(".entity-card_image-wrapper[href]") ||
    card?.querySelector(".main__recommended-list-title[href]") ||
    card?.querySelector(".icon a[href]") ||
    card?.querySelector(".catalog-product__name a[href]") ||
    card?.querySelector(".catalog-product__title a[href]") ||
    card?.querySelector(".catalog-block__info-title a[href]") ||
    card?.querySelector(".catalog-list__info-title a[href]") ||
    card?.querySelector(".js-popup-title[href]") ||
    card?.querySelector("link[itemprop='url']") ||
    card?.querySelector(".product__title a[href]") ||
    card?.querySelector(".product__name a[href]") ||
    card?.querySelector(".cs-product-gallery__title a[href]") ||
    card?.querySelector(".cs-product-gallery__name a[href]") ||
    card?.querySelector("a[href]") ||
    document.querySelector('link[rel="canonical"]');
  const href = link?.getAttribute("href") || link?.href || window.location.href;

  try {
    return new URL(href, window.location.origin).toString();
  } catch (_err) {
    return window.location.href;
  }
}

async function getRates() {
  const now = Date.now();

  if (cachedRates && now - cachedAt < CACHE_TTL) {
    return cachedRates;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch("https://open.er-api.com/v6/latest/KZT", {
      signal: controller.signal,
    });
    const data = await response.json();
    const usd = data?.rates?.USD;
    const rub = data?.rates?.RUB;
    const isValid = data?.result === "success" && Number(usd) && Number(rub);

    if (!isValid) return cachedRates;

    cachedRates = data.rates;
    cachedAt = now;
    return cachedRates;
  } catch (_err) {
    return cachedRates;
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildProductRecord(title, kzt, rates, sourceNode) {
  const productUrl = getProductUrl(sourceNode);

  return {
    id: `${getStoreName()}:${productUrl}`,
    title,
    productUrl,
    prices: {
      kzt,
      usd: Number((kzt * rates.USD).toFixed(2)),
      rub: Number((kzt * rates.RUB).toFixed(2)),
    },
  };
}

function setBoxData(box, product) {
  box.dataset.productId = product.id;
  box.dataset.productTitle = product.title;
  box.dataset.productUrl = product.productUrl;
  box.dataset.priceKzt = String(product.prices.kzt);
  box.dataset.priceUsd = String(product.prices.usd);
  box.dataset.priceRub = String(product.prices.rub);
}

function renderBoxContent(box, product, compact = false) {
  const label = compact
    ? '<span class="td-converter-box__label">Для сравнения</span>'
    : '<span class="td-converter-box__label">Для сравнения</span>';
  box.dataset.renderVersion = BOX_RENDER_VERSION;
  box.dataset.ownerId = INSTANCE_ID;
  box.innerHTML = `
    ${label}
    <div class="td-converter-box__prices">
      <div>💵 ${formatPrice(product.prices.usd)}&nbsp;USD</div>
      <div>₽ ${formatPrice(product.prices.rub)}&nbsp;RUB</div>
    </div>
    <button class="td-save-product-button" type="button">Добавить в сравнение</button>
    <p class="td-converter-box__status" aria-live="polite"></p>
  `;
}

function upsertBoxAfter(targetNode, className, product, compact = false) {
  cleanupUnexpectedConverterBoxes(document);

  const adjacentBox = targetNode.nextElementSibling;
  const existingBox =
    adjacentBox?.classList.contains(BOX_CLASS)
      ? adjacentBox
      : null;

  if (existingBox && !isExpectedConverterBox(existingBox)) {
    existingBox.remove();
  }

  const box =
    existingBox && isExpectedConverterBox(existingBox)
      ? existingBox
      : document.createElement("div");
  box.className = `${BOX_CLASS} ${className}`.trim();
  setBoxData(box, product);
  renderBoxContent(box, product, compact);

  if (!box.isConnected) {
    targetNode.after(box);
  }
}

function upsertBoxInside(targetNode, className, product, compact = false) {
  cleanupUnexpectedConverterBoxes(document);

  const existingBox = Array.from(targetNode.children).find((child) =>
    child.classList?.contains(BOX_CLASS)
  );

  if (existingBox && !isExpectedConverterBox(existingBox)) {
    existingBox.remove();
  }

  const box =
    existingBox && isExpectedConverterBox(existingBox)
      ? existingBox
      : document.createElement("div");
  box.className = `${BOX_CLASS} ${className}`.trim();
  setBoxData(box, product);
  renderBoxContent(box, product, compact);

  if (!box.isConnected) {
    targetNode.append(box);
  }
}

function hasMatchingProductTitle(box, expectedTitle) {
  if (!box) return false;

  const currentTitle = sanitizeText(box.dataset.productTitle);
  const nextTitle = sanitizeText(expectedTitle);

  return currentTitle === nextTitle;
}

async function convertProductPagePrice() {
  const { priceEl, priceBlock, renderAnchor } = getProductPageTarget();
  if (!priceBlock || !priceEl || !renderAnchor) return;

  const kzt = parseKztPrice(getPriceText(priceEl));
  if (!kzt) return;

  const rates = await getRates();
  if (!rates) return;

  const product = buildProductRecord(getProductPageTitle(), kzt, rates, priceBlock);
  const conversionKey = `${kzt}|${cachedAt}`;
  const existingBox = renderAnchor.nextElementSibling;
  if (
    priceEl.dataset.lastConversionKey === conversionKey &&
    isExpectedConverterBox(existingBox) &&
    hasMatchingProductTitle(existingBox, product.title)
  ) {
    return;
  }
  priceEl.dataset.lastConversionKey = conversionKey;

  upsertBoxAfter(renderAnchor, "Typography__L Typography__L_Bold", product);
}

function getTechnodomCatalogPriceBlocks() {
  const priceBlocks = Array.from(
    document.querySelectorAll('p[data-testid="product-price"]')
  )
    .map(
      (priceEl) =>
        priceEl.closest('[class*="ProductCardPrices_pricesInfo"]') ||
        priceEl.parentElement
    )
    .filter(Boolean);

  Array.from(document.querySelectorAll(ALTERNATIVE_CARD_CONTAINER_SELECTOR))
    .filter((block) => block.querySelector(ALTERNATIVE_CARD_PRICE_SELECTOR))
    .forEach((block) => {
      if (
        !priceBlocks.includes(block) &&
        isInsideTechnodomCatalogCard(block)
      ) {
        priceBlocks.push(block);
      }
    });

  if (!priceBlocks.length) {
    document
      .querySelectorAll(".ProductCardPrices_pricesInfo__b58jF")
      .forEach((block) => priceBlocks.push(block));
  }

  return priceBlocks;
}

async function convertTechnodomCatalogPrices() {
  if (!isTechnodom()) return;

  const priceBlocks = getTechnodomCatalogPriceBlocks();
  if (!priceBlocks.length) return;

  const rates = await getRates();
  if (!rates) return;

  priceBlocks.forEach((block) => {
    const priceEl =
      block.querySelector('p[data-testid="product-price"]') ||
      block.querySelector(ALTERNATIVE_CARD_PRICE_SELECTOR) ||
      block.querySelector("p");
    if (!priceEl) return;

    const kzt = parseKztPrice(priceEl.textContent);
    if (!kzt) return;

    const product = buildProductRecord(
      getCatalogProductTitle(block),
      kzt,
      rates,
      block
    );
    const conversionKey = `${kzt}|${cachedAt}`;
    const existingBox = block.nextElementSibling;
    if (
      block.dataset.convertedKey === conversionKey &&
      isExpectedConverterBox(existingBox) &&
      hasMatchingProductTitle(existingBox, product.title)
    ) {
      return;
    }
    block.dataset.convertedKey = conversionKey;

    upsertBoxAfter(
      block,
      "Typography__XS Typography__XS_Regular td-converter-box--compact",
      product,
      true
    );
  });
}

function getSulpakCatalogPriceBlocks() {
  return Array.from(document.querySelectorAll(SULPAK_CATALOG_CARD_SELECTOR))
    .map((card) => card.querySelector(".product__item-price"))
    .filter(Boolean);
}

function getShopCatalogPriceBlocks() {
  return Array.from(document.querySelectorAll(SHOP_CATALOG_CARD_SELECTOR))
    .map(
      (card) =>
        card.querySelector(".bx_catalog_item_price") ||
        card.querySelector(".item-block-price") ||
        card.querySelector(".price-box .item-price")
    )
    .filter(Boolean);
}

function getISpaceCatalogPriceBlocks() {
  return Array.from(document.querySelectorAll(ISPACE_CATALOG_CARD_SELECTOR))
    .map(
      (card) =>
        card.querySelector(".search-product_price") ||
        card.querySelector(".search-product_price-value") ||
        card.querySelector(".carousel-product_price-wrapper")
    )
    .filter(Boolean);
}

function getItmagCatalogPriceBlocks() {
  return Array.from(document.querySelectorAll(ITMAG_CATALOG_CARD_SELECTOR))
    .map(
      (card) =>
        card.querySelector('[data-entity="price-block"]') ||
        card.querySelector(".price") ||
        card.querySelector(".js-popup-price")
    )
    .filter(Boolean);
}

function getForcecomCatalogPriceBlocks() {
  return Array.from(
    document.querySelectorAll(
      ".catalog-block__info-inner .js-popup-price, .catalog-list__info-bottom .js-popup-price"
    )
  ).filter((block) => block.querySelector(".price__new-val, meta[itemprop='price']"));
}

function getApltechCatalogPriceBlocks() {
  return Array.from(
    document.querySelectorAll(".product__info .product__price-container")
  ).filter((block) => block.querySelector(".app-price"));
}

function getFlexcomCatalogPriceBlocks() {
  return Array.from(
    document.querySelectorAll(
      ".cs-goods-price.cs-product-gallery__price .cs-goods-price__value"
    )
  );
}

function getDnsCatalogPriceBlocks() {
  return Array.from(document.querySelectorAll(".catalog-product__buy"))
    .filter((block) => block.querySelector(".product-buy__price"));
}

function markCatalogCardExpanded(sourceNode) {
  const card = findCardContainer(sourceNode);
  if (card && isInsideSupportedCatalogCard(sourceNode)) {
    card.classList.add("td-converter-card-expanded");
  }
}

async function convertCatalogPriceBlocks(priceBlocks, className, placement = "after") {
  if (!priceBlocks.length) return;

  const rates = await getRates();
  if (!rates) return;

  priceBlocks.forEach((block) => {
    const priceEl =
      block.querySelector(".price__new-val") ||
      block.querySelector(".item_current_price") ||
      block.querySelector(".current_price") ||
      block.querySelector(".app-price") ||
      block.querySelector(".cs-goods-price__value") ||
      block.querySelector(".carousel-product_price-value") ||
      block.querySelector("meta[itemprop='price']") ||
      block;
    const kzt = parseKztPrice(getPriceText(priceEl));
    if (!kzt) return;

    const product = buildProductRecord(
      getCatalogProductTitle(block),
      kzt,
      rates,
      block
    );
    const conversionKey = `${kzt}|${cachedAt}`;
    const adjacentBox = block.nextElementSibling;
    const existingBox =
      placement === "inside"
        ? Array.from(block.children).find((child) =>
            child.classList?.contains(BOX_CLASS)
          )
        : adjacentBox;

    // Shop.kz used to render the block next to the price container. Remove it
    // before rendering inside the container, otherwise extension updates leave
    // an obsolete duplicate in the parent card grid.
    if (
      placement === "inside" &&
      adjacentBox?.classList?.contains(BOX_CLASS)
    ) {
      adjacentBox.remove();
    }

    if (
      block.dataset.convertedKey === conversionKey &&
      isExpectedConverterBox(existingBox) &&
      hasMatchingProductTitle(existingBox, product.title)
    ) {
      return;
    }
    block.dataset.convertedKey = conversionKey;
    markCatalogCardExpanded(block);

    if (placement === "inside") {
      upsertBoxInside(block, className, product, true);
    } else {
      upsertBoxAfter(block, className, product, true);
    }
  });
}

async function convertShopCatalogPrices() {
  if (!isShopKz()) return;

  await convertCatalogPriceBlocks(
    getShopCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--shop-catalog",
    "inside"
  );
}

async function convertSulpakCatalogPrices() {
  if (!isSulpak()) return;

  await convertCatalogPriceBlocks(
    getSulpakCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--sulpak-catalog"
  );
}

async function convertISpaceCatalogPrices() {
  if (!isISpace()) return;

  await convertCatalogPriceBlocks(
    getISpaceCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--ispace-catalog"
  );
}

async function convertItmagCatalogPrices() {
  if (!isItmag()) return;

  await convertCatalogPriceBlocks(
    getItmagCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--itmag-catalog"
  );
}

async function convertForcecomCatalogPrices() {
  if (!isForcecom()) return;

  await convertCatalogPriceBlocks(
    getForcecomCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--forcecom-catalog"
  );
}

async function convertApltechCatalogPrices() {
  if (!isApltech()) return;

  await convertCatalogPriceBlocks(
    getApltechCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--apltech-catalog"
  );
}

async function convertFlexcomCatalogPrices() {
  if (!isFlexcom()) return;

  await convertCatalogPriceBlocks(
    getFlexcomCatalogPriceBlocks(),
    "td-converter-box--compact td-converter-box--flexcom-catalog"
  );
}

async function convertDnsCatalogPrices() {
  if (!isDnsShop()) return;

  const priceBlocks = getDnsCatalogPriceBlocks();
  if (!priceBlocks.length) return;

  const rates = await getRates();
  if (!rates) return;

  priceBlocks.forEach((block) => {
    const priceEl = block.querySelector(".product-buy__price");
    const kzt = parseKztPrice(priceEl?.textContent);
    if (!kzt) return;

    const product = buildProductRecord(
      getCatalogProductTitle(block),
      kzt,
      rates,
      block
    );
    const conversionKey = `${kzt}|${cachedAt}`;
    const existingBox = Array.from(block.children).find((child) =>
      child.classList?.contains(BOX_CLASS)
    );
    if (
      block.dataset.convertedKey === conversionKey &&
      isExpectedConverterBox(existingBox) &&
      hasMatchingProductTitle(existingBox, product.title)
    ) {
      return;
    }
    block.dataset.convertedKey = conversionKey;
    markCatalogCardExpanded(block);
    block.classList.add("td-converter-dns-buy-expanded");

    upsertBoxInside(
      block,
      "td-converter-box--compact td-converter-box--dns-catalog",
      product,
      true
    );
  });
}

function setSaveStatus(box, message, saved = false) {
  const statusEl = box.querySelector(".td-converter-box__status");
  const button = box.querySelector(".td-save-product-button");

  if (statusEl) {
    statusEl.textContent = message;
  }

  if (button && saved) {
    button.textContent = "Сохранено";
    button.disabled = true;
  }
}

function getBoxSourceNode(box) {
  return box.previousElementSibling || box.parentElement || document.body;
}

function resolveCurrentProductTitle(box) {
  const sourceNode = getBoxSourceNode(box);
  const card = findCardContainer(sourceNode);
  const hasCatalogTitle = Boolean(card?.querySelector?.('[data-testid="product-title"]'));

  if (isTechnodom() && (isInsideTechnodomCatalogCard(sourceNode) || hasCatalogTitle)) {
    return getCatalogProductTitle(sourceNode);
  }

  if (
    (isShopKz() ||
      isSulpak() ||
      isISpace() ||
      isItmag() ||
      isDnsShop() ||
      isForcecom() ||
      isApltech() ||
      isFlexcom()) &&
    isInsideSupportedCatalogCard(sourceNode)
  ) {
    return getCatalogProductTitle(sourceNode);
  }

  return getProductPageTitle();
}

function resolveCurrentProductUrl(box) {
  return getProductUrl(getBoxSourceNode(box));
}

async function handleSaveButtonClick(button) {
  const box = button.closest(`.${BOX_CLASS}`);
  if (!box) return;

  const resolvedTitle = sanitizeText(resolveCurrentProductTitle(box));
  const title = resolvedTitle || sanitizeText(box.dataset.productTitle);
  const productUrl = resolveCurrentProductUrl(box) || box.dataset.productUrl || window.location.href;
  const kzt = isFlexcom()
    ? getFlexcomProductPagePrice() || Number(box.dataset.priceKzt)
    : Number(box.dataset.priceKzt);
  const usd = Number(box.dataset.priceUsd);
  const rub = Number(box.dataset.priceRub);

  if (!title || !kzt) {
    setSaveStatus(box, "Не получилось определить товар для сохранения.");
    return;
  }

  button.disabled = true;
  setSaveStatus(box, "Сохраняю...");

  try {
    box.dataset.productTitle = title;
    box.dataset.productUrl = productUrl;
    box.dataset.productId = `${getStoreName()}:${productUrl}`;

    await saveProductForComparison({
      id: box.dataset.productId || `${getStoreName()}:${productUrl}`,
      title,
      productUrl,
      prices: { kzt, usd, rub },
    });
    setSaveStatus(box, "Товар добавлен в список сравнения.", true);
  } catch (_err) {
    button.disabled = false;
    setSaveStatus(box, "Не удалось сохранить товар. Попробуйте ещё раз.");
  }
}

function scheduleConversion() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    if (!converterEnabled) {
      cleanupConvertedPrices();
      return;
    }

    convertProductPagePrice();
    convertTechnodomCatalogPrices();
    convertShopCatalogPrices();
    convertSulpakCatalogPrices();
    convertISpaceCatalogPrices();
    convertItmagCatalogPrices();
    convertDnsCatalogPrices();
    convertForcecomCatalogPrices();
    convertApltechCatalogPrices();
    convertFlexcomCatalogPrices();
  }, 300);
}

function mutationContainsPriceNode(mutation) {
  if (mutation.type === "characterData") {
    const parent = mutation.target?.parentElement;
    if (parent?.closest?.(ANY_BOX_SELECTOR)) return false;
    return parent?.matches?.(PRICE_NODE_SELECTOR) ?? false;
  }

  if (!mutation.addedNodes?.length) return false;

  return Array.from(mutation.addedNodes).some((node) => {
    if (!(node instanceof Element)) return false;

    if (node.classList.contains(BOX_CLASS) || node.classList.contains(LEGACY_BOX_CLASS)) {
      if (!isExpectedConverterBox(node)) {
        node.remove();
      }
      return false;
    }

    const nestedBoxes = node.querySelectorAll?.(ANY_BOX_SELECTOR);
    if (nestedBoxes?.length) {
      nestedBoxes.forEach((box) => {
        if (!isExpectedConverterBox(box)) {
          box.remove();
        }
      });
    }

    if (node.closest(ANY_BOX_SELECTOR)) {
      return false;
    }

    return (
      node.matches(PRICE_NODE_SELECTOR) ||
      Boolean(node.querySelector(PRICE_NODE_SELECTOR))
    );
  });
}

function clearNavigationBurst() {
  navigationBurstTimerIds.forEach((timerId) => clearTimeout(timerId));
  navigationBurstTimerIds = [];
}

function clearTechnodomProductPageLateRender() {
  clearTimeout(technodomProductPageLateRenderTimer);
  technodomProductPageLateRenderTimer = null;
}

function isTechnodomProductPage() {
  const { priceEl } = getTechnodomProductPageTarget();
  return Boolean(priceEl);
}

function scheduleTechnodomProductPageLateRender() {
  if (!converterEnabled || !isTechnodom() || !isTechnodomProductPage()) return;

  clearTechnodomProductPageLateRender();
  technodomProductPageLateRenderTimer = setTimeout(() => {
    if (!converterEnabled) return;
    convertProductPagePrice();
  }, TECHNODOM_PRODUCT_PAGE_LATE_RENDER_MS);
}

function scheduleNavigationBurst() {
  if (!converterEnabled) return;

  clearNavigationBurst();
  navigationBurstTimerIds = NAVIGATION_BURST_DELAYS_MS.map((delay) =>
    setTimeout(() => {
      if (!converterEnabled) return;
      ensureObserver();
      scheduleConversion();
    }, delay)
  );

  scheduleTechnodomProductPageLateRender();
}

function handleUrlChange() {
  const nextUrl = window.location.href;
  if (nextUrl === lastKnownUrl) return;

  lastKnownUrl = nextUrl;
  if (!converterEnabled) return;

  scheduleObserverReattach();
  scheduleNavigationBurst();
}

function scheduleObserverReattach() {
  if (!converterEnabled) return;

  clearTimeout(reattachObserverTimer);
  reattachObserverTimer = setTimeout(() => {
    if (!converterEnabled) return;
    ensureObserver();
    scheduleConversion();
  }, OBSERVER_REATTACH_DELAY_MS);
}

function ensureObserver() {
  const nextRoot = document.documentElement;
  if (!nextRoot) return;

  if (!converterEnabled) {
    observer?.disconnect();
    observedRoot = null;
    return;
  }

  if (observer && observedRoot === nextRoot) return;

  if (!observer) {
    observer = new MutationObserver((mutations) => {
      handleUrlChange();

      const hasRelevantMutation = mutations.some(mutationContainsPriceNode);
      if (!hasRelevantMutation) return;

      scheduleConversion();
    });
  } else {
    observer.disconnect();
  }

  observer.observe(nextRoot, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  observedRoot = nextRoot;
}

function installNavigationHooks() {
  window.addEventListener("popstate", handleUrlChange);
  window.addEventListener("hashchange", handleUrlChange);
  window.addEventListener("load", scheduleNavigationBurst);

  if (!urlPollTimer) {
    urlPollTimer = setInterval(handleUrlChange, URL_POLL_INTERVAL_MS);
  }
}

function installClickHandler() {
  const interceptButtonEvent = (event, shouldSave = false) => {
    const button = event.target.closest(".td-save-product-button");
    if (!button) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (shouldSave) {
      handleSaveButtonClick(button);
    }
  };

  ["pointerdown", "mousedown", "mouseup", "click"].forEach((eventName) => {
    document.addEventListener(
      eventName,
      (event) => interceptButtonEvent(event, eventName === "click"),
      true
    );
  });
}

function setConverterEnabled(nextEnabled) {
  converterEnabled = Boolean(nextEnabled);
  syncConverterVisibility();

  if (!converterEnabled) {
    clearTimeout(debounceTimer);
    clearTimeout(reattachObserverTimer);
    clearNavigationBurst();
    clearTechnodomProductPageLateRender();
    observer?.disconnect();
    observedRoot = null;
    cleanupConvertedPrices();
    return;
  }

  ensureObserver();
  cleanupConvertedPrices();
  cleanupUnexpectedConverterBoxes(document);
  scheduleConversion();
  scheduleNavigationBurst();
}

function installExtensionHooks() {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "TD_CONVERTER_SET_ENABLED") {
      setConverterEnabled(message.enabled);
      sendResponse({ ok: true });
      return true;
    }

    if (message?.type === "TD_CONVERTER_REFRESH") {
      cleanupConvertedPrices();
      scheduleConversion();
      sendResponse({ ok: true });
      return true;
    }

    return false;
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync" || !changes.converterEnabled) return;
    setConverterEnabled(changes.converterEnabled.newValue);
  });
}

function init() {
  ensureConverterVisibilityStyle();
  syncConverterVisibility();
  cleanupUnexpectedConverterBoxes(document);
  ensureObserver();
  installNavigationHooks();
  installExtensionHooks();
  installClickHandler();

  chrome.storage.sync.get({ converterEnabled: true }, (result) => {
    setConverterEnabled(result.converterEnabled);
  });
}

init();
