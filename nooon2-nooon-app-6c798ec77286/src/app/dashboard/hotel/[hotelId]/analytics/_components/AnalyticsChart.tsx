"use client";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from "chart.js";
import { useSearchParams, usePathname } from "next/navigation";
import AnalyticsChartFilters from "./AnalyticsChartFilters";
import { Card } from "@/components/ui/card";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  Users,
  Eye,
  BarChart3,
  InfoIcon,
  XIcon,
  ArrowRight,
} from "lucide-react";
import { UpdateAnalyticsButton } from "@/components/analytics/UpdateAnalyticsButton";
import { useState, useEffect } from "react";
import Link from "next/link";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

interface StatCardProps {
  label: string;
  value: number;
  description: string;
  percentageChange?: number;
  icon: React.ElementType;
}

function StatCard({
  label,
  value,
  description,
  percentageChange,
  icon: Icon,
}: StatCardProps) {
  const isPositive = percentageChange ? percentageChange >= 0 : true;
  const formattedPercentage = percentageChange
    ? Math.abs(percentageChange).toFixed(1)
    : undefined;

  return (
    <div className="space-y-2 rounded-lg bg-gray-50 p-6">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-gray-500" />
        {percentageChange !== undefined && (
          <div
            className={`flex items-center gap-1 text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}
          >
            {isPositive ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowDownIcon className="h-4 w-4" />
            )}
            <span>{formattedPercentage}%</span>
          </div>
        )}
      </div>
      <div>
        <h3 className="text-lg font-medium text-gray-700">{label}</h3>
        <p className="text-3xl font-bold text-gray-900">
          {value.toLocaleString()}
        </p>
      </div>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function AnalyticsChart({ campaigns }: { campaigns: any }) {
  const [showNote, setShowNote] = useState(true);
  const [trendViewMode, setTrendViewMode] = useState<"reach" | "interaction">(
    "reach",
  );

  useEffect(() => {
    const noteHidden = sessionStorage.getItem("analyticsNoteHidden");
    if (noteHidden === "true") {
      setShowNote(false);
    }
  }, []);

  const hideNote = () => {
    setShowNote(false);
    sessionStorage.setItem("analyticsNoteHidden", "true");
  };

  const pathname = usePathname();
  const isDashboard = !pathname.includes("/analytics");
  const searchParams = useSearchParams();

  const selectedMetrics = isDashboard
    ? ["reach", "impressions", "likes", "comments", "shares"]
    : searchParams.get("metrics")?.split(",") || [];

  const selectedPeriod = isDashboard
    ? "90days" // Use 90 days for dashboard by default
    : searchParams.get("period") || "7days";

  const selectedCampaign = isDashboard
    ? "all"
    : searchParams.get("campaign") || "all";

  const processChartData = (
    campaigns: any,
    selectedMetrics: string[],
    period: string,
  ) => {
    const groupedData: { [key: string]: { [key: string]: number } } = {};
    const reachMetrics = ["reach", "impressions"]; // Visibility metrics
    const interactionMetrics = [
      "likes",
      "comments",
      "shares",
      "saved",
      "follows",
    ]; // User actions

    // First, collect all data from campaigns
    campaigns
      .filter(
        (c: any) => selectedCampaign === "all" || c.id === selectedCampaign,
      )
      .forEach((campaign: any) => {
        campaign.deals.forEach((deal: any) => {
          deal.instaContents.forEach((content: any) => {
            content.InstaContentInsightHistory.forEach((insight: any) => {
              if (
                !selectedMetrics.includes(insight.name) &&
                !(
                  insight.name === "plays" &&
                  selectedMetrics.includes("impressions")
                )
              ) {
                return;
              }

              const insightDate = new Date(insight.date);
              const dateKey = insightDate.toISOString().split("T")[0]; // YYYY-MM-DD format

              const metricName =
                insight.name === "plays" ? "impressions" : insight.name;

              if (!groupedData[metricName]) {
                groupedData[metricName] = {};
              }

              // Sum values for the same date and metric
              groupedData[metricName][dateKey] =
                (groupedData[metricName][dateKey] || 0) + insight.value;
            });
          });
        });
      });

    // Calculate the date range based on selected period
    const now = new Date();
    const startDate = (() => {
      switch (period) {
        case "7days":
          return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        case "30days":
          return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        case "60days":
          return new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
        case "90days":
          return new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        default:
          return new Date(0);
      }
    })();

    // Generate all dates in the range to ensure continuous data
    const allDates: string[] = [];
    const endDate = new Date();
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      allDates.push(currentDate.toISOString().split("T")[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Sort dates to ensure chronological order
    allDates.sort();

    // Fill in missing dates with the previous value or 0
    const filledData: { [key: string]: { [key: string]: number } } = {};

    selectedMetrics.forEach((metric) => {
      filledData[metric] = {};
      let prevValue = 0;
      allDates.forEach((date) => {
        if (groupedData[metric] && groupedData[metric][date] !== undefined) {
          filledData[metric][date] = groupedData[metric][date];
          prevValue = groupedData[metric][date];
        } else {
          filledData[metric][date] = prevValue;
        }
      });
    });

    // Create datasets for the line charts
    const performanceDatasets = [
      ...(trendViewMode === "reach"
        ? [...reachMetrics, "likes"] // Show reach, impressions, and likes
        : interactionMetrics.filter((metric) => metric !== "likes")), // Show only comments and shares
    ]
      .filter((metric) => selectedMetrics.includes(metric))
      .map((metric) => ({
        label: metric.charAt(0).toUpperCase() + metric.slice(1),
        data: allDates.map((date) => filledData[metric]?.[date] || 0),
        borderColor: getColor(metric, 1),
        backgroundColor: getColor(metric, 0.2),
        tension: 0.3,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }));

    // Calculate totals for overview stats
    const metricTotals = {} as { [key: string]: number };
    Object.entries(filledData).forEach(([metric, data]) => {
      // For totals, we want the latest cumulative value for each metric, not the sum
      const latestValues = Object.entries(data).sort(
        (a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime(),
      );

      if (latestValues.length > 0) {
        // Use the most recent value as the total
        metricTotals[metric] = latestValues[0][1];
      } else {
        metricTotals[metric] = 0;
      }
    });

    return {
      labels: allDates,
      overviewDatasets: selectedMetrics
        .filter(
          (metric) =>
            reachMetrics.includes(metric) ||
            interactionMetrics.includes(metric),
        )
        .map((metric) => ({
          label: metric.charAt(0).toUpperCase() + metric.slice(1),
          total: metricTotals[metric] || 0,
          percentageChange: 0,
        })),
      engagementDatasets: selectedMetrics
        .filter((metric) => interactionMetrics.includes(metric))
        .map((metric) => ({
          label: metric.charAt(0).toUpperCase() + metric.slice(1),
          total: metricTotals[metric] || 0,
        })),
      performanceDatasets,
      totalEngagement: selectedMetrics
        .filter((metric) => interactionMetrics.includes(metric))
        .reduce((sum, metric) => sum + (metricTotals[metric] || 0), 0),
      trendData: {
        labels: allDates,
        datasets: performanceDatasets,
      },
    };
  };

  const getColor = (metric: string, opacity = 1) => {
    const colors = {
      likes: `rgba(255, 99, 132, ${opacity})`,
      reach: `rgba(54, 162, 235, ${opacity})`,
      shares: `rgba(255, 206, 86, ${opacity})`,
      comments: `rgba(75, 192, 192, ${opacity})`,
      saved: `rgba(153, 102, 255, ${opacity})`,
    } as const;

    return (
      colors[metric as keyof typeof colors] || `rgba(153, 102, 255, ${opacity})`
    );
  };

  const chartData = processChartData(
    campaigns,
    selectedMetrics,
    selectedPeriod,
  );

  // Calculate engagement totals for the bar chart
  const engagementData = {
    labels: ["Likes", "Comments", "Shares", "Saved"].filter((label) =>
      selectedMetrics.includes(label.toLowerCase()),
    ),
    datasets: [
      {
        label: "Likes",
        yAxisID: "y",
        data: ["likes", "", "", ""].map((metric) => {
          if (metric === "") return 0;
          const dataset = chartData.engagementDatasets.find(
            (d) => d.label.toLowerCase() === metric,
          );
          return dataset ? dataset.total : 0;
        }),
        backgroundColor: getColor("likes", 0.5),
        borderColor: getColor("likes", 1),
        borderWidth: 1,
      },
      {
        // Other metrics dataset (secondary y-axis)
        label: "Other Interactions",
        yAxisID: "y1",
        data: ["", "comments", "shares", "saved"].map((metric) => {
          if (metric === "") return 0;
          const dataset = chartData.engagementDatasets.find(
            (d) => d.label.toLowerCase() === metric,
          );
          return dataset ? dataset.total : 0;
        }),
        backgroundColor: ["comments", "shares", "saved"].map((metric) =>
          getColor(metric, 0.5),
        ),
        borderColor: ["comments", "shares", "saved"].map((metric) =>
          getColor(metric, 1),
        ),
        borderWidth: 1,
      },
    ],
  };

  // Modify performanceData for dashboard view
  const performanceData = isDashboard
    ? {
        // For dashboard view, we'll show a reduced dataset but maintain value continuity
        labels: chartData.trendData.labels.filter(
          (_, index) =>
            index % 7 === 0 || index === chartData.trendData.labels.length - 1,
        ),
        datasets: chartData.trendData.datasets.map((dataset) => {
          // Create a sampled dataset for cleaner dashboard view
          const sampledData: number[] = [];
          const sampledLabels: string[] = chartData.trendData.labels.filter(
            (_, index) =>
              index % 7 === 0 ||
              index === chartData.trendData.labels.length - 1,
          );

          // Keep track of which indices we're including
          const includedIndices = chartData.trendData.labels
            .map((_, index) =>
              index % 7 === 0 || index === chartData.trendData.labels.length - 1
                ? index
                : -1,
            )
            .filter((idx) => idx !== -1);

          // Sample weekly data points while maintaining the actual values
          includedIndices.forEach((index) => {
            sampledData.push(dataset.data[index]);
          });

          return {
            ...dataset,
            data: sampledData,
            pointRadius: 4, // Larger points for better visibility
            borderWidth: 3, // Thicker lines
            fill: false, // No fill
          };
        }),
      }
    : {
        labels: chartData.trendData.labels,
        datasets: chartData.trendData.datasets,
      };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          {!isDashboard && (
            <h1 className="text-2xl font-bold">Analytics Overview</h1>
          )}
          {!isDashboard && (
            <p className="text-gray-500">
              Track your hotel&apos;s performance and engagement metrics
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          {!isDashboard && <AnalyticsChartFilters campaigns={campaigns} />}
        </div>
      </div>

      {showNote && (
        <div className="mb-4 flex items-start justify-between rounded-md bg-blue-50 p-3 text-sm text-blue-700">
          <div className="flex items-center gap-2">
            <InfoIcon className="h-5 w-5 flex-shrink-0" />
            <p>
              <strong>Note:</strong> Instagram analytics data typically takes
              24-48 hours to become available for new posts. Recently added
              content may not show analytics immediately.
            </p>
          </div>
          <button
            onClick={hideNote}
            className="ml-2 rounded-full p-1 hover:bg-blue-100"
            aria-label="Dismiss note"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {!chartData || (selectedMetrics.length === 0 && !isDashboard) ? (
        <p className="mt-8 text-center text-xl text-gray-600">
          No analytics data available. Please select metrics.
        </p>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {isDashboard ? (
              <>
                {chartData.overviewDatasets
                  .filter((dataset) =>
                    ["Reach", "Impressions"].includes(dataset.label),
                  )
                  .map((dataset) => (
                    <StatCard
                      key={dataset.label}
                      label={dataset.label}
                      value={dataset.total}
                      description={
                        dataset.label === "Reach"
                          ? "Unique accounts reached"
                          : "Total content views"
                      }
                      icon={dataset.label === "Reach" ? Users : Eye}
                    />
                  ))}
                <StatCard
                  label="Total Engagement"
                  value={chartData.totalEngagement}
                  description="Overall engagement rate"
                  icon={BarChart3}
                />
              </>
            ) : (
              <>
                {chartData.overviewDatasets.map((dataset) => (
                  <StatCard
                    key={dataset.label}
                    label={dataset.label}
                    value={dataset.total}
                    description={
                      dataset.label === "Reach"
                        ? "Unique accounts reached"
                        : dataset.label === "Impressions"
                          ? "Total content views"
                          : "Total interactions"
                    }
                    icon={
                      dataset.label === "Reach"
                        ? Users
                        : dataset.label === "Impressions"
                          ? Eye
                          : BarChart3
                    }
                  />
                ))}
              </>
            )}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold">
                Engagement Breakdown
              </h3>
              <Bar
                data={engagementData}
                options={{
                  responsive: true,
                  interaction: {
                    mode: "index" as const,
                    intersect: true,
                  },
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      filter: function (tooltipItem) {
                        return tooltipItem.raw !== null;
                      },
                      callbacks: {
                        label: function (context) {
                          if (context.raw === null) return "";
                          const metricName = context.label;
                          return `${metricName}: ${context.parsed.y}`;
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      type: "linear" as const,
                      display: true,
                      position: "left" as const,
                      title: {
                        display: true,
                        text: "Likes",
                      },
                      grid: {
                        drawOnChartArea: false,
                      },
                    },
                    y1: {
                      type: "linear" as const,
                      display: true,
                      position: "right" as const,
                      title: {
                        display: true,
                        text: "Other Interactions",
                      },
                      grid: {
                        drawOnChartArea: false,
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Performance Trend</h3>
                {!isDashboard && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setTrendViewMode("reach")}
                      className={`rounded px-3 py-1 ${
                        trendViewMode === "reach"
                          ? "bg-primary text-white"
                          : "bg-gray-100"
                      }`}
                    >
                      Reach & Visibility
                    </button>
                    <button
                      onClick={() => setTrendViewMode("interaction")}
                      className={`rounded px-3 py-1 ${
                        trendViewMode === "interaction"
                          ? "bg-primary text-white"
                          : "bg-gray-100"
                      }`}
                    >
                      User Interactions
                    </button>
                  </div>
                )}
              </div>
              <Line
                data={performanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: "top" as const,
                      labels: {
                        usePointStyle: true,
                        boxWidth: 10,
                      },
                    },
                    tooltip: {
                      mode: "index" as const,
                      intersect: false,
                      callbacks: {
                        title: function (
                          tooltipItems: Array<{ label: string }>,
                        ) {
                          // Format the date for better readability
                          if (tooltipItems.length > 0) {
                            const date = new Date(tooltipItems[0].label);
                            return date.toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            });
                          }
                          return "";
                        },
                        label: function (context: {
                          dataset: { label?: string };
                          parsed: { y: number | null };
                        }) {
                          // Format values with commas for thousands
                          let label = context.dataset.label || "";
                          if (label) {
                            label += ": ";
                          }
                          if (context.parsed.y !== null) {
                            label += context.parsed.y.toLocaleString();
                          }
                          return label;
                        },
                      },
                    },
                  },
                  scales: {
                    x: {
                      grid: {
                        display: false,
                      },
                      ticks: {
                        maxTicksLimit: isDashboard
                          ? 5
                          : selectedPeriod === "7days"
                            ? 7
                            : selectedPeriod === "30days"
                              ? 8
                              : selectedPeriod === "60days"
                                ? 10
                                : 12,
                        font: {
                          size: 10,
                        },
                      },
                    },
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: "rgba(0, 0, 0, 0.05)",
                      },
                      ticks: {
                        precision: 0,
                        font: {
                          size: 10,
                        },
                      },
                    },
                  },
                  elements: {
                    line: {
                      tension: 0.3, // Smooth curves
                      borderWidth: 2, // Thicker lines
                    },
                    point: {
                      radius: isDashboard ? 3 : 2,
                      hoverRadius: 6,
                      borderWidth: 2,
                    },
                  },
                  interaction: {
                    mode: "nearest",
                    axis: "x",
                    intersect: false,
                  },
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
