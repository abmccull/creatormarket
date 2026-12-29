/**
 * SEO Utilities for Creator Market
 * Handles dynamic meta tags, structured data, and sitemap generation
 */

// Page metadata interface
export interface PageMeta {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  twitterImage?: string;
  schema?: Record<string, unknown>;
}

// Default meta tags for different page types
export const defaultPageMeta: Record<string, PageMeta> = {
  home: {
    title: "Creator Equity Partnerships | Turn Sponsorships Into Ownership",
    description: "Join the marketplace where creators build equity partnerships with brands. Transform sponsorships into long-term ownership deals. Start building wealth today.",
    keywords: "creator equity partnerships, brand creator collaboration, influencer equity deals, creator ownership platform",
    canonical: "https://creatormarket.io/",
    ogImage: "https://creatormarket.io/assets/images/og-home.jpg",
    twitterImage: "https://creatormarket.io/assets/images/twitter-home.jpg"
  },
  forCreators: {
    title: "Equity Partnerships for Creators | Build Long-Term Wealth",
    description: "Discover how top creators are building wealth through equity partnerships. Get ownership stakes in brands you promote. Join the creator equity revolution.",
    keywords: "creator equity, influencer equity deals, creator ownership, long-term creator wealth",
    canonical: "https://creatormarket.io/for-creators",
    ogImage: "https://creatormarket.io/assets/images/og-creators.jpg"
  },
  forBrands: {
    title: "Find Aligned Creators | Cost-Effective Influencer Marketing",
    description: "Connect with creators who believe in your brand. Offer equity instead of cash for deeper partnerships and authentic promotion.",
    keywords: "brand creator partnerships, equity marketing, cost-effective influencer marketing, brand ambassadors",
    canonical: "https://creatormarket.io/for-brands",
    ogImage: "https://creatormarket.io/assets/images/og-brands.jpg"
  },
  howItWorks: {
    title: "How Creator Equity Partnerships Work | 5 Simple Steps",
    description: "Learn how our platform connects creators and brands for equity partnerships. Understand the process from matching to legal agreement signing.",
    keywords: "how creator equity works, creator partnership process, equity deal process",
    canonical: "https://creatormarket.io/how-it-works",
    ogImage: "https://creatormarket.io/assets/images/og-how-it-works.jpg"
  },
  blog: {
    title: "Creator Equity Blog | Tips, Strategies & Success Stories",
    description: "Expert insights on creator equity partnerships, brand collaboration strategies, and success stories from top creators and brands.",
    keywords: "creator equity blog, influencer marketing tips, brand partnership strategies",
    canonical: "https://creatormarket.io/blog",
    ogImage: "https://creatormarket.io/assets/images/og-blog.jpg"
  }
};

// Update document head with meta tags
export const updatePageMeta = (pageMeta: Partial<PageMeta>): void => {
  const { title, description, keywords, canonical, ogImage, twitterImage } = pageMeta;

  // Update title
  if (title) {
    document.title = title;
    updateMetaTag('property', 'og:title', title);
    updateMetaTag('property', 'twitter:title', title);
  }

  // Update description
  if (description) {
    updateMetaTag('name', 'description', description);
    updateMetaTag('property', 'og:description', description);
    updateMetaTag('property', 'twitter:description', description);
  }

  // Update keywords
  if (keywords) {
    updateMetaTag('name', 'keywords', keywords);
  }

  // Update canonical URL
  if (canonical) {
    updateCanonicalUrl(canonical);
    updateMetaTag('property', 'og:url', canonical);
    updateMetaTag('property', 'twitter:url', canonical);
  }

  // Update Open Graph image
  if (ogImage) {
    updateMetaTag('property', 'og:image', ogImage);
  }

  // Update Twitter image
  if (twitterImage) {
    updateMetaTag('property', 'twitter:image', twitterImage);
  }
};

// Helper function to update meta tags
const updateMetaTag = (attribute: string, attributeValue: string, content: string): void => {
  let tag = document.querySelector(`meta[${attribute}="${attributeValue}"]`) as HTMLMetaElement;
  
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, attributeValue);
    document.head.appendChild(tag);
  }
  
  tag.content = content;
};

// Helper function to update canonical URL
const updateCanonicalUrl = (url: string): void => {
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  
  canonical.href = url;
};

// Add structured data to page
export const addStructuredData = (schema: Record<string, unknown>): void => {
  // Remove existing structured data
  const existing = document.querySelector('script[type="application/ld+json"][data-page-schema]');
  if (existing) {
    existing.remove();
  }

  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-page-schema', 'true');
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
};

// Generate structured data for different page types
function readSchemaField(data: unknown, key: string): string | undefined {
  if (!data || typeof data !== 'object') {
    return undefined
  }
  const value = (data as Record<string, unknown>)[key]
  return typeof value === 'string' ? value : undefined
}

export const generatePageSchema = (pageType: string, data?: unknown): Record<string, unknown> => {
  const baseUrl = 'https://creatormarket.io';
  
  switch (pageType) {
    case 'home':
      return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "Creator Market",
        "url": baseUrl,
        "description": "Creator-Brand Equity Partnership Marketplace",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": `${baseUrl}/search?q={search_term_string}`
          },
          "query-input": "required name=search_term_string"
        }
      };

    case 'service':
      return {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Creator Equity Partnerships",
        "description": "Platform connecting creators with brands for equity partnership deals",
        "provider": {
          "@type": "Organization",
          "name": "Creator Market"
        },
        "serviceType": "Digital Marketing Platform",
        "areaServed": "Worldwide"
      };

    case 'article':
      return {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": readSchemaField(data, 'title') || "Creator Equity Guide",
        "description": readSchemaField(data, 'description') || "Learn about creator equity partnerships",
        "author": {
          "@type": "Organization",
          "name": "Creator Market"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Creator Market",
          "logo": {
            "@type": "ImageObject",
            "url": `${baseUrl}/assets/images/logo.png`
          }
        },
        "datePublished": readSchemaField(data, 'publishDate') || new Date().toISOString(),
        "dateModified": readSchemaField(data, 'modifiedDate') || new Date().toISOString()
      };

    default:
      return {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": readSchemaField(data, 'title') || "Creator Market",
        "description": readSchemaField(data, 'description') || "Creator-Brand Equity Partnership Marketplace",
        "url": readSchemaField(data, 'url') || baseUrl
      };
  }
};

// Sitemap generation
export const generateSitemap = (): string => {
  const baseUrl = 'https://creatormarket.io';
  const currentDate = new Date().toISOString().split('T')[0];
  
  const pages = [
    { url: '', priority: '1.0', changefreq: 'daily' },
    { url: '/for-creators', priority: '0.9', changefreq: 'weekly' },
    { url: '/for-brands', priority: '0.9', changefreq: 'weekly' },
    { url: '/how-it-works', priority: '0.8', changefreq: 'weekly' },
    { url: '/blog', priority: '0.7', changefreq: 'daily' },
    { url: '/resources', priority: '0.6', changefreq: 'weekly' },
    { url: '/press-kit', priority: '0.5', changefreq: 'monthly' },
    { url: '/privacy', priority: '0.3', changefreq: 'yearly' },
    { url: '/terms', priority: '0.3', changefreq: 'yearly' }
  ];

  const urlSet = pages.map(page => 
    `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlSet}
</urlset>`;
};

// Google Analytics 4 integration
export const initializeGA4 = (measurementId: string): void => {
  // Load gtag script
  const gtagScript = document.createElement('script');
  gtagScript.async = true;
  gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(gtagScript);

  // Initialize gtag
  const initScript = document.createElement('script');
  initScript.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${measurementId}', {
      page_title: document.title,
      page_location: window.location.href,
      send_page_view: true
    });
  `;
  document.head.appendChild(initScript);
};

// Track page views
export const trackPageView = (path: string, title?: string): void => {
  const gtag = typeof window !== 'undefined' ? (window as Window & { gtag?: (...args: unknown[]) => void }).gtag : undefined
  if (gtag) {
    gtag('config', import.meta.env.VITE_GA_MEASUREMENT_ID, {
      page_path: path,
      page_title: title || document.title,
      page_location: window.location.href
    });
  }
};

// Track custom events
export const trackEvent = (action: string, category: string, label?: string, value?: number): void => {
  const gtag = typeof window !== 'undefined' ? (window as Window & { gtag?: (...args: unknown[]) => void }).gtag : undefined
  if (gtag) {
    gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value
    });
  }
};