
exports.handler = async (event) => {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*"
  };

  try {
    const rawPath =
      event.queryStringParameters?.path || "/score/now";

    if (
      !rawPath.startsWith("/") ||
      rawPath.startsWith("//") ||
      rawPath.includes("..")
    ) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid NHL API path" })
      };
    }

    const url =
      "https://api-web.nhle.com/v1" + rawPath;

    const upstream = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": "MADCAT-Hockey-Analytics/0.7"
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
