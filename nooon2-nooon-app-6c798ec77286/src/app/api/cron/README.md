# Instagram Analytics Cron Jobs

This directory contains cron jobs related to Instagram analytics data.

## Available Cron Jobs

### 1. fetch-insights

This job fetches fresh Instagram insights data for all influencer content that has a media ID. It:

- Retrieves analytics from Instagram for each piece of content
- Stores current analytics in `InstaContentInsight` table
- Creates historical records in `InstaContentInsightHistory` table
- Updates campaign analytics summaries

**Schedule:** Daily (recommended)

### 2. archive-insights

This job manages older insights data by marking records as "archived" after they're 90+ days old. This is needed because:

- Instagram only provides analytics for the last 90 days
- We want to preserve historical data even after it's no longer available from Instagram
- Archiving helps maintain performance while keeping data accessible

**Schedule:** Weekly (recommended)

## Implementation Details

### Data Retention Strategy

We use an "archiving" approach rather than deletion:

1. All insights are stored in the `InstaContentInsightHistory` table with timestamps
2. The `archived` flag marks data older than 90 days
3. The main query filters out archived data for better performance
4. Historical data remains available for detailed analysis when needed

### Setting Up Cron Jobs

These endpoints should be called by a scheduling service (like Vercel Cron Jobs):

```
# Daily fetch of fresh insights
0 1 * * * curl -X GET https://your-domain.com/api/cron/fetch-insights -H "Authorization: Bearer YOUR_CRON_SECRET"

# Weekly archiving of old insights
0 2 * * 0 curl -X GET https://your-domain.com/api/cron/archive-insights -H "Authorization: Bearer YOUR_CRON_SECRET"
```

Make sure to set the `CRON_SECRET` environment variable to secure these endpoints.
