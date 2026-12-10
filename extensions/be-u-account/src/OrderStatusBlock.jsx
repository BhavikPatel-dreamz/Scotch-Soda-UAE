/**
 * @typedef {Object} InactiveMembership
 * @property {string} personQCCode
 * @property {string} loyaltyQCCode
 */

/**
 * @typedef {Object} CountryOption
 * @property {string} code
 * @property {string} apiCode
 * @property {string} dialCode
 * @property {string} name
 * @property {string} registrationStoreCode
 * @property {string} registrationCountryCode
 * @property {string} phonePlaceholder
 * @property {number} maxDigits
 */

/**
 * @typedef {Object} ExtensionState
 * @property {boolean} loading
 * @property {'phone' | 'otp' | 'activation' | 'success'} screen
 * @property {boolean} linked
 * @property {string} shop
 * @property {string} customerId
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} countryCode
 * @property {string} phone
 * @property {string} otp
 * @property {string} pointBalance
 * @property {string} redeemPoint
 * @property {boolean} canRedeem
 * @property {string} personQCCode
 * @property {string} loyaltyQCCode
 * @property {string} tier
 * @property {boolean} loyaltySync
 * @property {boolean} sendingOtp
 * @property {boolean} verifyingOtp
 * @property {boolean} creatingPerson
 * @property {boolean} activatingAccount
 * @property {boolean} savingMetafields
 * @property {boolean} redeemPointLoading
 * @property {string} infoMessage
 * @property {string} errorMessage
 * @property {string} phoneError
 * @property {boolean} hasSavedPhone
 * @property {number} resendSecondsLeft
 * @property {boolean} otpFlowCompleted
 * @property {boolean} needsActivation
 * @property {boolean} isExistingPerson
 * @property {boolean} needsPatch
 * @property {boolean} initialCheckDone
 * @property {InactiveMembership[]} inactiveMemberships
 * @property {CountryOption[]} countryOptions
 * @property {CountryOption[]} shopCountries
 */

/**
 * @typedef {Object} CustomerAccount
 * @property {string=} id
 * @property {string=} firstName
 * @property {string=} lastName
 * @property {string=} email
 */

/**
 * @typedef {Object} CustomerMetafieldsResponse
 * @property {boolean=} ok
 * @property {string=} error
 * @property {string=} phone
 * @property {string=} countryCode
 * @property {boolean=} loyaltySync
 * @property {string=} firstName
 * @property {string=} lastName
 * @property {string=} personQCCode
 * @property {string=} loyaltyQCCode
 * @property {string=} shop
 * @property {string=} email
 * @property {string=} redeemPoint
 * @property {string=} pointBalance
 * @property {boolean=} canRedeem
 * @property {string=} tier
 * @property {string=} shopCountryCode
 * @property {CountryOption[]=} availableCountries
 * @property {InactiveMembership[]=} inactiveMemberships
 * @property {boolean=} qivosBackfillApplied
 * @property {boolean=} qivosBackfillRequired
 * @property {boolean=} linked
 */

/**
 * @typedef {Object} PostJsonResponse
 * @property {boolean=} success
 * @property {string=} error
 * @property {string=} message
 * @property {string=} raw
 * @property {unknown=} [key]
 */

/**
 * @typedef {Object} OtpSession
 * @property {number} expires
 */

/**
 * @typedef {Object} MetafieldRow
 * @property {string} label
 * @property {string} value
 */

/**
 * @typedef {Record<string, unknown>} GenericObject
 */

/**
 * @typedef {Object} FetchMetafieldsResult
 * @property {boolean} linked
 * @property {boolean} loyaltySync
 * @property {string=} shop
 * @property {string=} phone
 * @property {string=} customerId
 * @property {boolean=} qivosBackfillApplied
 * @property {boolean=} qivosBackfillRequired
 * @property {InactiveMembership[]=} inactiveMemberships
 *
 */

/* global globalThis */
import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import {
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js/min";
/**
 * @typedef {import("libphonenumber-js").CountryCode} CountryCode
 */

const APP_URL = "https://be-u-account-production.up.railway.app";
const CUSTOMER_METAFIELDS_ENDPOINT = `${APP_URL}/customer-account/metafields`;
const CUSTOMER_SEARCH_ENDPOINT = `${APP_URL}/api/proxy/persons/search`;
const SEND_OTP_ENDPOINT = `${APP_URL}/api/proxy/sendOTP`;
const VALIDATE_OTP_ENDPOINT = `${APP_URL}/api/proxy/validateOTP`;
const PERSONS_ENDPOINT = `${APP_URL}/api/proxy/persons`;
const RESEND_OTP_DELAY_SECONDS = 30;

// Fallback list for cases where the Shopify markets query is empty or delayed.
const COUNTRY_OPTIONS = [
  {
    code: "AE",
    apiCode: "ae",
    dialCode: "+971",
    name: "United Arab Emirates",
    registrationStoreCode: "ECAE-D",
    registrationCountryCode: "ae",
    phonePlaceholder: "50 123 4567",
    maxDigits: 9,
  },
  {
    code: "SA",
    apiCode: "sa",
    dialCode: "+966",
    name: "Saudi Arabia",
    registrationStoreCode: "ECSA-D",
    registrationCountryCode: "sa",
    phonePlaceholder: "5 123 45678",
    maxDigits: 9,
  },
  {
    code: "IN",
    apiCode: "in",
    dialCode: "+91",
    name: "India",
    registrationStoreCode: "ECIN-D",
    registrationCountryCode: "in",
    phonePlaceholder: "91234 56789",
    maxDigits: 10,
  },
];

function getDialCodeForCountry(code) {
  const normalizedCode = String(code ?? "").trim().toUpperCase();
  if (!normalizedCode) return "";

  try {
    // @ts-ignore
    return `+${getCountryCallingCode(toCountryCode(normalizedCode))}`;
  } catch {
    return "";
  }
}

/**
 * @param {string} value
 * @returns {CountryCode | undefined}
 */
function toCountryCode(value) {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return undefined;
  return /** @type {CountryCode} */ (normalized);
}

function createEmptyCountryOption(code = "") {
  const normalizedCode = String(code ?? "").trim().toUpperCase();
  return {
    code: normalizedCode,
    apiCode: normalizedCode.toLowerCase(),
    dialCode: getDialCodeForCountry(normalizedCode),
    name: normalizedCode,
    registrationStoreCode: "",
    registrationCountryCode: normalizedCode.toLowerCase(),
    phonePlaceholder: "",
    maxDigits: 15,
  };
}

/**
 * @param {string=} customerId
 * @returns {ExtensionState}
 */
function createInitialState(customerId, initialLoading = true) {
  // @ts-ignore
  return {
    loading: initialLoading,
    screen: "phone",
    initialCheckDone: false,
    linked: false,
    shop: "",
    customerId: customerId ?? "",
    email: "",
    firstName: "",
    lastName: "",
    countryCode: COUNTRY_OPTIONS[0]?.code ?? "",
    phone: "",
    otp: "",
    pointBalance: "",
    redeemPoint: "",
    canRedeem: false,
    personQCCode: "",
    loyaltyQCCode: "",
    tier: "",
    loyaltySync: true,
    sendingOtp: false,
    verifyingOtp: false,
    creatingPerson: false,
    activatingAccount: false,
    savingMetafields: false,
    redeemPointLoading: false,
    infoMessage: "",
    errorMessage: "",
    phoneError: "",
    hasSavedPhone: false,
    resendSecondsLeft: 0,
    needsActivation: false,
    isExistingPerson: false,
    needsPatch: false,
    inactiveMemberships: [],
    otpFlowCompleted: false,
    countryOptions: COUNTRY_OPTIONS,
  };
}

export default async function extension() {
  render(<Extension />, document.body);
}

/**
 * @param {string} countryCode
 * @param {CountryOption[]=} countryOptions
 * @returns {CountryOption}
 */
function getCountryConfig(countryCode, countryOptions = []) {
  const normalizedCode = String(countryCode ?? "").trim().toUpperCase();
  const found =
    countryOptions.find((country) => country.code === normalizedCode) ??
    countryOptions[0];
  return found ?? createEmptyCountryOption(normalizedCode);
}

/**
 * @param {CountryOption[]=} marketCountries
 * @param {string=} shopCountryCode
 * @returns {CountryOption[]}
 */
function mergeCountryOptions(marketCountries, shopCountryCode) {
  const normalizedShopCode = String(shopCountryCode ?? "")
    .trim()
    .toUpperCase();
  const marketList = Array.isArray(marketCountries) ? marketCountries : [];
  if (!marketList.length) return COUNTRY_OPTIONS;

  /** @type {CountryOption[]} */
  const merged = [];
  const seen = new Set();

  const addCountry = (/** @type {{ code: any; apiCode: any; dialCode: any; name: any; registrationStoreCode: any; registrationCountryCode: any; phonePlaceholder: any; maxDigits: any; }} */ country) => {
    if (!country || !country.code) return;
    const code = String(country.code).trim().toUpperCase();
    if (!code || seen.has(code)) return;
    seen.add(code);
    merged.push({
      ...country,
      code,
      apiCode: String(country.apiCode ?? code.toLowerCase()).toLowerCase(),
      dialCode: String(country.dialCode ?? getDialCodeForCountry(code) ?? ""),
      name: String(country.name ?? code),
      registrationStoreCode: String(country.registrationStoreCode ?? ""),
      registrationCountryCode: String(
        country.registrationCountryCode ?? code.toLowerCase(),
      ).toLowerCase(),
      phonePlaceholder: String(country.phonePlaceholder ?? ""),
      maxDigits:
        typeof country.maxDigits === "number" && country.maxDigits > 0
          ? country.maxDigits
          : 15,
    });
  };

  if (normalizedShopCode) {
    const shopCountry = marketList.find(
      (country) => country.code === normalizedShopCode,
    );
    if (shopCountry) {
      addCountry(shopCountry);
    }
  }

  for (const country of marketList) {
    addCountry(country);
  }

  return merged.length ? merged : COUNTRY_OPTIONS;
}

/**
 * @param {Array<GenericObject>|undefined} raw
 * @returns {CountryOption[]}
 */
function normalizeAvailableCountries(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return COUNTRY_OPTIONS;

  /**
   * @param {unknown} value
   * @returns {string}
   */
  const normalizeValue = (value) => {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return String(value).trim();
    }
    if (Array.isArray(value)) {
      return value.map(normalizeValue).filter(Boolean).join(" ");
    }
    if (value && typeof value === "object") {
      const objectValue = /** @type {GenericObject} */ (value);
      return normalizeValue(
        objectValue.name ??
        objectValue.label ??
        objectValue.value ??
        objectValue.code ??
        "",
      );
    }
    return "";
  };

  const options = raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const itemObj = /** @type {GenericObject} */ (item);

      const name = normalizeValue(
        // @ts-ignore
        itemObj.name ??
        itemObj.country ??
        itemObj.label ??
        itemObj.value ??
        itemObj.code ??
        itemObj.apiCode ??
        itemObj.countryCode ??
        "",
      );
      const codeFromItem =
        // @ts-ignore
        normalizeValue(
          itemObj.code ?? itemObj.apiCode ?? itemObj.countryCode,
        ).toUpperCase() ||
        undefined;
      if (!name && !codeFromItem) return null;

      const code = codeFromItem || name.slice(0, 2).toUpperCase();
      return {
        code,
        apiCode: code.toLowerCase(),
        // @ts-ignore
        dialCode: normalizeValue(itemObj.dialCode) || getDialCodeForCountry(code) || "",
        name: name || code,
        registrationStoreCode:
          // @ts-ignore
          normalizeValue(itemObj.registrationStoreCode) || "",
        registrationCountryCode:
          // @ts-ignore
          normalizeValue(itemObj.registrationCountryCode) || code.toLowerCase(),
        // @ts-ignore
        phonePlaceholder: normalizeValue(itemObj.phonePlaceholder) || "",
        maxDigits:
          // @ts-ignore
          typeof itemObj.maxDigits === "number"
            ? itemObj.maxDigits
            : 15,
      };
    })
    .filter(Boolean);

  if (!options.length) return COUNTRY_OPTIONS;

  /** @type {CountryOption[]} */
  const merged = [];
  const seen = new Set();

  const pushCountry = (/** @type {CountryOption} */ country) => {
    if (!country || !country.code) return;
    const code = String(country.code).trim().toUpperCase();
    if (!code || seen.has(code)) return;
    seen.add(code);
    merged.push({
      ...country,
      code,
      apiCode: String(country.apiCode ?? code.toLowerCase()).toLowerCase(),
      dialCode: String(country.dialCode ?? getDialCodeForCountry(code) ?? ""),
      name: String(country.name ?? code),
      registrationStoreCode: String(country.registrationStoreCode ?? ""),
      registrationCountryCode: String(
        country.registrationCountryCode ?? code.toLowerCase(),
      ).toLowerCase(),
      phonePlaceholder: String(country.phonePlaceholder ?? ""),
      maxDigits:
        typeof country.maxDigits === "number" && country.maxDigits > 0
          ? country.maxDigits
          : 15,
    });
  };

  for (const country of options) {
    if (!country) continue;
    pushCountry(country);
  }

  // @ts-ignore
  return merged.length ? merged : COUNTRY_OPTIONS;
}

/**
 * @param {string} value
 * @param {string} countryCode
 * @param {CountryOption[]=} countryOptions
 * @returns {string}
 */
function sanitizePhoneInput(
  value,
  countryCode,
  countryOptions = [],
) {
  const country = getCountryConfig(countryCode, countryOptions);
  return value.replace(/\D/g, "").slice(0, country.maxDigits);
}

/**
 * @param {string} phone
 * @param {string} countryCode
 * @param {CountryOption[]=} countryOptions
 * @returns {string}
 */
function validatePhone(phone, countryCode, countryOptions = []) {
  const trimmedPhone = String(phone ?? "").trim();
  const digits = sanitizePhoneInput(trimmedPhone, countryCode, countryOptions);
  if (!digits) return "Please enter your mobile number.";

  const country = getCountryConfig(countryCode, countryOptions);
  try {
    const phoneNumber = parsePhoneNumberFromString(
      trimmedPhone,
      toCountryCode(country.code),
    );
    if (!phoneNumber) {
      return `Please enter a valid mobile number for ${country.name}.`;
    }
    if (!phoneNumber.isValid()) {
      return `Please enter a valid mobile number for ${country.name}.`;
    }
    const nationalNumber = String(phoneNumber.nationalNumber ?? "").replace(/\D/g, "");
    if (country.maxDigits && nationalNumber.length > country.maxDigits) {
      return `Please enter a valid mobile number for ${country.name}.`;
    }
  } catch (error) {
    return `Please enter a valid mobile number for ${country.name}.`;
  }

  return "";
}

/**
 * @param {string} phone
 * @param {string} savedCountryCode
 * @param {CountryOption[]=} countryOptions
 * @returns {string}
 */
function inferCountryFromPhone(
  phone,
  savedCountryCode,
  countryOptions = [],
) {
  const savedMatch = String(savedCountryCode ?? "").trim().toUpperCase();
  if (savedMatch && countryOptions.some((country) => country.code === savedMatch)) {
    return savedMatch;
  }
  const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
  const dialMatchedCountry = [...countryOptions]
    .sort((a, b) => String(b.dialCode ?? "").length - String(a.dialCode ?? "").length)
    .find((country) => {
      const dialCode = String(country.dialCode ?? "").replace(/\D/g, "");
      const digits = normalizedPhone.replace(/\D/g, "");
      return dialCode && digits.startsWith(dialCode);
    });
  return dialMatchedCountry?.code ?? countryOptions[0]?.code ?? COUNTRY_OPTIONS[0]?.code ?? "";
}

/**
 * @param {string} phone
 * @param {string} countryCode
 * @param {CountryOption[]=} countryOptions
 * @returns {string}
 */
function normalizeStoredPhone(
  phone,
  countryCode,
  countryOptions = [],
) {
  if (!phone) return "";
  const country = getCountryConfig(countryCode, countryOptions);
  const digits = String(phone).replace(/\D/g, "");
  const dialDigits = String(country.dialCode ?? "").replace(/\D/g, "");
  if (dialDigits && digits.startsWith(dialDigits)) {
    return digits.slice(dialDigits.length).slice(-country.maxDigits);
  }
  return digits.slice(-country.maxDigits);
}

/**
 * Keep country codes visible in the selector so store-configured markets
 * are easier to distinguish in the extension UI.
 *
 * @param {CountryOption} country
 * @returns {string}
 */
function formatCountryOptionLabel(country) {
  const name = String(country?.name ?? "").trim();
  const code = String(country?.code ?? "").trim().toUpperCase();

  if (name && code && name.toUpperCase() !== code) {
    return `${name} (${code})`;
  }

  return name || code;
}

/**
 * @param {string=} value
 * @returns {string}
 */
function normalizeShopDomain(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "";
  return trimmed.replace(/^https?:\/\//, "").split("/")[0] || "";
}

/**
 * @param {string} token
 * @returns {string}
 */
function getShopFromSessionToken(token) {
  try {
    const payloadPart = String(token || "").split(".")[1];
    if (!payloadPart) return "";
    const paddedPayload = payloadPart.padEnd(
      Math.ceil(payloadPart.length / 4) * 4,
      "=",
    );
    const payload = JSON.parse(
      // @ts-ignore
      globalThis.atob(paddedPayload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    return normalizeShopDomain(payload?.dest || payload?.iss || payload?.aud);
  } catch (e) {
    return "";
  }
}

/**
 * @param {string=} fallbackShop
 * @returns {Promise<string>}
 */
async function resolveShopForRequest(fallbackShop) {
  const normalizedFallback = normalizeShopDomain(fallbackShop);
  if (normalizedFallback) return normalizedFallback;

  try {
    const idToken = await globalThis.shopify?.sessionToken?.get?.();
    return getShopFromSessionToken(idToken);
  } catch (e) {
    return "";
  }
}

/**
 * @param {number} seconds
 * @returns {string}
 */
function formatSeconds(seconds) {
  return `${String(seconds).padStart(2, "0")}s`;
}

/**
 * @param {string} shop
 * @param {string} phone
 * @returns {string}
 */
function getOtpStorageKey(shop, phone) {
  const shopId = shop ? String(shop) : "no-shop";
  const phoneId = phone ? String(phone) : "no-phone";
  return `beu_otp:${shopId}:${phoneId}`;
}

/**
 * @param {string} shop
 * @param {string} phone
 * @param {number} ttlSeconds
 * @returns {void}
 */
function saveOtpSession(shop, phone, ttlSeconds) {
  try {
    const key = getOtpStorageKey(shop, phone);
    const payload = {
      expires: Date.now() + (ttlSeconds || RESEND_OTP_DELAY_SECONDS) * 1000,
    };
    sessionStorage.setItem(key, JSON.stringify(payload));
  } catch (e) {
    void e;
  }
}

/**
 * @param {string} shop
 * @param {string} phone
 * @returns {OtpSession | null}
 */
function readOtpSession(shop, phone) {
  try {
    const key = getOtpStorageKey(shop, phone);
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    return /** @type {OtpSession} */ (JSON.parse(raw));
  } catch (e) {
    return null;
  }
}

/**
 * @returns {Array<{name: string, flag: boolean, metadata: Array<{key: string, value: string}>}>}
 */
function buildConsentList() {
  return [
    {
      name: "EMAIL",
      flag: true,
      metadata: [
        { key: "User-Agent", value: "Ecommerce" },
        { key: "Source", value: "Shopify" },
      ],
    },
    {
      name: "SMS",
      flag: true,
      metadata: [
        { key: "User-Agent", value: "Ecommerce" },
        { key: "Source", value: "Shopify" },
      ],
    },
  ];
}

/**
 * @param {CountryOption} country
 * @param {boolean} canRedeem
 * @returns {Array<Object>}
 */
function buildLoyaltyMembershipData(country, canRedeem) {
  return [
    {
      schemaCode: "0000",
      registrationStoreCode: country.registrationStoreCode || "ECAE-D",
      registrationCountryCode: country.registrationCountryCode || "ae",
      category: "WHITE",
      registrationSource: "WEBSITE",
      loyaltyCardData: { type: "Permanent" },
      attributes: [
        {
          attributeName: "CANREDEEM",
          attributeValue: canRedeem ? "true" : "false",
          dataType: "BOOLEAN",
        },
      ],
    },
  ];
}

function Extension() {
  const currentCustomerId =
    globalThis.shopify?.authenticatedAccount?.customer?.value?.id ?? "";
  const [state, setState] = useState(() =>
    createInitialState(currentCustomerId, false),
  );

  /**
   * @param {{allowQivosBackfill?: boolean, quickLoad?: boolean, background?: boolean}=} options
   */
  async function fetchCustomerMetafields(options = {}) {
    const { allowQivosBackfill, quickLoad = false, background = false } = options;

    // @ts-ignore
    const stringify = (val) => {
      if (typeof val === "string") return val;
      if (!val) return "";
      return (
        val.message ||
        val.description ||
        val.desc ||
        val.error ||
        (typeof val === "object" ? JSON.stringify(val) : String(val))
      );
    };

    const customer =
      globalThis.shopify?.authenticatedAccount?.customer?.value ?? {};
    // @ts-ignore
    const customerId = customer.id ?? "";
    // @ts-ignore
    const firstName = customer.firstName ?? "";
    // @ts-ignore
    const lastName = customer.lastName ?? "";

    if (!customerId) {
      setState((prev) => ({
        ...prev,
        loading: false,
        redeemPointLoading: false,
        errorMessage: "Customer account not found.",
      }));
      return { linked: false, loyaltySync: false };
    }

    setState((prev) => ({
      ...prev,
      loading: quickLoad || background ? false : prev.screen !== "success",
      redeemPointLoading: true,
      // infoMessage:
      //   background || prev.screen === "success"
      //     ? "Refreshing your Reward points..."
      //     : "Checking your Be U Reward dashboard...",
      errorMessage: "",
    }));

    const idToken = await globalThis.shopify.sessionToken.get();
    const shopFromToken = getShopFromSessionToken(idToken);
    const url = new URL(CUSTOMER_METAFIELDS_ENDPOINT);
    url.searchParams.set("customerId", customerId);
    if (quickLoad) {
      url.searchParams.set("quickLoad", "1");
    }
    if (allowQivosBackfill) {
      url.searchParams.set("allowQivosBackfill", "1");
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${idToken}`,
      },
    });

    /** @type {CustomerMetafieldsResponse} */
    const result = await response.json();

    if (!response.ok || result.ok === false) {
      throw new Error(
        stringify(result.error) ||
        `Failed to load customer metafields (${response.status})`,
      );
    }

    const availableCountries = mergeCountryOptions(
      normalizeAvailableCountries(result.availableCountries),
      typeof result.shopCountryCode === "string"
        ? result.shopCountryCode
        : undefined,
    );

    const rawPhone = result.phone ?? "";
    const inferredCountryCode = inferCountryFromPhone(
      rawPhone,
      result.countryCode ?? "",
      availableCountries,
    );
    const countryCode = availableCountries.find(
      (c) => c.code === inferredCountryCode,
    )
      ? inferredCountryCode
      : (availableCountries[0]?.code ?? COUNTRY_OPTIONS[0]?.code ?? "");

    const phone = normalizeStoredPhone(
      rawPhone,
      countryCode,
      availableCountries,
    );
    const hasSavedPhone = Boolean(
      rawPhone && !validatePhone(phone, countryCode, availableCountries),
    );
    const needsActivation =
      Array.isArray(result.inactiveMemberships) &&
      result.inactiveMemberships.length > 0;

    const canRedeem = result.canRedeem === true;

    const dashboardReady =
      !needsActivation &&
      Boolean(result.personQCCode && result.loyaltyQCCode && rawPhone);
    const linked = dashboardReady && result.loyaltySync === true;

    setState((prev) => ({
      ...prev,
      loading: false,
      redeemPointLoading: false,
      screen: dashboardReady ? "success" : prev.screen === "otp" ? "otp" : "phone",
      linked: dashboardReady,
      shop: normalizeShopDomain(result.shop) || shopFromToken || prev.shop,
      customerId,
      email: result.email ?? "",
      firstName,
      lastName,
      countryCode,
      countryOptions: availableCountries,
      phone: hasSavedPhone ? phone : prev.phone,
      pointBalance: result.redeemPoint ?? result.pointBalance ?? "",
      redeemPoint: result.redeemPoint ?? result.pointBalance ?? "",
      canRedeem,
      personQCCode: result.personQCCode ?? "",
      loyaltyQCCode: result.loyaltyQCCode ?? "",
      tier: result.tier ?? "",
      loyaltySync: result.loyaltySync === true,
      infoMessage: dashboardReady
        ? "Your Be U account is linked and ready."
        : prev.infoMessage,
      errorMessage: "",
      phoneError: "",
      hasSavedPhone,
      needsActivation,
      inactiveMemberships: Array.isArray(result.inactiveMemberships)
        ? result.inactiveMemberships
        : [],
      otpFlowCompleted: linked || prev.otpFlowCompleted,
    }));

    return {
      linked,
      loyaltySync: result.loyaltySync === true,
      shop: normalizeShopDomain(result.shop) || shopFromToken || undefined,
      phone: hasSavedPhone ? phone : undefined,
      customerId,
      personQCCode: result.personQCCode,
      loyaltyQCCode: result.loyaltyQCCode,
      pointBalance: result.redeemPoint ?? result.pointBalance,
      canRedeem: result.canRedeem,
      tier: result.tier,
      qivosBackfillApplied: result.qivosBackfillApplied === true,
      qivosBackfillRequired: result.qivosBackfillRequired === true,
      inactiveMemberships: Array.isArray(result.inactiveMemberships)
        ? result.inactiveMemberships
        : [],
    };
  }

  /**
   * Save metafields to backend
   * @param {Partial<ExtensionState>=} updates
   * @returns {Promise<boolean>}
   */
  async function saveCustomerMetafields(updates = {}) {
    try {
      const idToken = await globalThis.shopify.sessionToken.get();
      const requestShop = await resolveShopForRequest(state.shop);

      const customerId =
        globalThis.shopify?.authenticatedAccount?.customer?.value?.id ??
        state.customerId ??
        "";

      if (!customerId) {
        console.warn("Cannot save metafields: No customer ID");
        return false;
      }

      setState((prev) => ({
        ...prev,
        savingMetafields: true,
      }));

      const url = new URL(CUSTOMER_METAFIELDS_ENDPOINT);
      url.searchParams.set("customerId", customerId);

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          shop: requestShop,
          customerId,
          phone: updates.phone ?? state.phone,
          countryCode: updates.countryCode ?? state.countryCode,
          personQCCode: updates.personQCCode ?? state.personQCCode,
          loyaltyQCCode: updates.loyaltyQCCode ?? state.loyaltyQCCode,
          redeemPoint: updates.redeemPoint ?? state.redeemPoint,
          canRedeem:
            updates.canRedeem !== undefined
              ? updates.canRedeem
              : state.canRedeem,
          tier: updates.tier ?? state.tier,
          loyaltySync:
            updates.loyaltySync !== undefined
              ? updates.loyaltySync
              : state.loyaltySync,
        }),
      });

      const result = await response.json();

      setState((prev) => ({
        ...prev,
        savingMetafields: false,
      }));

      const saved = result.ok === true || response.ok;

      // A failed save leaves the dashboard looking healthy (points come from
      // QIVOS) while nothing lands on the Shopify customer, so make the real
      // server error visible instead of silently returning false.
      if (!saved) {
        console.error(
          `[Be U] Saving customer metafields failed (${response.status}):`,
          result?.error ?? result,
        );
      }

      return saved;
    } catch (error) {
      console.error("Failed to save metafields:", error);
      setState((prev) => ({
        ...prev,
        savingMetafields: false,
      }));
      return false;
    }
  }

  useEffect(() => {
    if (state.screen !== "otp" || state.resendSecondsLeft <= 0)
      return undefined;
    const timer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        resendSecondsLeft: Math.max(prev.resendSecondsLeft - 1, 0),
      }));
    }, 1000);
    return () => clearTimeout(timer);
  }, [state.screen, state.resendSecondsLeft]);

  const initialShopRef = useRef(state.shop);
  const initialPhoneRef = useRef(state.phone);

  useEffect(() => {
    let active = true;

    async function loadCustomerMetafields() {
      try {
        if (!active) return;

        const refreshed = await fetchCustomerMetafields({ quickLoad: true });
        if (!active) return;

        void fetchCustomerMetafields({ background: true }).catch((error) => {
          console.warn("[Be U] Background loyalty refresh failed:", error);
        });

        const resolvedShop = refreshed.shop ?? initialShopRef.current;
        const resolvedPhone = refreshed.phone ?? initialPhoneRef.current;

        if (refreshed.linked) {
          if (refreshed.qivosBackfillRequired) {
            setState((prev) => ({
              ...prev,
              screen: "phone",
              linked: false,
              otpFlowCompleted: false,
              infoMessage:
                "Please verify your phone number to update your Be U profile details.",
              loading: false,
              initialCheckDone: true,   // ← add
            }));
          } else {
            setState((prev) => ({
              ...prev,
              screen: "success",
              linked: true,
              otpFlowCompleted: true,
              loading: false,
              initialCheckDone: true,   // ← add
            }));
          }
          return;
        }

        const otpSession = readOtpSession(resolvedShop, resolvedPhone);
        if (otpSession && typeof otpSession.expires === "number") {
          const secondsLeft = Math.max(
            0,
            Math.ceil((otpSession.expires - Date.now()) / 1000),
          );
          if (secondsLeft > 0) {
            setState((prev) => ({
              ...prev,
              screen: "otp",
              resendSecondsLeft: Math.min(RESEND_OTP_DELAY_SECONDS, secondsLeft),
              loading: false,
              initialCheckDone: true,   // ← add
            }));
            return; // ← also add this return so the bottom setState doesn't run twice
          } else {
            try {
              sessionStorage.removeItem(getOtpStorageKey(resolvedShop, resolvedPhone));
            } catch (e) {
              void e;
            }
          }
        }

        setState((prev) => ({
          ...prev,
          loading: false,
          initialCheckDone: true,   // ← add
        }));
      } catch (error) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          initialCheckDone: true,   // ← add
          errorMessage:
            error instanceof Error ? error.message : "Unable to load account status.",
        }));
      }
    }

    loadCustomerMetafields();
    return () => {
      active = false;
    };
  }, []);

  /**
   * @param {RequestInfo | URL} url
   * @param {{ shop: string; customerId?: string; redeemPoints?: number; telephoneNumber?: string; countryCode?: string; mobileNumber?: string; emailList?: any; email?: string; phone?: string; firstName?: string; lastName?: string; registrationSource?: string; registrationStoreCode?: string; telephoneList?: { countryCode: string; telephoneNumber: string; telephoneType: string; isPrimary: boolean; attributes: { attributeName: string; attributeValue: string; dataType: string; }[]; }[]; loyaltyMembershipData?: Object[]; consentList?: { name: string; flag: boolean; metadata: Array<{ key: string; value: string; }>; }[]; oneTimePin?: string; personQCCode?: string; loyaltySync?: boolean; loyaltyQCCode?: string; active?: boolean; }} body
   */
  async function postJson(url, body, method = "POST") {
    const response = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let result = {};
    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { raw: text };
    }

    // @ts-ignore
    if (!response.ok || result?.success === false) {
      const stringify = (/** @type {{ message: any; description: any; desc: any; error: any; }} */ val) => {
        if (typeof val === "string") return val;
        if (!val) return "";
        return (
          val.message ||
          val.description ||
          val.desc ||
          val.error ||
          (typeof val === "object" ? JSON.stringify(val) : String(val))
        );
      };

      // QIVOS often returns errors in a 'messages' array
      let qivosErrorMessage = "";
      // @ts-ignore
      if (Array.isArray(result?.messages)) {
        // @ts-ignore
        qivosErrorMessage = result.messages
          .map((/** @type {{ description: any; desc: any; message: any; }} */ m) => {
            if (typeof m === "string") return m;
            if (!m) return "";
            return (
              m.description ||
              m.desc ||
              m.message ||
              (typeof m === "object" ? JSON.stringify(m) : String(m))
            );
          })
          .filter(Boolean)
          .join(" ");
      }

      const message =
        qivosErrorMessage ||
        // @ts-ignore
        stringify(result?.error) ||
        // @ts-ignore
        stringify(result?.message) ||
        // @ts-ignore
        result?.raw ||
        `Request failed (${response.status})`;
      throw new Error(message);
    }
    return result;
  }

  function setPhoneValidationError() {
    const phoneError = validatePhone(
      state.phone,
      state.countryCode,
      state.countryOptions,
    );
    if (phoneError) {
      setState((prev) => ({
        ...prev,
        phoneError,
        errorMessage: "",
        infoMessage: "",
      }));
      return null;
    }
    return sanitizePhoneInput(
      state.phone,
      state.countryCode,
      state.countryOptions,
    );
  }

  async function sendOtp() {
    const mobileNumber = setPhoneValidationError();
    if (!mobileNumber) return;

    const country = getCountryConfig(state.countryCode, state.countryOptions);
    const requestShop = await resolveShopForRequest(state.shop);

    setState((prev) => ({
      ...prev,
      shop: requestShop || prev.shop,
      sendingOtp: true,
      errorMessage: "",
      infoMessage: "",
      phoneError: "",
    }));

    try {
      const shopifyCustomerId =
        globalThis.shopify?.authenticatedAccount?.customer?.value?.id ??
        state.customerId ??
        "";

      // 1. First check if the phone number is already in use by another account
      const checkResult = await postJson(CUSTOMER_SEARCH_ENDPOINT, {
        shop: requestShop,
        telephoneNumber: mobileNumber,
        countryCode: country.apiCode,
        customerId: shopifyCustomerId,
      });

      // Stop before sending an OTP if this number is already linked to a
      // different Shopify account in this store — otherwise two accounts end up
      // pointing at the same Be U membership.
      // @ts-ignore
      if (checkResult.phoneConflict?.conflict === true) {
        setState((prev) => ({
          ...prev,
          sendingOtp: false,
          infoMessage: "",
          phoneError:
            // @ts-ignore
            checkResult.phoneConflict.message ||
            "This mobile number is already linked to another account in this store.",
        }));
        return;
      }

      // Determine if person exists and needs profile patching.
      // Use the qivos* fields, which never fall back to the Shopify record —
      // otherwise a blank QIVOS email is hidden by the Shopify one and the
      // patch step is skipped.
      // @ts-ignore
      const isExisting = !!checkResult.personQCCode;
      const needsPatch = !!(
        isExisting &&
        // @ts-ignore
        (!checkResult.qivosFirstName ||
          // @ts-ignore
          !checkResult.qivosLastName ||
          // @ts-ignore
          !checkResult.qivosEmail)
      );

      // 2. Proceed with sending OTP
      await postJson(SEND_OTP_ENDPOINT, {
        shop: requestShop,
        mobileNumber,
        countryCode: country.apiCode,
      });

      saveOtpSession(requestShop, mobileNumber, RESEND_OTP_DELAY_SECONDS);

      setState((prev) => ({
        ...prev,
        shop: requestShop || prev.shop,
        phone: mobileNumber,
        screen: "otp",
        sendingOtp: false,
        isExistingPerson: isExisting,
        needsPatch: needsPatch,
        // @ts-ignore
        personQCCode: checkResult.personQCCode || prev.personQCCode,
        // @ts-ignore
        loyaltyQCCode: checkResult.loyaltyQCCode || prev.loyaltyQCCode,
        // @ts-ignore
        pointBalance: checkResult.pointBalance ?? prev.pointBalance,
        // @ts-ignore
        redeemPoint: checkResult.redeemPoint ?? prev.redeemPoint,
        // @ts-ignore
        canRedeem: checkResult.canRedeem ?? prev.canRedeem,
        // @ts-ignore
        tier: checkResult.tier || prev.tier,
        infoMessage: "OTP sent successfully.",
        errorMessage: "",
        phoneError: "",
        resendSecondsLeft: RESEND_OTP_DELAY_SECONDS,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        sendingOtp: false,
        infoMessage: "",
        errorMessage:
          error instanceof Error ? error.message : "Failed to send OTP.",
      }));
    }
  }

  async function createPerson() {
    const country = getCountryConfig(state.countryCode, state.countryOptions);
    const shopifyCustomerId =
      globalThis.shopify?.authenticatedAccount?.customer?.value?.id ??
      state.customerId ??
      "";
    const requestShop = await resolveShopForRequest(state.shop);

    setState((prev) => ({
      ...prev,
      shop: requestShop || prev.shop,
      creatingPerson: true,
      errorMessage: "",
      infoMessage: "Creating a new Be U registration...",
    }));

    try {
      await postJson(PERSONS_ENDPOINT, {
        shop: requestShop,
        customerId: shopifyCustomerId,
        email: state.email,
        countryCode: country.code,
        phone: state.phone,
        firstName: state.firstName,
        lastName: state.lastName,
        registrationSource: "WEBSITE",
        registrationStoreCode: country.registrationStoreCode || "ECAE-D",
        telephoneList: [
          {
            countryCode: country.code,
            telephoneNumber: state.phone,
            telephoneType: "MOBILE",
            isPrimary: true,
            attributes: [
              {
                attributeName: "HASVERIFIEDMOBILE",
                attributeValue: "true",
                dataType: "BOOLEAN",
              },
            ],
          },
        ],
        loyaltyMembershipData: buildLoyaltyMembershipData(
          country,
          state.canRedeem,
        ),
        consentList: buildConsentList(),
        ...(state.email
          ? { emailList: [{ emailAddress: state.email, isPrimary: true }] }
          : {}),
      });

      const refreshed = await fetchCustomerMetafields({ quickLoad: true });

      // ✅ Save metafields after person creation
      await saveCustomerMetafields({
        personQCCode: refreshed.personQCCode,
        loyaltyQCCode: refreshed.loyaltyQCCode,
        loyaltySync: refreshed.loyaltySync,
        pointBalance: refreshed.pointBalance,
        redeemPoint: refreshed.pointBalance,
        canRedeem: refreshed.canRedeem,
        tier: refreshed.tier,
      });

      setState((prev) => ({
        ...prev,
        creatingPerson: false,
        linked: true,
        screen: "success",
        otpFlowCompleted: true,
        infoMessage:
          "Your Be U account has been created successfully.",
        errorMessage: "",
        hasSavedPhone: true,
        loyaltySync: refreshed.loyaltySync,
        personQCCode: refreshed.personQCCode || prev.personQCCode,
        loyaltyQCCode: refreshed.loyaltyQCCode || prev.loyaltyQCCode,
        pointBalance: refreshed.pointBalance || prev.pointBalance,
        // @ts-ignore
        redeemPoint: refreshed.redeemPoint ?? refreshed.pointBalance ?? prev.redeemPoint,
        canRedeem: refreshed.canRedeem ?? prev.canRedeem,
        tier: refreshed.tier || prev.tier,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        creatingPerson: false,
        errorMessage:
          error instanceof Error
            ? error.message
            : "Failed to create Be U account.",
      }));
    }
  }

  async function verifyOtp() {
    const otp = state.otp.trim();
    const shopifyCustomerId =
      globalThis.shopify?.authenticatedAccount?.customer?.value?.id ??
      state.customerId ??
      "";

    if (!otp) {
      setState((prev) => ({
        ...prev,
        errorMessage: "Please enter the verification code.",
        infoMessage: "",
      }));
      return;
    }

    const country = getCountryConfig(state.countryCode, state.countryOptions);
    const requestShop = await resolveShopForRequest(state.shop);

    setState((prev) => ({
      ...prev,
      shop: requestShop || prev.shop,
      verifyingOtp: true,
      errorMessage: "",
      infoMessage: "Verifying your OTP...",
    }));

    try {
      await postJson(VALIDATE_OTP_ENDPOINT, {
        shop: requestShop,
        mobileNumber: state.phone,
        oneTimePin: otp,
        countryCode: country.apiCode,
      });

      try {
        sessionStorage.removeItem(getOtpStorageKey(requestShop, state.phone));
      } catch (e) {
        void e;
      }

      setState((prev) => ({
        ...prev,
        infoMessage: "Validating your Be U profile details...",
      }));

      // If it's an existing person with missing profile data, patch them now
      if (state.isExistingPerson && state.needsPatch && state.personQCCode) {
        const detailsUrl = `${PERSONS_ENDPOINT}/${encodeURIComponent(state.personQCCode)}/details`;

        await postJson(
          detailsUrl,
          {
            shop: requestShop,
            customerId: shopifyCustomerId,
            firstName: state.firstName,
            lastName: state.lastName,
            email: state.email,
            personQCCode: state.personQCCode,
            loyaltySync: true,
          },
          "PUT",
        );
      }

      // Persist the linking identity BEFORE refreshing. The server-side QIVOS
      // refresh (and its name/email backfill) looks the person up by the saved
      // phone metafield, so the phone has to be stored before that call, not
      // after it.
      if (state.isExistingPerson) {
        await saveCustomerMetafields({
          phone: state.phone,
          countryCode: state.countryCode,
          personQCCode: state.personQCCode,
          loyaltyQCCode: state.loyaltyQCCode,
          redeemPoint: state.redeemPoint || state.pointBalance,
          canRedeem: state.canRedeem,
          tier: state.tier,
          loyaltySync: true,
        });
      }

      // No quickLoad here: the fast path returns stored values before QIVOS is
      // ever contacted, which would silently drop allowQivosBackfill.
      const refreshed = await fetchCustomerMetafields({
        allowQivosBackfill: true,
      });
      const refreshedInactiveMemberships = Array.isArray(
        refreshed.inactiveMemberships,
      )
        ? refreshed.inactiveMemberships
        : [];
      const activationMode =
        state.needsActivation || refreshedInactiveMemberships.length > 0;

      if (activationMode) {
        setState((prev) => ({
          ...prev,
          verifyingOtp: false,
          linked: false,
          screen: "activation",
          otpFlowCompleted: false,
          needsActivation: true,
          inactiveMemberships:
            refreshedInactiveMemberships.length > 0
              ? refreshedInactiveMemberships
              : prev.inactiveMemberships,
          infoMessage:
            'Account needs activation. Please tap "Activate my account".',
          errorMessage: "",
        }));
        return;
      }

      if (refreshed.linked) {
        setState((prev) => ({
          ...prev,
          verifyingOtp: false,
          linked: true,
          screen: "success",
          otpFlowCompleted: true,
          loyaltySync: true,
          infoMessage: refreshed.qivosBackfillApplied
            ? "OTP verified successfully. Your Be U profile details were updated."
            : "OTP verified successfully.",
          errorMessage: "",
        }));
        return;
      }

      if (state.isExistingPerson) {
        // ✅ Save metafields after OTP verification for existing customers who are not yet linked.
        await saveCustomerMetafields({
          personQCCode: refreshed.personQCCode,
          loyaltyQCCode: refreshed.loyaltyQCCode,
          loyaltySync: true,
          pointBalance: refreshed.pointBalance,
          redeemPoint: refreshed.pointBalance,
          canRedeem: refreshed.canRedeem,
          tier: refreshed.tier,
        });

        setState((prev) => ({
          ...prev,
          verifyingOtp: false,
          linked: true,
          screen: "success",
          otpFlowCompleted: true,
          loyaltySync: true,
          infoMessage: refreshed.qivosBackfillApplied
            ? "OTP verified successfully. Your Be U profile details were updated."
            : "OTP verified successfully.",
          errorMessage: "",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        verifyingOtp: false,
        infoMessage:
          "OTP verified successfully. Creating your Be U registration next...",
        errorMessage: "",
      }));

      await createPerson();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        verifyingOtp: false,
        errorMessage:
          error instanceof Error ? error.message : "OTP verification failed.",
      }));
    }
  }

  async function activateInactiveMemberships() {
    if (!state.needsActivation) {
      return;
    }
    const shopifyCustomerId =
      globalThis.shopify?.authenticatedAccount?.customer?.value?.id ??
      state.customerId ??
      "";
    const requestShop = await resolveShopForRequest(state.shop);
    const membershipsToActivate =
      state.inactiveMemberships.length > 0
        ? state.inactiveMemberships
        : state.personQCCode && state.loyaltyQCCode
          ? [
            {
              personQCCode: state.personQCCode,
              loyaltyQCCode: state.loyaltyQCCode,
            },
          ]
          : [];

    if (membershipsToActivate.length === 0) {
      setState((prev) => ({
        ...prev,
        errorMessage:
          "Missing Person QC Code or Loyalty QC Code for activation.",
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      shop: requestShop || prev.shop,
      activatingAccount: true,
      errorMessage: "",
      infoMessage: "",
    }));

    try {
      for (const membership of membershipsToActivate) {
        const statusUrl = `${APP_URL}/api/proxy/persons/${encodeURIComponent(
          membership.personQCCode,
        )}/loyalty-membership/${encodeURIComponent(
          membership.loyaltyQCCode,
        )}/status`;

        await postJson(statusUrl, {
          shop: requestShop,
          customerId: shopifyCustomerId,
          personQCCode: membership.personQCCode,
          loyaltyQCCode: membership.loyaltyQCCode,
          active: true,
        });
      }

      // ✅ Save metafields after activation
      await saveCustomerMetafields({
        loyaltySync: true,
        needsActivation: false,
      });

      setState((prev) => ({
        ...prev,
        activatingAccount: false,
        needsActivation: false,
        inactiveMemberships: [],
        linked: true,
        screen: "success",
        otpFlowCompleted: true,
        infoMessage: "Your account has been activated successfully.",
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        activatingAccount: false,
        errorMessage:
          error instanceof Error ? error.message : "Account activation failed.",
      }));
    } finally {
      setState((prev) => ({
        ...prev,
        activatingAccount: false,
      }));
    }
  }

  /**
   * @param {{ currentTarget: any; }} event
   */
  function handleCountryChange(event) {
    const target = event.currentTarget;
    const nextCountryCode = String(target.value);
    setState((prev) => ({
      ...prev,
      countryCode: nextCountryCode,
      phone: sanitizePhoneInput(
        prev.phone,
        nextCountryCode,
        prev.countryOptions,
      ),
      phoneError: "",
      errorMessage: "",
      infoMessage: "",
      hasSavedPhone: false,
    }));
  }

  /**
   * @param {{ currentTarget: any; }} event
   */
  function handlePhoneInput(event) {
    const target = event.currentTarget;
    const nextPhone = sanitizePhoneInput(
      target.value,
      state.countryCode,
      state.countryOptions,
    );
    setState((prev) => ({
      ...prev,
      phone: nextPhone,
      phoneError: "",
      errorMessage: "",
      infoMessage: "",
      hasSavedPhone: false,
    }));
  }

  // @ts-ignore
  function handleOtpChange(event) {
    const target = event.currentTarget;
    setState((prev) => ({
      ...prev,
      otp: target.value,
      errorMessage: "",
    }));
  }

  const selectedCountry = getCountryConfig(
    state.countryCode,
    state.countryOptions,
  );
  const shouldShowDashboard =
    state.screen === "success" ||
    (state.personQCCode && state.loyaltyQCCode &&
      (state.redeemPoint || state.pointBalance));

  if (state.loading || !state.initialCheckDone) {
    return (
      <s-box padding="large">
        <s-stack direction="block" alignItems="center">
          <s-text>Loading Be U Reward status...</s-text>
        </s-stack>
      </s-box>
    );
  }
  if (state.screen === "activation") {
    return (
      <s-box padding="large">
        <s-stack direction="block" gap="large" alignItems="center">
          <s-box maxInlineSize="640px" inlineSize="100%">
            <s-stack direction="block" gap="large">
              <s-heading>Be U Reward</s-heading>
              <s-banner tone="warning" heading="Account needs activation">
                <s-text>
                  We found an inactive Be U membership on your account. Tap the
                  button below to activate it.
                </s-text>
              </s-banner>
              {state.infoMessage ? (
                <s-banner tone="warning">
                  <s-text>{state.infoMessage}</s-text>
                </s-banner>
              ) : null}
              <s-button
                onClick={activateInactiveMemberships}
                disabled={state.activatingAccount}
              >
                {state.activatingAccount
                  ? "Activating..."
                  : "Activate my account"}
              </s-button>
            </s-stack>
          </s-box>
        </s-stack>
      </s-box>
    );
  }

  if (shouldShowDashboard) {
    const isMemberMessage = state.isExistingPerson
      ? "Your Be U Account has been linked, you can now shop online and earn rewards!"
      : "Your Be U Account has been created, download the Be U Mobile App to enjoy full benefits.";

    return (
      <s-box padding="large">
        <s-stack direction="block" gap="large" alignItems="center">
          <s-box maxInlineSize="640px" inlineSize="100%">
            <s-stack direction="block" gap="large">
              <s-heading>Be U Rewards</s-heading>

              <s-banner tone="success" heading="🎉 Congratulations!">
                <s-text>{isMemberMessage}</s-text>
              </s-banner>

              {state.infoMessage ? (
                <s-banner tone="success">
                  <s-text>{state.infoMessage}</s-text>
                </s-banner>
              ) : null}

              {state.redeemPoint ||
                state.pointBalance ||
                state.tier ||
                state.loyaltySync ||
                state.canRedeem !== undefined ? (
                <s-box
                  borderWidth="base"
                  borderRadius="base"
                  padding="large"
                  background="subdued"
                >
                  <s-stack direction="block" gap="base">
                    <s-text>Account summary</s-text>
                    <s-grid
                      gap="base"
                      gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))"
                    >
                      {state.redeemPoint || state.pointBalance ? (
                        <s-grid-item>
                          <s-stack direction="block" gap="small-100">
                            <s-text>Points</s-text>
                            {state.redeemPointLoading ? (
                              <s-stack direction="block" alignItems="center">
                                <s-spinner accessibilityLabel="Loading redeem points" />
                              </s-stack>
                            ) : (
                              <s-heading>
                                {state.redeemPoint || state.pointBalance} Points
                              </s-heading>
                            )}
                          </s-stack>
                        </s-grid-item>
                      ) : null}
                      {state.tier ? (
                        <s-grid-item>
                          <s-stack direction="block" gap="small-100">
                            <s-text>Membership Tier</s-text>
                            <s-heading>{state.tier}</s-heading>
                          </s-stack>
                        </s-grid-item>
                      ) : null}
                    </s-grid>
                  </s-stack>
                </s-box>
              ) : null}

            </s-stack>
          </s-box>
        </s-stack>
      </s-box>
    );
  }

  const showCountrySelector =
    (state.shopCountries?.length ?? 0) > 0 || COUNTRY_OPTIONS.length > 0;
  const showPhoneInput = !state.hasSavedPhone;

  return (
    <s-box padding="large">
      <s-stack direction="block" gap="large" alignItems="center">
        <s-box maxInlineSize="640px" inlineSize="100%">
          <s-stack direction="block" gap="large">
            <s-heading>Be U Rewards</s-heading>
            <s-text>
              {state.screen === "otp"
                ? "Please enter the verification code sent to your phone number."
                // @ts-ignore
                : state.screen === "activation"
                  ? "Your OTP is verified. Activate your Be U Rewards account to finish linking."
                  : "Enter your mobile number to link your Be U Rewards account or to create new account."}
            </s-text>

            {state.needsActivation ? (
              <s-banner tone="warning" heading="Account needs activation">
                <s-text>
                  We found an inactive Be U loyalty membership on your account.
                  Please verify your phone to activate it.
                </s-text>
              </s-banner>
            ) : null}

            {state.screen === "otp" ? (
              <s-box
                borderWidth="base"
                borderRadius="base"
                padding="base"
                background="subdued"
              >
                <s-text>
                  OTP sent to {selectedCountry.dialCode} {state.phone}
                </s-text>
              </s-box>
            ) : (
              <s-grid
                gap="base"
                gridTemplateColumns={
                  showCountrySelector
                    ? "repeat(auto-fit, minmax(220px, 1fr))"
                    : "1fr"
                }
              >
                {showCountrySelector ? (
                  <s-grid-item>
                    <s-select
                      label="Country"
                      value={String(state.countryCode)}
                      onChange={handleCountryChange}
                    >
                      {state.countryOptions.map((country) => (
                        <s-option
                          key={String(country.code)}
                          value={String(country.code)}
                        >
                          {formatCountryOptionLabel(country)}
                        </s-option>
                      ))}
                    </s-select>
                  </s-grid-item>
                ) : null}
                <s-grid-item>
                  <s-text-field
                    label="Enter phone number"
                    prefix={selectedCountry.dialCode}
                    value={state.phone}
                    error={state.phoneError || undefined}
                    placeholder={selectedCountry.phonePlaceholder}
                    maxLength={selectedCountry.maxDigits}
                    onInput={handlePhoneInput}
                  ></s-text-field>
                </s-grid-item>
              </s-grid>
            )}

            {state.screen !== "otp" && !showPhoneInput ? (
              <s-box
                borderWidth="base"
                borderRadius="base"
                padding="base"
                background="subdued"
              >
                <s-text>
                  Mobile number found: {selectedCountry.dialCode} {state.phone}.
                  OTP verification is still required.
                </s-text>
              </s-box>
            ) : null}

            {state.screen === "otp" ? (
              <s-text-field
                label="Verification code"
                value={state.otp}
                autocomplete="one-time-code"
                onChange={handleOtpChange}
              ></s-text-field>
            ) : null}

            {state.infoMessage ? (
              <s-banner tone="success">
                <s-text>{state.infoMessage}</s-text>
              </s-banner>
            ) : null}

            {state.errorMessage ? (
              <s-banner tone="warning" heading="Something went wrong">
                <s-text>{state.errorMessage}</s-text>
              </s-banner>
            ) : null}

            <s-stack direction="inline" gap="base">
              {
                // @ts-ignore
                state.screen === "activation" ? (
                  <s-button
                    onClick={activateInactiveMemberships}
                    disabled={state.activatingAccount}
                  >
                    {state.activatingAccount
                      ? "Activating..."
                      : "Activate my account"}
                  </s-button>
                ) : state.screen === "otp" ? (
                  <>
                    <s-button
                      onClick={verifyOtp}
                      disabled={
                        state.verifyingOtp ||
                        state.creatingPerson ||
                        state.activatingAccount
                      }
                    >
                      {state.verifyingOtp ||
                        state.creatingPerson ||
                        state.activatingAccount
                        ? "Please wait..."
                        : "Verify OTP"}
                    </s-button>
                    <s-button
                      onClick={sendOtp}
                      disabled={
                        state.sendingOtp ||
                        state.verifyingOtp ||
                        state.creatingPerson ||
                        state.activatingAccount ||
                        state.resendSecondsLeft > 0
                      }
                    >
                      {state.resendSecondsLeft > 0
                        ? `Resend OTP in ${formatSeconds(state.resendSecondsLeft)}`
                        : "Resend OTP"}
                    </s-button>
                  </>
                ) : (
                  <s-button
                    onClick={sendOtp}
                    disabled={
                      state.sendingOtp ||
                      state.activatingAccount ||
                      state.creatingPerson ||
                      state.verifyingOtp
                    }
                  >
                    {state.sendingOtp ||
                      state.activatingAccount ||
                      state.creatingPerson ||
                      state.verifyingOtp
                      ? "Please wait..."
                      : state.needsActivation
                        ? "Send activation code"
                        : "Get verification code"}
                  </s-button>
                )}
            </s-stack>
          </s-stack>
        </s-box>
      </s-stack>
    </s-box>
  );
}
