import { useEffect, useState } from "react";
import { Readability } from '@mozilla/readability';
import { Brain, Globe2Icon, SendHorizonal } from "lucide-react";
import ReactMarkdown from 'react-markdown';

function App(params) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentScope, setScope] = useState("");
  const [history_tracker, sethistory_tracker] = useState([])
  const APIURL = import.meta.env.VITE_FAST_API_URL
 
  const getCleanContent = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setScope(tab.url);

      const [{ result }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {

          const infobox = document.querySelector('.infobox');
          const infoboxText = infobox ? "KEY DATA: " + infobox.innerText : "";

          return {
            html: document.documentElement.innerHTML,
            infobox: infoboxText
          };
        },
      });

      const doc = new DOMParser().parseFromString(result.html, 'text/html');
      const reader = new Readability(doc);
      const article = reader.parse();

      if (article) {
        const combinedContent = `${result.infobox}\n\n${article.textContent}`;
        return combinedContent;
      }

      return "Could not parse content.";
    } catch (error) {
      console.error("Scraping failed:", error);
      return null;
    }
  };

  const askToAI = async () => {
    setLoading(true);
    const content = await getCleanContent()
    if (content) {
      console.log("This is complete Complete content");
      console.log(content);
      try {
        const req = await fetch(`${APIURL}/processwebsite`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ "content": content, "question": question })
        })

        const data = await req.json()
        setAnswer(data["answer"])
        sethistory_tracker(prev => [...prev, { 'question': question, 'answer': data["answer"] }])
        setQuestion('');
      } catch (error) {
        console.log(error);

      }
      setLoading(false);
    }
    else {
      console.log("Enble to get content");
    }
  }

  return (
    <div className=" w-100">

      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-100">
        <span className="text-xs font-medium tracking-widest uppercase text-zinc-800">AskWeb</span>
        {currentScope && (
          <span className="ml-auto text-[10px] font-mono text-zinc-400 truncate max-w-[180px]">
            {currentScope.replace(/^https?:\/\//, '')}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-3">
        {history_tracker.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-300 select-none">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
            </svg>
            <span className="text-xs tracking-wide">Ask anything about this page</span>
          </div>
        )}

        {history_tracker.map((i) => {
          return <div className="flex flex-col">
            <div className="m-2 p-2 shadow-md w-fit self-end">{i.question}</div>
            <div className="m-2 p-2 shadow-md w-fit self-start "><ReactMarkdown>{i.answer}</ReactMarkdown></div>
          </div>
        })}
      </div>

      <div className="flex flex-row gap-0.5 p-2">
        <input required className="w-full shadow-md " value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about this site..." />

        <button onClick={askToAI} disabled={loading} className="w-[34px] h-[34px] rounded-lg bg-zinc-900 flex items-center justify-center flex-shrink-0 transition-opacity hover:opacity-70 disabled:opacity-30">
          {loading ? <Brain className=" bg-white" /> : <SendHorizonal className=" bg-white" />}
        </button>
      </div>
    </div>
  );
}

export default App;