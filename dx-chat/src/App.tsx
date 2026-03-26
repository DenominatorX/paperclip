import { useState } from "react";
import "./App.css";
import { invoke } from "@tauri-apps/api/tauri";

function App() {
  const [greetMsg, setGreetMsg] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/guild/features/command
    setGreetMsg(await invoke("greet", { name: "World" }));
  }

  return (
    <div className="container">
      <h1>Welcome to Tauri!</h1>

      <div className="row">
        <a href="https://vitejs.dev" target="_blank" rel="noreferrer">
          <img src="/vite.svg" className="logo vite" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank" rel="noreferrer">
          <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
        </a>
        <a href="https://reactjs.org" target="_blank" rel="noreferrer">
          <img src="/react.svg" className="logo react" alt="React logo" />
        </a>
      </div>

      <p>See `src/main.ts` and `src/App.tsx` for more details.</p>

      <div className="row">
        <button onClick={() => greet()}>
          greet
        </button>
      </div>
      <p>{greetMsg}</p>
    </div>
  );
}

export default App;
