import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import DayDetailModal from "@/components/modals/day-detail-modal";

interface TrainingCalendarProps {
  userId: string;
}

/** Shapes expected from the backend calendar endpoints */
type DayStatus = "completed" | "in_progress" | "upcoming" | "no_tasks";
type CalendarDay = {
  dayNumber: number;
  trainingDayId: string;
  moduleId?: string;
  totalTasks: number;
  completedTasks: number;
  startedTasks: number;
  status: DayStatus;
};
type CalendarResponse = {
  user: { id: string; name: string; currentDay: number };
  summary: { completedDays: number; inProgressDays: number; upcomingDays: number; totalDays: number };
  days: CalendarDay[];
};
type DayDetailResponse = {
  trainingDayId: string;
  dayNumber: number;
  title: string;
  tasks: Array<{ id: string; title: string; duration?: string; type?: string; url?: string }>;
  resources: Array<{ id: string; title: string; url?: string }>;
};

export default function TrainingCalendar({ userId }: TrainingCalendarProps) {
  const qc = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState<DayDetailResponse | null>(null);

  // Pull full calendar with per-day status for this user
  const { data: calendar, isLoading } = useQuery<CalendarResponse>({
    queryKey: ["/api/calendar", userId],
    queryFn: () => fetch(`/api/calendar/${userId}`).then((r) => r.json()),
  });

  const currentDay = calendar?.user.currentDay ?? 1;

  // Click handler → fetch details on demand, then open modal
  const handleDayClick = async (d: CalendarDay) => {
    const key = ["/api/calendar/day", d.trainingDayId] as const;
    const cached = qc.getQueryData<DayDetailResponse>(key);
    const detail =
      cached ??
      (await fetch(`/api/calendar/day/${d.trainingDayId}`).then((r) => r.json()));
    setSelected(detail);
    setIsModalOpen(true);
    qc.setQueryData(key, detail);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelected(null);
  };

  // style helpers (match your old UI but driven by real status)
  const getStatusClass = (day: CalendarDay) => {
    if (day.status === "completed") return "border-green-500 bg-green-50";
    if (day.dayNumber === currentDay || day.status === "in_progress") {
      return "border-2 border-yellow-500 bg-yellow-100 ring-2 ring-yellow-500 ring-opacity-50";
    }
    return "border-slate-200 bg-white hover:border-slate-300";
  };

  const getStatusDot = (day: CalendarDay) => {
    if (day.status === "completed") return "w-2 h-2 bg-green-500 rounded-full";
    if (day.dayNumber === currentDay || day.status === "in_progress")
      return "w-2 h-2 bg-yellow-500 rounded-full animate-pulse";
    return "w-2 h-2 bg-slate-300 rounded-full";
  };

  const getTextClass = (day: CalendarDay) => {
    if (day.status === "completed") return "text-slate-700";
    if (day.dayNumber === currentDay || day.status === "in_progress")
      return "text-slate-800 font-medium";
    return "text-slate-500";
  };

  // Render
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">30-Day Training Calendar</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-7 gap-4">
            {[...Array(30)].map((_, i) => (
              <div key={i} className="h-24 border border-slate-200 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const days = calendar?.days ?? [];

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">30-Day Training Calendar</h2>
            <div className="flex items-center space-x-4">
              <Legend color="bg-green-500" label="Completed" />
              <Legend color="bg-yellow-500" label="In Progress" />
              <Legend color="bg-slate-300" label="Upcoming" />
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* weekday header row */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="text-center text-sm font-medium text-slate-500 py-2">
                {d}
              </div>
            ))}
          </div>

          {/* 30-day grid */}
          <div className="grid grid-cols-7 gap-4">
            {days.map((day) => (
              <button
                key={day.trainingDayId}
                className={`h-24 rounded-lg p-2 text-left cursor-pointer hover:shadow-md transition-all ${getStatusClass(
                  day
                )}`}
                onClick={() => handleDayClick(day)}
                data-testid={`calendar-day-${day.dayNumber}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span
                    className={`text-sm font-medium ${
                      day.dayNumber === currentDay ? "font-bold" : ""
                    } text-slate-900`}
                  >
                    {day.dayNumber}
                  </span>
                  <span className={getStatusDot(day)} />
                </div>

                <p className={`text-xs leading-tight ${getTextClass(day)}`}>
                  {/* We don’t fetch each title for the grid (for perf). Show a concise status subtitle. */}
                  {day.totalTasks > 0 ? (
                    <>
                      {day.completedTasks}/{day.totalTasks} tasks
                      {day.status === "completed" && " • done"}
                      {day.status === "in_progress" && " • in progress"}
                    </>
                  ) : (
                    "No tasks"
                  )}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal: pass the fetched detail object */}
      <DayDetailModal
        day={
          selected
            ? {
                id: selected.trainingDayId,
                day: selected.dayNumber,
                title: selected.title,
                tasks: selected.tasks,
                resources: selected.resources,
              }
            : null
        }
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center space-x-2 text-sm">
      <div className={`w-3 h-3 ${color} rounded-full`} />
      <span className="text-slate-600">{label}</span>
    </div>
  );
}
