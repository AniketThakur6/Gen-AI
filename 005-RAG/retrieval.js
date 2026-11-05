import { ChatCohere, CohereEmbeddings } from "@langchain/cohere";
import { Pinecone } from "@pinecone-database/pinecone";
import { HumanMessage, ToolMessage, AIMessage } from "@langchain/core/messages";
import readline from "readline/promises";
import dotenv from "dotenv";

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const userInput = "tell me about Arav's intership";

//-----embedding model----//

const embedding = new CohereEmbeddings({
  model: "embed-v5.0-fast",
  apiKey: process.env.COHERE_API_KEY,
});

//----create vector respresentation of user input-----//
const vector = await embedding.embedQuery(userInput);

//------init pinecode client ------//
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const index = pc.Index({
  name: "cohort-rag",
  host: "https://cohort-rag-2fxm9gy.svc.aped-4627-b74a.pinecone.io",
});

//-------query in pinecone index with vector------//

const result = await index.documents.search({
  topK: 5,
  scoreBy: [
    {
      type: "dense_vector",
      fields: ["embedding"],
      values: vector,
    },
  ],
  includeFields: ["content"],
});

console.log(result);

//-----chat model init----//
const model = new ChatCohere({
  model: "command-a-03-2025",
  apikey: process.env.PINECONE_API_KEY,
});

// const response  = await model.invoke(userInput)

let messages = [];

messages.push(new HumanMessage(userInput));

messages.push(
  new ToolMessage({
    content: JSON.stringify(result),
  }),
);

const aiResponse = await model.stream(messages);

let ai = "";

for await (const chunk of aiResponse) {
  ai += chunk.text;
  process.stdout.write(chunk.write);
}
