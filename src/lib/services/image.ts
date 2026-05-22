/**
 * Stock image service using Unsplash API (free tier: 50 req/hr).
 * Falls back to curated hardcoded images if API unavailable.
 */

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

interface StockImageResult {
  url: string;
  thumbnailUrl: string;
  alt: string;
  credit: string;
  source: string;
}

const FALLBACK_IMAGES: Record<string, StockImageResult> = {
  default: {
    url: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400",
    alt: "Freelancer working at laptop with coffee",
    credit: "Andrew Neel / Unsplash",
    source: "fallback",
  },
  coffee: {
    url: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400",
    alt: "Coffee beans and brewing",
    credit: "Mike Kenneally / Unsplash",
    source: "fallback",
  },
  technology: {
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",
    alt: "Technology and circuitry",
    credit: "Alexandre Debiève / Unsplash",
    source: "fallback",
  },
  philippines: {
    url: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=800",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=400",
    alt: "Beautiful Philippines landscape",
    credit: "Cris Tagupa / Unsplash",
    source: "fallback",
  },
  writing: {
    url: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400",
    alt: "Person writing with pen",
    credit: "Aaron Burden / Unsplash",
    source: "fallback",
  },
};

export async function findStockImage(
  query: string
): Promise<StockImageResult> {
  // Try Unsplash API first
  if (UNSPLASH_ACCESS_KEY) {
    try {
      const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
          query
        )}&per_page=1&orientation=landscape`,
        {
          headers: {
            Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        if (data.results?.length > 0) {
          const photo = data.results[0];
          return {
            url: photo.urls.regular,
            thumbnailUrl: photo.urls.small,
            alt: photo.alt_description || query,
            credit: `${photo.user.name} / Unsplash`,
            source: "unsplash",
          };
        }
      }
    } catch (err) {
      console.warn("[stock-image] Unsplash API failed, using fallback:", err);
    }
  }

  // Fallback: match query to curated images
  const lowerQuery = query.toLowerCase();
  for (const [key, image] of Object.entries(FALLBACK_IMAGES)) {
    if (key !== "default" && lowerQuery.includes(key)) {
      return image;
    }
  }

  return FALLBACK_IMAGES.default;
}
