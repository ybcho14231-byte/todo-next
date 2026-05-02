"use client";

import { useState, useEffect, useRef } from "react";

type FilterType = "all" | "active" | "completed";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  dueDate?: string; // "YYYY-MM-DDTHH:mm"
}

function formatDue(dueDate: string): string {
  const d = new Date(dueDate);
  const now = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const sameYear = d.getFullYear() === now.getFullYear();
  return sameYear
    ? `${mm}/${dd} ${hh}:${min}`
    : `${yyyy}/${mm}/${dd} ${hh}:${min}`;
}

function isDueSoon(dueDate: string): boolean {
  const diff = new Date(dueDate).getTime() - Date.now();
  return diff > 0 && diff < 1000 * 60 * 60 * 24; // 24시간 이내
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate).getTime() < Date.now();
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [dueInput, setDueInput] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [editingDue, setEditingDue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  function addTodo() {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
        dueDate: dueInput || undefined,
      },
      ...prev,
    ]);
    setInput("");
    setDueInput("");
    inputRef.current?.focus();
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id);
    setEditingText(todo.text);
    setEditingDue(todo.dueDate ?? "");
  }

  function saveEdit(id: string) {
    const text = editingText.trim();
    if (text) {
      setTodos((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, text, dueDate: editingDue || undefined }
            : t
        )
      );
    }
    setEditingId(null);
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-start justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        <h1 className="text-4xl font-bold text-center text-violet-700 dark:text-violet-300 mb-8 tracking-tight">
          TODO 리스트
        </h1>

        {/* 입력창 */}
        <div className="flex flex-col gap-2 mb-6 bg-white dark:bg-gray-700 rounded-2xl shadow-md p-4">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="할 일을 입력하세요..."
            className="w-full px-4 py-3 rounded-xl border border-violet-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm"
          />
          <div className="flex gap-2 items-center">
            <label className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              마감일시
            </label>
            <input
              type="datetime-local"
              value={dueInput}
              onChange={(e) => setDueInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-violet-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-100 text-xs focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <button
              onClick={addTodo}
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold shadow-sm transition-colors text-sm"
            >
              추가
            </button>
          </div>
        </div>

        {/* 필터 탭 */}
        <div className="flex gap-1 mb-4 bg-white dark:bg-gray-700 rounded-xl p-1 shadow-sm">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-violet-600 text-white shadow"
                  : "text-gray-500 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-300"
              }`}
            >
              {f === "all" ? "전체" : f === "active" ? "진행 중" : "완료"}
            </button>
          ))}
        </div>

        {/* TODO 목록 */}
        <div className="bg-white dark:bg-gray-700 rounded-2xl shadow-md overflow-hidden">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 py-12 text-sm">
              {filter === "completed"
                ? "완료된 항목이 없습니다."
                : filter === "active"
                ? "진행 중인 항목이 없습니다."
                : "할 일을 추가해보세요!"}
            </p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-600">
              {filtered.map((todo) => {
                const overdue = !todo.completed && todo.dueDate && isOverdue(todo.dueDate);
                const soon = !todo.completed && todo.dueDate && !overdue && isDueSoon(todo.dueDate);
                return (
                  <li
                    key={todo.id}
                    className="flex items-start gap-3 px-4 py-3 group hover:bg-violet-50 dark:hover:bg-gray-600 transition-colors"
                  >
                    {/* 완료 체크 버튼 */}
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      aria-label={todo.completed ? "완료 취소" : "완료 표시"}
                      className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        todo.completed
                          ? "bg-violet-500 border-violet-500"
                          : "border-gray-300 dark:border-gray-500 hover:border-violet-400"
                      }`}
                    >
                      {todo.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>

                    {/* 텍스트 + 마감일 */}
                    <div className="flex-1 min-w-0">
                      {editingId === todo.id ? (
                        <div className="flex flex-col gap-1.5">
                          <input
                            autoFocus
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit(todo.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="w-full px-2 py-1 rounded border border-violet-300 dark:border-violet-500 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                          />
                          <div className="flex gap-2 items-center">
                            <label className="text-xs text-gray-400 whitespace-nowrap">마감일시</label>
                            <input
                              type="datetime-local"
                              value={editingDue}
                              onChange={(e) => setEditingDue(e.target.value)}
                              className="flex-1 px-2 py-1 rounded border border-violet-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-100 text-xs focus:outline-none focus:ring-2 focus:ring-violet-400"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => saveEdit(todo.id)}
                              className="text-xs px-3 py-1 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
                            >
                              저장
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-xs px-3 py-1 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span
                            onDoubleClick={() => !todo.completed && startEdit(todo)}
                            className={`block text-sm leading-snug ${
                              todo.completed
                                ? "line-through text-gray-400"
                                : "text-gray-700 dark:text-gray-100 cursor-text"
                            }`}
                          >
                            {todo.text}
                          </span>
                          {todo.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                                todo.completed
                                  ? "bg-gray-100 dark:bg-gray-600 text-gray-400"
                                  : overdue
                                  ? "bg-red-100 dark:bg-red-900/40 text-red-500 dark:text-red-400"
                                  : soon
                                  ? "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400"
                                  : "bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300"
                              }`}
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {overdue ? "기한 초과 · " : soon ? "마감 임박 · " : ""}
                              {formatDue(todo.dueDate)}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {/* 편집 / 삭제 버튼 */}
                    {editingId !== todo.id && (
                      <div className="flex gap-1 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!todo.completed && (
                          <button
                            onClick={() => startEdit(todo)}
                            aria-label="편집"
                            className="p-1 text-gray-400 hover:text-violet-500 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={() => deleteTodo(todo.id)}
                          aria-label="삭제"
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 하단 상태바 */}
        {todos.length > 0 && (
          <div className="flex items-center justify-between mt-3 px-1 text-xs text-gray-400">
            <span>{activeCount}개 남음</span>
            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="hover:text-red-400 transition-colors"
              >
                완료 항목 삭제 ({completedCount})
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
