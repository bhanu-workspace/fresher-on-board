import React from "react";

export type VideoItem = {
  id: string;
  title: string;
  description?: string;
  duration?: string;
  level?: "Beginner" | "Intermediate" | "Advanced";
  category?: string;
  thumbnailUrl?: string;
  source?: "youtube" | "mp4";
  videoUrl: string;
};

export function VideoCard({ item, onPlay }: { item: VideoItem; onPlay: (v: VideoItem)=>void }) {
  return (
    <div className="rounded-2xl overflow-hidden border shadow hover:shadow-lg transition flex flex-col">
      <div className="relative aspect-video bg-gray-900 flex items-center justify-center cursor-pointer" onClick={()=>onPlay(item)}>
        {item.thumbnailUrl ? (
          <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-white/70 text-5xl">▶</div>
        )}
        {item.duration && <div className="absolute top-2 right-2 text-xs bg-black/70 text-white rounded px-2 py-1">{item.duration}</div>}
      </div>
      <div className="p-3 space-y-1 flex-1">
        <div className="text-sm">
          {item.category && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 mr-2">{item.category}</span>}
          {item.level && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">{item.level}</span>}
        </div>
        <div className="font-semibold">{item.title}</div>
        {item.description && <div className="text-sm text-gray-600 line-clamp-2">{item.description}</div>}
        <button className="mt-2 text-sm underline" onClick={()=>onPlay(item)}>Watch Now</button>
      </div>
    </div>
  );
}
