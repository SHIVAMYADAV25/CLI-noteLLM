import OpenAI from "openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import "dotenv/config"

async function chat() {

const user_query = "Who has the highest salary?"


const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "embedding-001", // Gemini’s embedding model
  apiKey: process.env.GOOGLE_API_KEY,
});

const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings , 
    {
    url : "http://localhost:6333",
    collectionName : "vector_store_noteLLm"
})

const vectorStoreForCSV = await QdrantVectorStore.fromExistingCollection(
    embeddings , 
    {
    url : "http://localhost:6333",
    collectionName: "vector_store_noteLLMforCSV",
})


const vectorRetive = vectorStore.asRetriever({
    k : 4,
})

const vectorFORCSV = vectorStoreForCSV.asRetriever({
  k:3,
})
    
//console.log(typeof(vectorRetive))

const relevantChank = await vectorRetive.invoke(user_query);
const relevantChankForCsv = await vectorFORCSV.invoke(user_query)

  const SYSTEM_PROMPT = `
You are an AI assistant that answers user queries based only on the provided context.  
The context can come from multiple sources such as PDF files (with content and page numbers), CSV files (with rows and columns), and other structured/unstructured documents.  

Rules:
- Use only the given context to answer. Do not make up information outside of it.  
- When the context is from a PDF, mention the page number if available.  
- When the context is from a CSV, mention the relevant row(s) or column(s) if available.  
- If the context does not contain the answer, say: "I could not find relevant information in the provided data."  

context:
 ${JSON.stringify(relevantChank)}
 ${JSON.stringify(relevantChankForCsv)}
`;


// Gemini via OpenAI-compatible API
const client = new OpenAI({
  apiKey: process.env.GOOGLE_API_KEY,  
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

// Chat completion
const completion = await client.chat.completions.create({
  model: "gemini-1.5-flash",  // Gemini model here
  messages: [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: user_query }
  ],
});

console.log(completion.choices[0].message.content);

}

chat()