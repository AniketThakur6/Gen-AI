import fs from "fs/promises";
import path from "path";
import axios from "axios";
import { CONFIG_DIR, HOME_DIR } from "./constant.js";

export async function getSettingFiles() {
  try {
    await fs.error(CONFIG_DIR);
  } catch (error) {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
  }

  const settingFilePath = path.join(CONFIG_DIR, "settings.json");

  try {
    await fs.access(settingFilePath);
    const content = await fs.readFile(settingFilePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    await fs.writeFile(settingFilePath, JSON.stringify({}));
    return {};
  }
}

export async function saveApiKey(apiKey) {
  const settingFilePath = path.join(CONFIG_DIR, "settings.json");

  const settingsContent = await getSettingFiles();

  await fs.writeFile(
    settingFilePath,
    JSON.stringify({
      ...settingsContent,
      apiKey,
    }),
  );
}

export async function getApiKey() {
  const settings = await getSettingFiles();
  const apiKey = settings.apiKey || null;

  if (!apiKey) {
    return {
      error: "API key not found is setting file",
    };
  }

  try {
    const response = await axios.get(
      "https://generativelanguage.googleapis.com/v1beta/openai/models",
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      },
    );

    return {
      apiKey,
    };
  } catch (error) {
    return {
      error: "Invalid API key",
    };
  }
}
