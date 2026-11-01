import { getApiKey, getSettingFiles, saveApiKey } from "./utils/file.utils.js";
import rl from "./utils/readline.js";
import initGraph from "./ai/graph/graph.js";

async function main() {
  const settings = await getSettingFiles();

  if (!settings.apiKey) {
    const apiKey = await rl.question("Please Enter you API key: ");
    await saveApiKey(apiKey);
  }

  const response = await getApiKey();

  if (response.error) {
    console.log("Invalid or expired api key");

    const apiKey = await rl.question("Please Enter you API key: ");
    await saveApiKey(apiKey);
    return main();
  }

  const apiKey = response.apiKey;

  await initGraph();

  rl.close();
}

export default main;
