import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getWishlist, getGameDetails } from "@/lib/steam-client";

export type WishlistDiscountItem = {
  appid: number;
  name: string;
  headerImage: string;
  originalPrice: string;
  finalPrice: string;
  discountPercent: number;
  storeUrl: string;
  dateAdded: number;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const steamId = searchParams.get("steamId");

  if (!steamId) {
    return NextResponse.json(
      { error: "Steam ID is required" },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const apiKey = cookieStore.get("steam_api_key")?.value;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 401 }
    );
  }

  try {
    // Fetch wishlist items
    const wishlistItems = await getWishlist({ steamId, apiKey });

    if (wishlistItems.length === 0) {
      return NextResponse.json({ items: [], message: "No wishlist items found" });
    }

    // Fetch price details for wishlist games (limit to first 20 to avoid rate limiting)
    const itemsToCheck = wishlistItems.slice(0, 20);
    const discountedItems: WishlistDiscountItem[] = [];

    // Process in batches of 5 to avoid rate limiting
    const BATCH_SIZE = 5;
    for (let i = 0; i < itemsToCheck.length; i += BATCH_SIZE) {
      const batch = itemsToCheck.slice(i, i + BATCH_SIZE);
      
      const batchResults = await Promise.all(
        batch.map(async (item) => {
          try {
            const details = await getGameDetails(String(item.appid));
            
            if (
              details &&
              details.price_overview &&
              details.price_overview.discount_percent > 0
            ) {
              return {
                appid: item.appid,
                name: details.name,
                headerImage: details.header_image,
                originalPrice: details.price_overview.initial_formatted || 
                  `$${(details.price_overview.initial / 100).toFixed(2)}`,
                finalPrice: details.price_overview.final_formatted || 
                  `$${(details.price_overview.final / 100).toFixed(2)}`,
                discountPercent: details.price_overview.discount_percent,
                storeUrl: `https://store.steampowered.com/app/${item.appid}`,
                dateAdded: item.date_added,
              } as WishlistDiscountItem;
            }
            return null;
          } catch {
            return null;
          }
        })
      );

      discountedItems.push(
        ...batchResults.filter((item): item is WishlistDiscountItem => item !== null)
      );

      // Small delay between batches
      if (i + BATCH_SIZE < itemsToCheck.length) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }

    // Sort by discount percentage (highest first)
    discountedItems.sort((a, b) => b.discountPercent - a.discountPercent);

    return NextResponse.json({
      items: discountedItems,
      totalWishlistCount: wishlistItems.length,
      checkedCount: itemsToCheck.length,
    });
  } catch (error) {
    console.error("Error fetching wishlist discounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist discounts" },
      { status: 500 }
    );
  }
}
