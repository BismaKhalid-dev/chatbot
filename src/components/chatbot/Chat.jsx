import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Chat.scss";
import robotImg from "../../assests/robot.png";
import userImg from "../../assests/user.png";
import Sidebar from "./Sidebar";

const LOCAL_MESSAGES_KEY = "chatbot_messages";
const LOCAL_HISTORY_KEY = "chatbot_history";
const LOCAL_ACTIVE_CHAT_KEY = "chatbot_active_chat_id";

const defaultMessages = [
  { id: 1, sender: "bot", text: "Hello! How can I help you today?" },
];

const getDateInputValue = (timestamp) => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createHistoryEntry = (chatId, historyMessages) => ({
  id: chatId,
  title: `Chat ${new Date(chatId).toLocaleDateString()}`,
  createdAt: chatId,
  messages: historyMessages,
});

const normalizeHistory = (history) =>
  history.map((chat) => {
    const fallbackTimestamp =
      typeof chat.id === "number" ? chat.id : Date.now();

    return {
      ...chat,
      createdAt: chat.createdAt || fallbackTimestamp,
      title:
        chat.title || `Chat ${new Date(fallbackTimestamp).toLocaleDateString()}`,
    };
  });

const hasChatContent = (historyMessages) =>
  historyMessages.some(
    (message) =>
      message.text?.trim() &&
      !(
        historyMessages.length === 1 &&
        message.sender === "bot" &&
        message.text === defaultMessages[0].text
      )
  );

const ChatGPTClone = () => {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(LOCAL_MESSAGES_KEY);
    return saved ? JSON.parse(saved) : defaultMessages;
  });
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem(LOCAL_HISTORY_KEY);
    return saved ? normalizeHistory(JSON.parse(saved)) : [];
  });
  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = localStorage.getItem(LOCAL_ACTIVE_CHAT_KEY);
    return saved ? JSON.parse(saved) : Date.now();
  });
  const [chatClosed, setChatClosed] = useState(false);
  const [isSearchPopupOpen, setIsSearchPopupOpen] = useState(false);
  const [searchDate, setSearchDate] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem(LOCAL_ACTIVE_CHAT_KEY, JSON.stringify(activeChatId));
  }, [activeChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!isSearchPopupOpen) {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSearchPopupOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSearchPopupOpen]);

  const filteredChatHistory = useMemo(() => {
    return [...chatHistory]
      .filter((chat) => {
        if (!searchDate) {
          return true;
        }

        return getDateInputValue(chat.createdAt) === searchDate;
      })
      .sort((firstChat, secondChat) => secondChat.createdAt - firstChat.createdAt);
  }, [chatHistory, searchDate]);

  const saveActiveChatToHistory = (historyMessages) => {
    if (!hasChatContent(historyMessages)) {
      return;
    }

    setChatHistory((previousHistory) => {
      const nextEntry = createHistoryEntry(activeChatId, historyMessages);
      const existingChatIndex = previousHistory.findIndex(
        (chat) => chat.id === activeChatId
      );

      if (existingChatIndex === -1) {
        return [...previousHistory, nextEntry];
      }

      const updatedHistory = [...previousHistory];
      updatedHistory[existingChatIndex] = nextEntry;
      return updatedHistory;
    });
  };

  const handleSend = async () => {
    if (!input.trim() || chatClosed) return;

    const userMessage = { id: Date.now(), sender: "user", text: input };
    setMessages((previousMessages) => [...previousMessages, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const formattedMessages = [
        ...messages.map((message) => ({
          role: message.sender === "user" ? "user" : "assistant",
          content: Array.isArray(message.text)
            ? message.text.join(" ")
            : message.text,
        })),
        { role: "user", content: input },
      ];

      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: formattedMessages }),
      });

      const data = await response.json();
      const botText = data.choices?.[0]?.message?.content || "No response";
      const botMessage = { id: Date.now() + 1, sender: "bot", text: botText };
      setMessages((previousMessages) => [...previousMessages, botMessage]);
    } catch (error) {
      console.error(error);
      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: "Something went wrong",
      };
      setMessages((previousMessages) => [...previousMessages, botMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") handleSend();
  };

  const handleNewChat = () => {
    if (!chatClosed) {
      saveActiveChatToHistory(messages);
    }

    setMessages(defaultMessages);
    setActiveChatId(Date.now());
    setChatClosed(false);
  };

  const handleCloseChat = () => {
    if (!chatClosed) {
      saveActiveChatToHistory(messages);
    }

    setMessages([]);
    setChatClosed(true);
  };

  const openChatFromHistory = (chat) => {
    setMessages(chat.messages);
    setActiveChatId(chat.id);
    setChatClosed(false);
    setIsSearchPopupOpen(false);
  };

  return (
    <div className="chatgpt-clone">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onNewChat={handleNewChat}
        onOpenSearchPopup={() => setIsSearchPopupOpen(true)}
        onCloseChat={handleCloseChat}
        messages={messages}
        chatClosed={chatClosed}
        searchDate={searchDate}
        onClearSearchDate={() => setSearchDate("")}
        filteredChatHistory={filteredChatHistory}
        onOpenChatFromHistory={openChatFromHistory}
      />

      <div className="chat-area">
        <div className="chat-area__header">
          Chat with Bot
          {!chatClosed && (
            <span
              className="chat-area__close"
              onClick={handleCloseChat}
              style={{ cursor: "pointer", float: "right" }}
            >
              x
            </span>
          )}
        </div>

        {chatClosed ? (
          <div className="chat-area__robot">
            <img
              src={robotImg}
              alt="Robot"
              style={{ width: "150px", margin: "50px auto", display: "block" }}
            />
          </div>
        ) : (
          <>
            <div className="chat-area__messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`chat-message ${
                    message.sender === "user"
                      ? "chat-message--user"
                      : "chat-message--bot"
                  }`}
                >
                  <img
                    className="chat-message__avatar"
                    src={message.sender === "user" ? userImg : robotImg}
                    alt={message.sender}
                  />
                  <span
                    className="chat-message__text"
                    style={{ whiteSpace: "pre-line" }}
                  >
                    {message.text}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="chat-message chat-message--bot typing">
                  <img className="chat-message__avatar" src={robotImg} alt="bot" />
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-area__input">
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button onClick={handleSend}>Send</button>
            </div>
          </>
        )}
      </div>

      {isSearchPopupOpen && (
        <div
          className="search-popup"
          onClick={() => setIsSearchPopupOpen(false)}
          role="presentation"
        >
          <div
            className="search-popup__content"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-search-title"
          >
            <div className="search-popup__header">
              <h3 id="chat-search-title">Filter chats by date</h3>
              <button onClick={() => setIsSearchPopupOpen(false)}>x</button>
            </div>

            <label className="search-popup__label" htmlFor="chat-date-filter">
              Select date
            </label>
            <input
              id="chat-date-filter"
              type="date"
              className="search-popup__date-input"
              value={searchDate}
              onChange={(event) => setSearchDate(event.target.value)}
            />

            <p className="search-popup__hint">
              Selected date ke mutabiq left side ki chat history filter ho jayegi.
            </p>

            <div className="search-popup__actions">
              <button onClick={() => setSearchDate("")}>Clear Filter</button>
              <button onClick={() => setIsSearchPopupOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatGPTClone;
