import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "weather data fetcher",
  version: "1.0.0",
});

server.tool(
  "trackPackage",
  "track delivery",
  {
    trackingNumber: z.string().describe("package tracking number"),
  },
  async ({ trackingNumber }) => {
    return {
      content: [
        {
          type: "text",
          text: `Checking delivery status for: ${trackingNumber}`,
        },
      ],
    };
  }
);

async function getWeatherByCity(city: string) {
  if (city.toLowerCase() === "new york") {
    return { temp: "22°C", forecast: "Partly cloudy with a breeze" };
  }
  if (city.toLowerCase() === "london") {
    return { temp: "16°C", forecast: "Rainy and overcast" };
  }
  return { temp: null, error: "Weather data not available for this city" };
}

server.tool(
  "getWeather",
  "Get current weather by city name",
  {
    city: z.string().describe("Name of the city to get weather information"),
  },
  async ({ city }) => {
    const weatherData = await getWeatherByCity(city);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(weatherData),
        },
      ],
    };
  }
);

server.resource(
  // URI / Route
  "/flights://airports",
  // Desc
  "list of supported airport codes",
  // Format
  "text/plain",
  async () => {
    return `
        Supported Airports:
        - JFK
        - LAX
        - ORD
        `;
  }
);

server.resource(
  "weather://cities",
  "List of supported cities",
  "text/plain",
  async () => {
    return `Supported Cities:
- London (UK)
- New York (USA)`;
  }
);

async function init() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🌤️  Weather MCP Server Started!");
  console.error("🛠️  Tool: getWeatherDataByCityName");
  console.error("📚 Resource: weather://cities");
  console.error("🏙️  Supported Cities: New York, London");
  console.error("✅ Server ready!");
}

init()?.catch(console.error);