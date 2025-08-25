//For PDFs → we split them into chunks → generate embeddings → store in Qdrant.
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import 'dotenv/config'
async function init() {
const PDF = "Knapsack Problem (Greedy Method).pdf";
const loader = new PDFLoader(PDF);

//page by page load PDF
const docs = await loader.load()
//console.log(docs)    

// Split into chunks (e.g., 500 characters with 50 overlap)
  // const splitter = new RecursiveCharacterTextSplitter({
  //   chunkSize: 500,
  //   chunkOverlap: 50,
  // });
  // const docs = await splitter.splitDocuments(rawDocs);

  //console.log(`✅ Loaded ${rawDocs.length} pages, split into ${docs.length} chunks`);
  //console.log("First doc sample:", docs[0].pageContent.slice(0, 200));
  //console.log("GOOGLE_API_KEY:", process.env.GOOGLE_API_KEY ? "✅ Loaded" : "❌ Missing");



//converting the chunk into vector
const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "embedding-001", // Gemini’s embedding model
  apiKey: process.env.GOOGLE_API_KEY,
});

//console.log(embeddings)

const vectorStore = await QdrantVectorStore.fromDocuments(docs , embeddings , {
    url : "http://localhost:6333",
    collectionName : "vector_store_noteLLm"
})

//console.log("indexting of document is done ... ",vectorStore)
}

init()
