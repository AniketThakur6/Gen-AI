import { ChatGoogle } from "@langchain/google";
import rl from "readline/promises";
import dotenv from "dotenv";
import * as z from "zod";
import { tool } from "langchain";
import { StateGraph, START, END } from "@langchain/langgraph";
dotenv.config();

const events = [];

const createEventTool = tool(
  async function ({ date, title, description }) {
    events.push({
      date,
      title,
      description,
    });

    return events;
  },
  {
    name: "createEventTool",
    description: "Creates a new event with a date, title, and description",
    schema: z.object({
      date: z.string(),
      title: z.string(),
      description: z.string(),
    }),
  },
);

const getEventsTool = tool(
  async function ({}) {
    return events;
  },
  {
    name: "getEventsTool",
    description: "Retrieves all events",
    schema: z.object({}),
  },
);

const readline = rl.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const model = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
});

// –––––––––––––––– LLM Node –––––––––––––––– //
async function LLMNode(state) {
  console.log("LLMNode state: ", state);

  return {
    messages: [
      ...state.messages,
      {
        role: "assistant",
        content: "hello, user !",
      },
    ],
  };
}

const graph = new StateGraph(
  z.object({
    messages: z.array(z.any()),
  }),
)
  .addNode("LLMNode", LLMNode)
  .addEdge(START, "LLMNode")
  .addEdge("LLMNode", END)
  .compile();

const graphRes = await graph.invoke({
  messages: [
    {
      role: "user",
      content: "hello, world !",
    },
  ],
});

console.log("Graph results: ", graphRes);
