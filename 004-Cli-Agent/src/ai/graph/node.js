import { ChatGoogle } from "@langchain/google";
import { getApiKey } from "../../utils/file.utils.js";
import { AIMessage } from "langchain";
import { upsertFilesTool } from "../tools/file.tool.js";

/**
 * handle the LLM Node logic for the state graph.
 * @param{object} state
 * @returns {promise<object>}
 *  */

export async function LLMNode(state, config) {
  const model = new ChatGoogle({
    model: "gemini-3.5-flash-lite",
    apiKey: (await getApiKey()).apiKey,
  });

  const modelWithTool = model.bindTools([upsertFilesTool]);

  const stream = await modelWithTool.stream(state.messages);

  process.stdout.write("[AI]: ");

  let aiMessage = "";

  for await (const chunk of stream) {
    process.stdout.write(chunk.text);
    aiMessage += chunk.text;
  }

  process.stdout.write("\n");

  return {
    messages: [...state.messages, new AIMessage(aiMessage)],
  };
}
