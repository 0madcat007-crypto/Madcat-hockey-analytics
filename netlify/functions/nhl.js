
// MADCAT NHL relay: route only to the two public NHL API hosts.
exports.handler = async (event) => {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "public, max-age=30",
    "access-control-allow-origin": "*"
  };

  try {
    const rawPath = event.queryStringParameters?.path || "/score/now";

    if (!rawPath.startsWith("/") || rawPath.startsWith("//") || rawPath.includes("..")) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid NHL API path" })
      };
    }

    const isStats = rawPath.startsWith("/stats/");
    const base = isStats
      ? "https://api.nhle.com/stats/rest/en"
      : "https://api-web.nhle.com/v1";

    const upstreamPath = isStats
      ? rawPath.slice("/stats".length)
      : rawPath;

    const url = base + upstreamPath;

    const upstream = await fetch(url, {
      headers: {
        "accept": "application/json",
        "user-agent": "MADCAT-Hockey-Analytics/0.8"
      }
    });

    const body = await upstream.text();

    return {
      statusCode: upstream.status,
      headers,
      body
    };

  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({
        error: "NHL upstream request failed",
        detail: String(error)
      })
    };
  }
};
