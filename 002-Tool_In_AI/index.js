import { ChatGoogle } from "@langchain/google";
import rl from "readline/promises";
import dotenv from "dotenv";
import * as z from "zod";
import { tool, createAgent } from "langchain";
dotenv.config();

const events = [];

const createEventTool = tool(
  async function ({ date, title, description }) {
    events.push({
      date,
      title,
      description,
    });

    return "Event created";
  },
  {
    name: "createEvent",
    description: "Creates a new event with a date, title, and description",
    schema: z.object({
      date: z.string(),
      title: z.string(),
      description: z.string(),
    }),
  },
);

const getEventTool = tool(
  async function ({}) {
    return events;
  },
  {
    name: "getEventTool",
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

let messages = [];

const agent = createAgent({
  model,
  tools: [createEventTool, getEventTool],
});

while (true) {
  const userInput = await readline.question("Enter your input: ");

  if (userInput === "exit") break;

  messages.push({
    role: "user",
    content: userInput,
  });

  const stream = await agent.stream({ messages }, { streamMode: "messages" });

  let aiMessage = "";

  process.stdout.write("AI : ");
  for await (const [chunk, metadata] of stream) {
    if (typeof chunk.content === "string") {
      process.stdout.write(chunk.content);
      aiMessage += chunk.content;
    }
  }

  messages.push({
    role: "assistant",
    content: aiMessage,
  });

  console.log("\n");
}

readline.close();
