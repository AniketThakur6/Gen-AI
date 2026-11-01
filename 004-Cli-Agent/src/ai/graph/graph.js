import { StateGraph, START, END } from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "langchain";
import { LLMNode } from "./node.js";
import rl from "../../../utils/readline.js";
import * as z from "zod";

const stateFormat = z.object({
  messages: z.array(z.any()),
});

const graph = new StateGraph(stateFormat)
  .addNode("LLMNode", LLMNode)
  .addEdge(START, "LLMNode")
  .addEdge("LLMNode", END)
  .compile();

let messages = [new SystemMessage(`
  - You always respond under 10 words.
  - This is the absolute path ${process.cwd()}
  `)];

export default async function initGraph() {
  while (true) {
    const userInput = await rl.question("[User]: ");

    if (userInput.toLowerCase() === "/bye") break;

    messages.push(new HumanMessage(userInput));

    const response = await graph.invoke({ messages }, { context: { username: "bola" } });

    messages = response.messages;
  }
}
