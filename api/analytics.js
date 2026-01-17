import { BetaAnalyticsDataClient } from "@google-analytics/data";

const client = new BetaAnalyticsDataClient({
  credentials: {
    client_email: process.env.GA_CLIENT_EMAIL,
    private_key: process.env.GA_PRIVATE_KEY.replace(/\\n/g, "\n"),
  },
});

export default async function handler(req, res) {
  try {
    const propertyId = process.env.GA_PROPERTY_ID;

    const [active] = await client.runRealtimeReport({
      property: `properties/${propertyId}`,
      metrics: [{ name: "activeUsers" }],
    });

    const [totals] = await client.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: "2020-01-01", endDate: "today" }],
      metrics: [
        { name: "totalUsers" },
        { name: "screenPageViews" },
      ],
    });

    res.status(200).json({
      activeUsers: active.rows?.[0]?.metricValues?.[0]?.value || 0,
      totalUsers: totals.rows?.[0]?.metricValues?.[0]?.value || 0,
      pageViews: totals.rows?.[0]?.metricValues?.[1]?.value || 0,
    });
  } catch (e) {
    res.status(500).json({ error: "Analytics error" });
  }
}
