# AskWeb

AskWeb is a Chrome extension that lets users ask questions about the website they are currently visiting.

Instead of manually reading long articles, blogs, documentation pages, or wiki pages, users can simply ask questions in natural language and get answers based on the content of that webpage.

This project was built to understand how **RAG (Retrieval-Augmented Generation)** works in a real-world application.

---

## What AskWeb Does

AskWeb follows a simple flow:

1. Extracts content from the current webpage  
2. Cleans the page content using Mozilla Readability  
3. Splits content into smaller chunks  
4. Converts text into vector embeddings  
5. Stores vectors in ChromaDB  
6. Retrieves the most relevant chunks based on the user's question  
7. Uses Gemini to generate an answer from the retrieved context  

---

## Tech Stack

### Frontend (Chrome Extension)

- React
- Tailwind CSS
- Mozilla Readability
- Chrome Extension APIs
- React Markdown

### Backend

- FastAPI
- LangChain
- Google Gemini
- HuggingFace Embeddings (`all-MiniLM-L6-v2`)
- ChromaDB

---

## Project Architecture

![Project Architecture](screenshots/Project_architecture.png)
---
## Features

- Ask questions about any webpage
- Reads and understands webpage content
- Filters unnecessary page noise
- Supports markdown-formatted answers
- Keeps chat history during current session
- Works on articles, blogs, wiki pages, and documentation

---

## Screenshots
![ExampleDemo2](screenshots/AskWeb/img01.png)
---
![ExampleDemo1](screenshots/AskWeb/clip01.gif)


---

## Installation & Setup

## 1. Clone Repository

```bash
git clone https://github.com/Fluffy-debuger/AskWeb.git

cd AskWeb
```

---

## 2. Backend Setup

Go to the backend folder:

```bash
cd WEBRAG
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `.env` file:

```env
GOOGLE_API_KEY= <Google_api_key>
HF_TOKEN = <HuggingFace_Token_key>
```

Run backend server:

```bash
uvicorn main:app --reload
```
---
## 3. Frontend Setup

Move into frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Build extension:

```bash
npm run build
```

---

## Load Extension in Chrome

1. Open Chrome  
2. Go to:

```text
chrome://extensions/
```

3. Enable **Developer Mode**  
4. Click **Load unpacked**  
5. Select your frontend build (ie.dist) folder (after runing npm run build)

Extension is now ready.

---
## Limitations
- Works best on text-heavy pages
- No persistent memory
- Vector DB resets on every request

---
## Future Improvements
- Persistent vector database
- Multi-page context memory
- Better content filtering
- PDF support
- Improved UI