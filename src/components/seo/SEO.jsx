import React, { useEffect } from "react";

const SITE_NAME = "Metro Cinema | مترو سينما";
const SITE_URL = "https://metrocin.vercel.app";
const DEFAULT_IMAGE = "https://metrocin.vercel.app/Prev_Img.png";
const DEFAULT_DESC =
  "موقع مترو سينما Metro Cinema لمشاهدة وتحميل أحدث الأفلام والمسلسلات الأجنبية والعربية مترجمة بدقة عالية 4K و 1080p مع سيرفرات بث سريعة وترجمة متزامنة.";
const DEFAULT_KEYWORDS =
  "مشاهدة افلام, افلام اون لاين, افلام 2024, افلام مترجمة, مسلسلات مترجمة, سينما اونلاين, مترو سينما, سيرفرات مشاهدة, تحميل افلام, Metro Cinema, watch movies online, stream hd movies, full hd movies";

const updateMetaTag = (attribute, attrValue, content) => {
  if (!content) return;
  let element = document.querySelector(`meta[${attribute}="${attrValue}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

const updateLinkTag = (rel, href) => {
  if (!href) return;
  let element = document.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
};

const SEO = ({
  title,
  description = DEFAULT_DESC,
  keywords = DEFAULT_KEYWORDS,
  image = DEFAULT_IMAGE,
  url = "",
  type = "website",
  schemaData = null,
}) => {
  useEffect(() => {
    // 1. Full Page Title
    const formattedTitle = title
      ? `${title} | ${SITE_NAME}`
      : `${SITE_NAME} - مشاهدة أفلام ومسلسلات مترجمة اون لاين HD`;
    document.title = formattedTitle;

    // 2. Canonical URL
    const fullUrl = url ? `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}` : window.location.href;
    updateLinkTag("canonical", fullUrl);

    // 3. Primary Meta Tags
    updateMetaTag("name", "title", formattedTitle);
    updateMetaTag("name", "description", description);
    updateMetaTag("name", "keywords", keywords);
    updateMetaTag("name", "robots", "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1");

    // 4. OpenGraph Tags
    updateMetaTag("property", "og:site_name", SITE_NAME);
    updateMetaTag("property", "og:title", formattedTitle);
    updateMetaTag("property", "og:description", description);
    updateMetaTag("property", "og:image", image);
    updateMetaTag("property", "og:url", fullUrl);
    updateMetaTag("property", "og:type", type);
    updateMetaTag("property", "og:locale", "ar_AR");

    // 5. Twitter Card Tags
    updateMetaTag("name", "twitter:card", "summary_large_image");
    updateMetaTag("name", "twitter:title", formattedTitle);
    updateMetaTag("name", "twitter:description", description);
    updateMetaTag("name", "twitter:image", image);

    // 6. Google Structured Data (JSON-LD)
    let schemaScript = document.getElementById("seo-schema-jsonld");
    if (schemaData) {
      if (!schemaScript) {
        schemaScript = document.createElement("script");
        schemaScript.id = "seo-schema-jsonld";
        schemaScript.type = "application/ld+json";
        document.head.appendChild(schemaScript);
      }
      schemaScript.textContent = JSON.stringify(schemaData);
    } else if (schemaScript) {
      schemaScript.remove();
    }
  }, [title, description, keywords, image, url, type, schemaData]);

  return null;
};

export default SEO;
