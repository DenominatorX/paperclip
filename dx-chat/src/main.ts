import { invoke } from "@tauri-apps/api/tauri";

async function greet() {
  // Learn more about Tauri commands at https://tauri.app/guild/features/command
  return await invoke("greet", { name: "World" });
}

greet().then((response) => {
  console.log(response);
});
