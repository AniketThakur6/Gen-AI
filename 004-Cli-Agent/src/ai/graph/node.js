import { ChatGoogle } from "@langchain/google";
import { getApiKey } from "../../utils/file.utils.js";
import { upsertFilesTool, readFilesTool, listFilesTool } from "../tools/file.tool.js";
import * as filesTools from "../tools/file.tool.js";
import rl from "../../utils/readline.js";
import { ToolMessage } from "langchain";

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

  const modelWithTool = model.bindTools([upsertFilesTool, readFilesTool, listFilesTool]);

  const stream = await modelWithTool.stream(state.messages);

  process.stdout.write("[AI]: ");

  let aiMessage = null;

  for await (const chunk of stream) {
    process.stdout.write(chunk.text);

    if (!aiMessage) aiMessage = chunk;
    else aiMessage = aiMessage.concat(chunk);
  }

  process.stdout.write("\n");

  return {
    messages: [...state.messages, aiMessage],
  };
}

/**
 * tool node
 */

export async function ToolNode(state, config) {
  const messages = state.messages;
  const lastMessage = state.messages[state.messages.length - 1];
  const toolCalls = lastMessage.tool_calls;

  const toolResults = [];

  for (const toolCall of toolCalls) {
    switch (toolCall.name) {
      case "upsertFilesTool":
        process.stdout.write(
          `[Tool]: Updating/creating files ${JSON.stringify(toolCall.args.files.map((f) => f.path).join(","))}\n`,
        );
        const userInput = await rl.question("Do you want to proceed? (yes/no) : ");
        if (userInput.toLowerCase() !== "yes") {
          process.stdout.write("Aborting file update.\n");
          return {
            messages: [
              ...messages,
              new ToolMessage({
                content: "User Aborted file update/create",
                tool_call_id: toolCall.id,
              }),
            ],
          };
        }
        const result = await filesTools.upsertFilesTool.invoke(toolCall);
        toolResults.push(result);
        break;

      case "readFilesTool":
        process.stdout.write(
          `[Tool]: Reading files ${JSON.stringify(toolCall.args.files.map((f) => f.path).join(", "))}\n`,
        );
        const readResult = await filesTools.readFilesTool.invoke(toolCall);
        toolResults.push(readResult);
        break;

      case "listFilesTool":
        process.stdout.write(`[Tool]: Listing files\n`);
        const listResult = await filesTools.listFilesTool.invoke(toolCall);
        toolResults.push(listResult);
        break;
    }
  }

  /**
   * without premission of user code
   */
  // const toolResults = await Promise.all(
  //   toolCalls.map(async (toolCall) => {
  //     return await filesTools[toolCall.name].invoke(toolCall);
  //   }),
  // );

  return {
    messages: [...state.messages, ...toolResults],
  };
}
