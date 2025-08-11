import { InstaContentType } from "@prisma/client";

const baseUrl = "https://graph.instagram.com/";

const normalizeUrl = (url: string): string => {
  const parsedUrl = new URL(url);
  return parsedUrl.origin + parsedUrl.pathname.replace(/\/$/, "");
};

const areLinksEqual = (link1: string, link2: string): boolean => {
  return normalizeUrl(link1) === normalizeUrl(link2);
};

export const getInstagramUser = async (token: string) => {
  try {
    const res = await fetch(
      `${baseUrl}me?fields=user_id,username,followers_count,account_type,follows_count,media_count&access_token=${token}`,
    );
    const data = await res.json();

    return data;
  } catch (error) {
    console.error("Error fetching accounts:", error);
  }
};

export const getMediaIdByPermalink = async (
  token: string,
  permalink: string,
) => {
  try {
    const account = await getInstagramUser(token);
    if (!account || !account.user_id) {
      throw new Error("Instagram account not found.");
    }

    let url = `${baseUrl}${account.user_id}/media?fields=permalink,id&access_token=${token}`;

    // TODO: optimize this to check for only few pages because the posts user put are recently posted
    while (url) {
      const res = await fetch(url);
      const data = await res.json();

      if (data.data) {
        const match = data.data.find((item: { permalink: string }) =>
          areLinksEqual(item.permalink, permalink),
        );
        if (match) {
          return match;
        }
      }
      url = data.paging?.next || null;
    }
  } catch (error) {
    console.error("Error fetching media:", error);
  }
};

// https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/
export const getAnalyticsByMediaId = async (
  token: string,
  mediaId: string,
  type: InstaContentType,
) => {
  try {
    let metrics = "";
    switch (type) {
      case InstaContentType.POST:
        metrics =
          "reach,saved,comments,follows,likes,profile_visits,shares,total_interactions";
        break;
      case InstaContentType.REEL:
        metrics = "reach,saved,comments,likes,shares,total_interactions";
        break;
      default:
        break;
    }

    console.log(`Requesting metrics for ${type}: ${metrics}`);

    // First get the media object to check if it has insights available
    const mediaResponse = await fetch(
      `${baseUrl}${mediaId}?fields=like_count,comments_count&access_token=${token}`,
    );
    const mediaData = await mediaResponse.json();
    console.log("Media basic data:", mediaData);

    const response = await fetch(
      `${baseUrl}${mediaId}/insights?metric=${metrics}&access_token=${token}`,
    );

    const data = await response.json();
    console.log("Instagram insights response:", data);

    if (data.error) {
      console.error(`Instagram API error for mediaId: ${mediaId}:`, data.error);
      // If insights fail but we have basic metrics, return those
      if (mediaData && !mediaData.error) {
        return {
          data: [
            {
              name: "likes",
              values: [{ value: mediaData.like_count || 0 }],
              title: "Likes",
              description: "Number of likes on the post",
            },
            {
              name: "comments",
              values: [{ value: mediaData.comments_count || 0 }],
              title: "Comments",
              description: "Number of comments on the post",
            },
          ],
        };
      }
    }

    return data;
  } catch (error) {
    console.error("Error fetching Instagram insights:", error);
    return null;
  }
};

export const exchangeShortToLongLivedToken = async (
  shortLivedToken: string,
) => {
  const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;
  if (!clientSecret) {
    throw new Error("Instagram client secret is not set.");
  }

  const longLivedUrl = `${baseUrl}access_token?grant_type=ig_exchange_token&client_secret=${clientSecret}&access_token=${shortLivedToken}`;

  const response = await fetch(longLivedUrl);
  const data = await response.json();

  if (!data.access_token) {
    throw new Error("Failed to obtain long-lived token.");
  }

  return {
    accessToken: data.access_token,
    expiryDate: new Date(Date.now() + data.expires_in * 1000),
  };
};

export function getInstagramStatus(
  instagramToken?: string | null,
  instagramTokenExpiry?: Date | null,
) {
  if (!instagramToken) {
    return {
      message: "Your Instagram account is not connected.",
      action: true,
      expired: false,
      buttonText: "Connect Instagram",
      textColor: "text-red-500",
    };
  }

  const isExpired = instagramTokenExpiry
    ? new Date(instagramTokenExpiry) < new Date()
    : true;

  if (isExpired) {
    return {
      message: "Your Instagram session has expired. Please reconnect.",
      action: true,
      expired: true,
      buttonText: "Reconnect",
      textColor: "text-primary",
    };
  }

  return {
    message: "Your Instagram account is connected.",
    action: false,
    expired: false,
    textColor: "text-green-500",
  };
}
