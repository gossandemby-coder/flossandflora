// Returns the Floss and Flora channel's latest uploads as JSON, read from YouTube's public feed.
// Served at /api/videos and cached at Netlify's edge for an hour.
const FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=UCxsASH9z7dzZ-lHzWoqa2FQ";

const decode = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
   .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim();

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const get = (re) => decode((e.match(re) || [])[1]);
    return {
      id: get(/<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: get(/<title>([^<]*)<\/title>/),
      published: get(/<published>([^<]+)<\/published>/),
      // First paragraph only; the rest of each description is the disclaimer and sources.
      description: get(/<media:description>([\s\S]*?)<\/media:description>/).split(/\n\s*\n/)[0],
    };
  });
}

export default async () => {
  try {
    const res = await fetch(FEED);
    if (!res.ok) throw new Error(`feed returned ${res.status}`);
    const videos = parseFeed(await res.text());
    return Response.json({ videos }, {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return Response.json({ error: "Could not load the video list right now." }, { status: 502 });
  }
};

export const config = { path: "/api/videos" };
