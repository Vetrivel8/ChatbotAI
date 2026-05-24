import ChatBox from "./components/Chatbox";
import "./index.css";

export default function App() {
  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo" aria-hidden="true">🎓</div>
        <div className="header-text">
          <h1 className="header-title">AGH EduBot</h1>
          <p className="header-subtitle">AI-powered Tamil Nadu College Advisor</p>
        </div>
        <div className="header-badge">
          <span className="header-badge-dot" aria-hidden="true"></span>
          Live
        </div>
      </header>

      {/* Main Chat */}
      <ChatBox />

      {/* Footer */}
      <footer className="app-footer">
        Powered by Gemini AI &nbsp;·&nbsp; Answers based on college data for Tamil Nadu
      </footer>
    </div>
  );
}
