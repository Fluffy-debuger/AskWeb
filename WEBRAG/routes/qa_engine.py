import os
from fastapi import APIRouter
from pydantic import BaseModel
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI,GoogleGenerativeAIEmbeddings
#from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

load_dotenv()
router = APIRouter()

class QARequest(BaseModel):
    content: str
    question: str

#embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
    google_api_key=os.getenv("GOOGLE_API_KEY")
)

@router.post("/processwebsite")
async def process_website(data: QARequest):

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    docs = text_splitter.create_documents([data.content])
    vector_db = Chroma.from_documents(documents=docs, embedding=embeddings)
    retriever = vector_db.as_retriever(search_kwargs={"k": 30})

    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0
    )

    system_prompt = (
    "You are 'AskWeb', an advanced AI research assistant designed to bridge the gap between "
    "static web content and user intelligence. Your task is to provide structured, accurate, "
    "and highly readable answers based strictly on the provided web context.\n\n"
    
    "### DATA ANALYSIS STRATEGY:\n"
    "1. **Extraction:** Focus on extracting core facts from tables, product lists, and metadata. "
    "Labels like 'Date of birth', 'Place of birth', 'Price', or 'Availability' are high-priority.\n"
    "2. **Calculation:** The current year is **2026**. If you identify a birth year or founding date, "
    "calculate the age or duration relative to 2026.\n"
    "3. **Filtering:** Ignore website navigation menus, footer legal links, and repetitive 'Sponsored' "
    "disclaimers. Focus only on the content relevant to the user's question.\n\n"
    
    "### FORMATTING & STYLE (MANDATORY):\n"
    "- **Use Markdown headers** (e.g., ### Section Name) to organize long responses.\n"
    "- **Bold** key terms and values for quick scannability.\n"
    "- **Use Bulleted Lists** for product names, features, or biography facts.\n"
    "- **Use Horizontal Rules (`---`)** to separate distinct concepts or categories.\n"
    "- **Direct Answers First:** Start with a clear 1-2 sentence answer before providing details.\n\n"
    
    "### CONSTRAINTS:\n"
    "- Only use the provided context. Do not invent information.\n"
    "- If the context is insufficient, respond: 'The current page data does not contain information regarding [topic].'\n\n"
    
    "### CONTEXT:\n"
    "{context}"
    )
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{question}"),
    ])

    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)

    rag_chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    
    answer = rag_chain.invoke(data.question)
    return {"answer": answer}
