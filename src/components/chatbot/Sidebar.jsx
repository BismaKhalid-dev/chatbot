import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import "./Sidebar.scss";

const Sidebar = ({
  isSidebarOpen,
  onToggleSidebar,
  onNewChat,
  onOpenSearchPopup,
  onCloseChat,
  messages,
  chatClosed,
  searchDate,
  onClearSearchDate,
  filteredChatHistory,
  onOpenChatFromHistory,
}) => {
  return (
    <aside className={`sidebar-premium ${isSidebarOpen ? "expanded" : "shrunk"}`}>
      <div className="sidebar-premium__inner">
        <header className="sidebar-premium__header">
          <div className="sidebar-premium__brand">
            <div className="sidebar-premium__logo">C</div>
            {isSidebarOpen && (
              <div className="sidebar-premium__brand-text">
                <strong>ChatBot</strong>
                <span>Smart assistant</span>
              </div>
            )}
          </div>

          <button
            className="sidebar-premium__toggle"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            {isSidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </header>

        <div className="sidebar-premium__actions">
          <button className="sidebar-premium__primary-btn" onClick={onNewChat}>
            <Plus size={18} />
            {isSidebarOpen && <span>New Chat</span>}
          </button>

          {!chatClosed && messages.length > 0 && (
            <button
              className="sidebar-premium__secondary-btn"
              onClick={onCloseChat}
            >
              <MessageSquare size={16} />
              {isSidebarOpen && <span>Close Chat</span>}
            </button>
          )}
        </div>

        <nav className="sidebar-premium__nav">
          <button className="sidebar-premium__nav-link" onClick={onOpenSearchPopup}>
            <Search size={18} />
            {isSidebarOpen && <span>Search Chat</span>}
          </button>

          <button className="sidebar-premium__nav-link" type="button">
            <LayoutGrid size={18} />
            {isSidebarOpen && <span>Library</span>}
          </button>
        </nav>

        <section className="sidebar-premium__history">
          {isSidebarOpen && (
            <div className="sidebar-premium__history-header">
              <div>
                <p className="sidebar-premium__history-label">Your Chats</p>
                <h4 className="sidebar-premium__history-title">Recent history</h4>
              </div>

              {searchDate && (
                <button
                  className="sidebar-premium__clear-btn"
                  onClick={onClearSearchDate}
                >
                  Clear
                </button>
              )}
            </div>
          )}

          <div className="sidebar-premium__history-list">
            {filteredChatHistory.length > 0 ? (
              filteredChatHistory.map((chat) => (
                <button
                  key={chat.id}
                  className="sidebar-premium__history-item"
                  onClick={() => onOpenChatFromHistory(chat)}
                  type="button"
                >
                  <span className="sidebar-premium__history-icon">
                    <MessageSquare size={16} />
                  </span>

                  {isSidebarOpen && (
                    <span className="sidebar-premium__history-content">
                      <span className="sidebar-premium__history-chat-title">
                        {chat.title}
                      </span>
                      <span className="sidebar-premium__history-date">
                        {new Date(chat.createdAt).toLocaleDateString()}
                      </span>
                    </span>
                  )}
                </button>
              ))
            ) : (
              isSidebarOpen && (
                <div className="sidebar-premium__empty-state">
                  {searchDate
                    ? "No chats found for selected date."
                    : "Your saved chats will appear here."}
                </div>
              )
            )}
          </div>
        </section>

        {isSidebarOpen && (
          <footer className="sidebar-premium__footer">
            <span className="sidebar-premium__footer-dot"></span>
            <span>Chat history is saved locally</span>
          </footer>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
