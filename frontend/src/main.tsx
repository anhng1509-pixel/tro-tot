import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const globalCss = `
  *{box-sizing:border-box}
  html,body{margin:0}
  body{background:#f7f4ef;color:#29251f;font-family:'Be Vietnam Pro',system-ui,sans-serif;font-size:15px;line-height:1.5}
  ::selection{background:#0f766e;color:#fff}
  input:focus,select:focus,textarea:focus{outline:none;border-color:#0f766e !important}
  input::placeholder,textarea::placeholder{color:#a89f92}
  button{font-family:'Be Vietnam Pro',system-ui,sans-serif}
  @keyframes toastIn{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes popIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
  .scr{animation:fadeIn .25s ease both}
  .card-hover{transition:box-shadow .18s,transform .18s}
  .card-hover:hover{box-shadow:0 12px 30px rgba(41,37,31,.12);transform:translateY(-3px)}
  .btn-primary:hover{background:#0b5a53 !important}
`;

const style = document.createElement("style");
style.textContent = globalCss;
document.head.appendChild(style);

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
