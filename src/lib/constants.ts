export const SITE_NAME = "YarnProjectBudget.com";
export const SITE_DOMAIN = "yarnprojectbudget.com";
export const SITE_URL = "https://yarnprojectbudget.com";
export const SITE_TAGLINE =
  "Yarn Substitution, Whole-Skein Conversion & Project Cost Calculator";

export const OWNER_NAME = "CARLOS EDEN LINGAN BORJA";
export const OWNER_LOCATION = "Lima, Peru";
export const OWNER_EMAIL = "info@charlielingan.com";

export const ADSENSE_CLIENT_ID = "ca-pub-1070738569472471";

export const AMAZON_TAG_US = "yarnprojectbudget-20";
export const AMAZON_TAG_ES = "yarnprojectbudget-21";

export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/yarnprojectbudget-chat";

export const EDITORIAL_TEAM = {
  name: "YarnProjectBudget Textile & Fiber Math Desk",
  role: "Knitting, Crochet & Yarn Economics Editorial Team",
  bio: "Our fiber-arts editors test yarn put-up conversions, blocked gauge swatches, CYC weight tolerances, and project cost-per-100-yards benchmarks across natural and synthetic fibers so knitters and crocheters buy the right number of skeins on the first order.",
};

export const ORGANIZATION_LD = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  email: OWNER_EMAIL,
  founder: {
    "@type": "Person",
    name: OWNER_NAME,
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lima",
    addressCountry: "PE",
  },
};
