import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";// or GoogleGenerativeAIEmbeddings if using Gemini
import { QdrantVectorStore } from "@langchain/qdrant";
import "dotenv/config";

async function init() {
  const CSV = "./CSV/demo_file.csv";  // replace with your CSV path
  const loader = new CSVLoader(CSV);

  // Load CSV rows
  const rawDocs = await loader.load();
  //console.log(chunk)

  // Split into chunks (e.g., 500 characters with 50 overlap)
   const splitter = new RecursiveCharacterTextSplitter({
     chunkSize: 500,
     chunkOverlap: 50,
   });
   const csvChunks = await splitter.splitDocuments(rawDocs);


  const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "embedding-001", // Gemini’s embedding model
  apiKey: process.env.GOOGLE_API_KEY,
  });

await QdrantVectorStore.fromDocuments(
  csvChunks,
  embeddings,
  {
    url: "http://localhost:6333",
    collectionName: "vector_store_noteLLMforCSV",
    metadata: { source: "csv" }
  }
);

//await vectorStore.addDocuments(chunk);

console.log("indexting of document is done ... ")
}

init()