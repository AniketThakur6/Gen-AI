import { ChatGroq } from "@langchain/groq";
import { ChatGoogle } from "@langchain/google";
import dotenv from "dotenv";
import rl from "readline/promises";

dotenv.config();

const readline = rl.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// const userInput = await readline.question("Enter you input : ");

// console.log(userInput);

// readline.close();

// const model = new ChatGroq({
//   model: "openai/gpt-oss-120b",
//   apiKey: process.env.GROQ_API_KEY,
// });

const google = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
});

const messages = [];

while (true) {
  const userInput = await readline.question("Enter you input : ");

  messages.push({
    role: "user",
    content: userInput,
  });

  const stream = await google.stream(messages);

  let aiMessage = "";

  process.stdout.write("AI : ");
  for await (const chunk of stream) {
    aiMessage += chunk.content;
    process.stdout.write(chunk.content);
  }

  messages.push({
    role: "assistant",
    content: aiMessage,
  });

  process.stdout.write("\n\n");
}

// old

// while (true) {
//   const userInput = await readline.question("Enter you input : ");

//   const response = await google.invoke(userInput);

//   console.log("Gemini : ", response.content, "\n");
// }

// const reponse = await model.invoke("Hello, how are you");

// const res = await google.invoke("Hello, how are you");

// console.log("google : ",res.content);

// console.log("groq : ",reponse.content);
