// src/components/NudgeBanner.tsx
"use client";
import React, { useState, useEffect } from "react";
import { Smile } from "lucide-react"; // Or use Info or another friendly icon

export function NudgeBanner({
  message,
  actionText,
  actionHref,
  nudgeKey = "nudgeBannerDismissed",
}: {
  message: string;
  actionText: string;
  actionHref: string;
  nudgeKey?: string; // unique key for this nudge type
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(nudgeKey)) setShow(true);
  }, [nudgeKey]);

  const handleClose = () => {
    localStorage.setItem(nudgeKey, "true");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      className="mb-6 flex items-center justify-between rounded-xl border-l-4 border-pink-500 bg-pink-50 px-6 py-4 shadow-sm"
      style={{ minHeight: 60 }}
    >
      <div className="flex items-center gap-4">
        <Smile className="text-pink-400" size={24} />
        <span className="font-medium text-pink-900">{message}</span>
        <a
          href={actionHref}
          className="inline-block rounded bg-pink-500 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-pink-600"
        >
          {actionText}
        </a>
      </div>
      <button
        onClick={handleClose}
        className="ml-4 text-lg font-bold text-pink-400 hover:text-pink-600"
        aria-label="Dismiss"
        style={{ lineHeight: 1 }}
      >
        ×
      </button>
    </div>
  );
}
