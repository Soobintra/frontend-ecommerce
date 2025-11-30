import React, { useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import {
  Phone,
  Video,
  SquarePen,
  Filter,
  Paperclip,
  Smile,
  AtSign,
  Image as ImageIcon,
  Mic,
  Send,
  MoreVertical,
} from "lucide-react";

const people = [
  {
    id: "1",
    name: "Fushiguro Megumi",
    starred: true,
    last: "you: sent an attachment.",
    time: "9m",
    color: "bg-indigo-200",
  },
  {
    id: "2",
    name: "Yaga Masamichi",
    starred: false,
    last: "you: Sounds like a plan. Can't wait! ✌️",
    time: "25m",
    color: "bg-purple-200",
  },
  {
    id: "3",
    name: "Note Ninjas",
    starred: false,
    last: "Pinned a message",
    time: "44m",
    color: "bg-green-200",
  },
];

const sampleThread = [
  {
    id: "m1",
    from: "them",
    text: "Tell me about his best works",
    ts: "10:59 pm",
  },
  {
    id: "m2",
    from: "me",
    text: "yeah, The Godfather (1972) is one of the best.",
    ts: "11:01 pm",
  },
];

function Avatar({ name, color = "bg-gray-200", size = "h-10 w-10" }) {
  const initials = useMemo(
    () =>
      name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    [name]
  );
  return (
    <div
      className={`${size} rounded-full ${color} grid place-content-center text-gray-900 font-semibold`}
    >
      {initials}
    </div>
  );
}

export default function ChatPage() {
  const [active, setActive] = useState(people[0]);
  const [query, setQuery] = useState("");
  const [thread, setThread] = useState(sampleThread);
  const [draft, setDraft] = useState("");

  const filtered = people.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  function sendMessage() {
    if (!draft.trim()) return;
    setThread((t) => [
      ...t,
      { id: crypto.randomUUID(), from: "me", text: draft.trim(), ts: "now" },
    ]);
    setDraft("");
    setTimeout(() => {
      setThread((t) => [
        ...t,
        { id: crypto.randomUUID(), from: "them", text: "👍", ts: "now" },
      ]);
    }, 600);
  }

  return (
    <div className="bg-white p-5">
      <Breadcrumbs />
      <div className="h-[480px] w-full flex bg-white">
        <aside className="w-[320px] border-r border-gray-200 flex flex-col">
          {/* Sidebar header */}
          <div className="px-4 py-3 flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" className="rounded border-gray-300" />
              Unread
            </label>
            <div className="ml-auto flex items-center gap-3">
              <button
                className="p-2 rounded-full hover:bg-gray-100"
                title="New message"
              >
                <SquarePen className="h-5 w-5 text-gray-600" />
              </button>
              <button
                className="relative p-2 rounded-full hover:bg-gray-100"
                title="Filters"
              >
                <Filter className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 h-5 min-w-[18px] px-1 text-[11px] rounded-full bg-blue-600 text-white grid place-items-center">
                  4
                </span>
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="px-4 pb-3">
            <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-gray-500">
                <path
                  fill="currentColor"
                  d="M10 18a8 8 0 1 1 5.293-14.293A8 8 0 0 1 10 18Zm8.707 1.293-3.853-3.853A10 10 0 1 0 20 10a9.96 9.96 0 0 0-2.56 6.56l3.853 3.853-1.586 1.586Z"
                />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a dm"
                className="bg-transparent outline-none flex-1 text-sm py-1"
              />
            </div>
          </div>

          {/* Lists */}
          <div className="px-4 pb-1 text-gray-800 font-semibold text-sm">
            Starred
          </div>
          <div className="overflow-y-auto px-4 space-y-3">
            {filtered
              .filter((p) => p.starred)
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActive(p)}
                  className={`w-full text-left rounded-xl px-3 py-3 flex items-center gap-3 border ${
                    active.id === p.id
                      ? "bg-indigo-100 border-indigo-200"
                      : "bg-white border-transparent hover:bg-gray-50"
                  }`}
                >
                  <div className="relative">
                    <Avatar name={p.name} color={p.color} />
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 ring-2 ring-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">{p.name}</p>
                      <span className="text-xs text-gray-500">{p.time}</span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{p.last}</p>
                  </div>
                </button>
              ))}
          </div>

          <div className="px-4 pt-5 pb-1 text-gray-800 font-semibold text-sm">
            Messages
          </div>
          <div className="overflow-y-auto px-4 space-y-3 pb-4">
            {filtered
              .filter((p) => !p.starred)
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActive(p)}
                  className={`w-full text-left rounded-xl px-3 py-3 flex items-center gap-3 border ${
                    active.id === p.id
                      ? "bg-indigo-100 border-indigo-200"
                      : "bg-white border-transparent hover:bg-gray-50"
                  }`}
                >
                  <div className="relative">
                    <Avatar name={p.name} color={p.color} />
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 ring-2 ring-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">{p.name}</p>
                      <span className="text-xs text-gray-500">{p.time}</span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{p.last}</p>
                  </div>
                </button>
              ))}
          </div>
        </aside>

        {/* RIGHT: Conversation */}
        <section className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="flex items-center gap-3 px-5 py-3 border-b bg-white sticky top-0 z-10">
            <Avatar name={active.name} color={active.color} />
            <div className="min-w-0 flex-1">
              <h2 className="font-medium truncate">{active.name}</h2>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-green-500 rounded-full" />
                <span className="text-xs text-gray-500">Online</span>
              </div>
            </div>
            <button
              className="p-2 rounded-full hover:bg-gray-100"
              title="Voice call"
            >
              <Phone className="h-5 w-5" />
            </button>
            <button
              className="p-2 rounded-full hover:bg-gray-100"
              title="Video call"
            >
              <Video className="h-5 w-5" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100" title="More">
              <MoreVertical className="h-5 w-5" />
            </button>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-white">
            {thread.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.from === "me" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${
                    m.from === "me"
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-gray-100 text-gray-900 rounded-tl-none"
                  }`}
                >
                  <p>{m.text}</p>
                  <div
                    className={`text-[11px] mt-1 ${
                      m.from === "me" ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {m.ts}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Composer */}
          <div className=" border-t bg-gray-50">
            <div className="bg-white  border border-gray-200 p-1 flex items-center gap-2 shadow-sm">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message"
                className="flex-1 outline-none px-1 text-gray-800"
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  (e.preventDefault(), sendMessage())
                }
              />
              <div className="flex items-center gap-2 text-gray-600">
                <Paperclip className="h-5 w-5" />
                <ImageIcon className="h-5 w-5" />
                <Mic className="h-5 w-5" />
              </div>
              <button
                onClick={sendMessage}
                disabled={!draft.trim()}
                className="ml-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white disabled:opacity-50"
              >
                <span>Send</span>
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
