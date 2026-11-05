import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";

const adapter = new MCPAdapter({
  servers: {
    // Local server: adapter spawns it as a child process (stdio)
    calender: {
      command: "node",
      args: ["server.js"],
    },

    // Remote server: Streamable HTTP is the default for a URL
    docs: {
      url: "https://docs.langchain.com/mcp",
    },
  },
});

const tools = await adapter.listTools();

console.log(tools);

const agent = createAgent({
  model,
  tools: [...tools],
});
