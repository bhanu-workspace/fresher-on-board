import React, { useEffect, useRef, useState } from "react";
import type { VideoItem } from "./VideoCard";

function toEmbedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
  } catch {}
  return url;
}

export function VideoPlayer({
  userId,
  video,
  onClose,
}: {
  userId: string;
  video: VideoItem | null;
  onClose: () => void;
}) {
  const [startAt, setStartAt] = useState(0);
  const [saving, setSaving] = useState(false);
  const tRef = useRef<number | null>(null);

  useEffect(() => {
    if (!video) return;
    // fetch saved progress
    fetch(`/api/video-progress?userId=${encodeURIComponent(userId)}&videoId=${encodeURIComponent(video.id)}`)
      .then(r => r.json())
      .then(p => setStartAt(p?.seconds || 0))
      .catch(()=>{});
  }, [video, userId]);

  // Save progress (throttled)
  function save(seconds: number, completed = false) {
    if (!video) return;
    if (tRef.current) return; // throttle every 3s
    tRef.current = window.setTimeout(() => (tRef.current = null), 3000);
    setSaving(true);
    fetch("/api/video-progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, videoId: video.id, seconds, completed }),
    }).finally(() => setSaving(false));
  }

  if (!video) return null;
  const isYouTube = video.source === "youtube" || /youtube|youtu\.be/.test(video.videoUrl);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-2xl overflow-hidden" onClick={(e)=>e.stopPropagation()}>
        <div className="aspect-video bg-black">
          {isYouTube ? (
            <iframe
              className="w-full h-full"
              src={toEmbedUrl(video.videoUrl) + (startAt ? `?start=${Math.floor(startAt)}` : "")}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              // Note: fine-grained time update from iframe requires YouTube IFrame API; for simplicity we just save on close for YouTube
            />
          ) : (
            <HTML5Video url={video.videoUrl} startAt={startAt} onProgress={sec => save(sec)} onEnded={() => save(startAt, true)} />
          )}
        </div>
        <div className="p-4">
          <div className="text-lg font-semibold">{video.title}</div>
          {video.description && <div className="text-sm text-gray-600 mt-1">{video.description}</div>}
          <div className="mt-2 text-xs text-gray-500">{saving ? "Saving…" : " "}</div>
          <button className="mt-3 rounded px-3 py-1 border" onClick={() => { save(startAt); onClose(); }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function HTML5Video({
  url, startAt, onProgress, onEnded,
}: {
  url: string;
  startAt: number;
  onProgress: (sec: number) => void;
  onEnded: () => void;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const onTime = () => onProgress(v.currentTime || 0);
    v.currentTime = startAt || 0;
    const id = window.setInterval(onTime, 3000);
    v.addEventListener("ended", onEnded);
    return () => { window.clearInterval(id); v.removeEventListener("ended", onEnded); };
  }, [startAt, onProgress, onEnded]);

  return <video ref={ref} className="w-full h-full" controls src={url} />;
}
