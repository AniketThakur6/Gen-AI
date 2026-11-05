import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod";

const Events = [];

//-----mcp server -----//
const server = new McpServer({ name: "calender-server", version: "1.0.0" });

server.registerTool(
  "calender-server",
  {
    description: "create a new calender event",
    inputSchema: z.object({
      title: z.string().describe("Title of the event"),
      start: z.string().describe("start time of the event"),
      end: z.string().describe("end time of the event"),
    }),
  },
  async function ({ title, start, end }) {
    const event = { title, start, end };
    Events.push(event);
    return {
      content: [
        {
          type: "text",
          text: `Event created: ${title} from ${start} to ${end}`
        },
      ],
    };
  },
);


const transport = new StdioServerTransport();
await server.connect(transport);