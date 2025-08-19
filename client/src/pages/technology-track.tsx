import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import type {
  User,
  UserStats,
  TrainingModuleWithProgress,
  Video,
} from "@shared/types";
import { useMemo, useState } from "react";
import { VideoPlayer } from "@/components/technology/VideoPlayer";

// Mock user ID (keep your existing id)
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function TechnologyTrack() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user", MOCK_USER_ID],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/user-stats", MOCK_USER_ID],
  });

  const { data: modules, isLoading: modulesLoading } =
    useQuery<TrainingModuleWithProgress[]>({
      queryKey: ["/api/training-modules", MOCK_USER_ID],
    });

  // NEW: fetch videos dynamically
  const {
    data: allVideos = [],
    isLoading: videosLoading,
    isFetching: videosFetching,
  } = useQuery<Video[]>({
    queryKey: ["/api/videos"], // server returns all; we'll filter client-side by modules
    queryFn: () => fetch("/api/videos").then((r) => r.json()),
  });

  // video player modal state
  const [active, setActive] = useState<Video | null>(null);

  // Show loading state while essential data is being fetched
  if (userLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-slate-50 font-inter">
        <div className="animate-pulse">
          {/* TopNav skeleton */}
          <div className="bg-white border-b border-slate-200 p-4">
            <div className="h-8 bg-slate-200 rounded w-48"></div>
          </div>

          <div className="flex">
            {/* Sidebar skeleton */}
            <div className="w-64 bg-white border-r border-slate-200 p-6">
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-4 bg-slate-200 rounded"></div>
                ))}
              </div>
            </div>

            {/* Main content skeleton */}
            <main className="flex-1 p-6">
              <div className="mb-6">
                <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-96"></div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
                  >
                    <div className="w-10 h-10 bg-slate-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-slate-200 rounded mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded mb-4"></div>
                    <div className="h-2 bg-slate-200 rounded"></div>
                  </div>
                ))}
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !stats) return null;

  // Which categories are relevant based on your modules?
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    (modules || []).forEach((m) => {
      if (m.title.includes("AI")) set.add("AI & ML");
      if (m.title.includes("Angular")) set.add("Angular");
      if (m.title.includes("JavaScript")) set.add("JavaScript");
    });
    return set;
  }, [modules]);

  // Filter server videos to the visible categories
  const techVideos = useMemo(() => {
    if (!allVideos.length) return [];
    if (!availableCategories.size) return allVideos;
    return allVideos.filter((v) => !v.category || availableCategories.has(v.category));
  }, [allVideos, availableCategories]);

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />

      <div className="flex">
        <Sidebar stats={stats} />

        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Technology Track</h1>
            <p className="text-slate-600">
              Master modern technologies with hands-on training modules
            </p>
          </div>

          {modulesLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 animate-pulse"
                >
                  <div className="w-10 h-10 bg-slate-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded mb-4"></div>
                  <div className="h-2 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {(modules || []).map((module) => (
                <div
                  key={module.id}
                  className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <i className={`${module.icon} ${module.iconColor}`}></i>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        module.progress?.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : module.progress?.status === "in_progress"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {module.progress?.status === "completed"
                        ? "Completed"
                        : module.progress?.status === "in_progress"
                        ? "In Progress"
                        : `Starts Day ${module.startDay}`}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-900 mb-2">
                    {module.title}
                  </h3>
                  <p className="text-sm text-slate-600 mb-4">{module.description}</p>

                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">
                        {module.progress?.completedModules || 0} of{" "}
                        {module.totalModules} modules
                      </span>
                      <span className="font-medium text-slate-900">
                        {module.progressPercentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          module.progress?.status === "completed"
                            ? "bg-green-500"
                            : module.progress?.status === "in_progress"
                            ? "bg-yellow-500"
                            : "bg-slate-300"
                        }`}
                        style={{ width: `${module.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500">
                    Days {module.startDay}-{module.endDay}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Technology Videos Section (dynamic) */}
          <div className="mt-12">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                Featured Technology Videos
              </h2>
              <p className="text-slate-600">
                Watch expert-led tutorials and deep-dive sessions on cutting-edge
                technologies
              </p>
            </div>

            {videosLoading || videosFetching ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-pulse"
                  >
                    <div className="aspect-video bg-slate-200" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                      <div className="h-3 bg-slate-200 rounded w-full"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {techVideos.map((video, index) => (
                  <div
                    key={video.id ?? index}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                  >
                    {/* Thumbnail / play */}
                    <button
                      className="relative aspect-video bg-slate-900 group w-full text-left"
                      onClick={() => setActive(video)}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-3 mx-auto group-hover:bg-opacity-30 transition-all">
                            <i className="fas fa-play text-white text-xl ml-1"></i>
                          </div>
                          {/* Optional icon if you have one on video */}
                          {/* <i className="fab fa-angular text-red-500 text-2xl"></i> */}
                        </div>
                      </div>
                      {video.duration && (
                        <div className="absolute top-3 right-3">
                          <span className="px-2 py-1 bg-black bg-opacity-60 text-white text-xs rounded">
                            {video.duration}
                          </span>
                        </div>
                      )}
                    </button>

                    {/* Card body (kept same style) */}
                    <div className="p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        {video.category && (
                          <span className="px-2 py-1 text-xs rounded-full font-medium bg-slate-100 text-slate-800">
                            {video.category}
                          </span>
                        )}
                        {video.level && (
                          <span className="text-xs text-slate-500">
                            {video.level}
                          </span>
                        )}
                      </div>

                      <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
                        {video.title}
                      </h3>

                      {video.description && (
                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                          {video.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2 text-slate-500">
                          <i className="fas fa-eye text-xs"></i>
                          {/* If you store views in the doc, show it; else omit */}
                          {/* <span>{video.views}</span> */}
                        </div>
                        <button
                          className="text-blue-600 hover:text-blue-700 font-medium"
                          data-testid={`play-video-${index}`}
                          onClick={() => setActive(video)}
                        >
                          Watch Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {techVideos.length === 0 && (
                  <div className="text-sm text-slate-500">
                    No videos found for your current modules.
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Video modal */}
      <VideoPlayer
        userId={MOCK_USER_ID}
        video={
          active && {
            id: active.id,
            title: active.title,
            description: active.description,
            duration: active.duration,
            level: active.level as any,
            category: active.category,
            thumbnailUrl: (active as any).thumbnailUrl,
            source:
              (active as any).source ||
              (/youtu\.be|youtube/.test(active.videoUrl) ? "youtube" : "mp4"),
            videoUrl: active.videoUrl,
          }
        }
        onClose={() => setActive(null)}
      />
    </div>
  );
}
