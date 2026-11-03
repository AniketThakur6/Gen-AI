import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { CohereEmbeddings } from "@langchain/cohere";
import fs from "fs/promises";
import dotenv from "dotenv";

dotenv.config();

//----extract text from pdf -----/
const parser = new PDFParse({
  data: await fs.readFile("./story.pdf"),
});

const text = (await parser.getText({ pageJoiner: "" })).text;

//-----chunk from text extracted----//
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});
const chunks = await splitter.splitText(text);

//----init embedding model----//

const embeddings = new CohereEmbeddings({
  model: "embed-v5.0-fast",
  apiKey: process.env.COHERE_API_KEY,
});

const vectors = await embeddings.embedDocuments(chunks);

console.log(vectors);

//-----init pinecone client----//
import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const index = pc.Index({
  name: "cohort-rag",
  host: "https://cohort-rag-2fxm9gy.svc.aped-4627-b74a.pinecone.io",
});

await index.documents.upsert({
  documents: vectors.map((vector, index) => {
    return {
      _id: `chunk-${index}`,
      embedding: vector,
      content: chunks[index],
    };
  }),
});

// await index.documents.delete({
//   deleteAll: true,
// });

// console.log("All records deleted");
