import { format, startOfWeek, endOfWeek, eachDayOfInterval, setHours, setMinutes, isSameDay } from "date-fns";
import type { Event, Calendar } from "@shared/schema";
import { useMemo, useRef, useEffect } from "react";

interface WeekViewProps {
  date: Date;
  events: Event[];
  calendars: Calendar[];
  onEventClick: (event: Event) => void;
  onTimeSlotClick: (startTime: Date) => void;
  onEventDrop: (eventId: string, newStart: Date, newEnd: Date) => void;
}

export function WeekView({
  date,
  events,
  calendars,
  onEventClick,
  onTimeSlotClick,
}: WeekViewProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const weekStart = startOfWeek(date, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 0 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      const currentHour = new Date().getHours();
      const scrollTo = currentHour * 48;
      containerRef.current.scrollTop = scrollTo - 100;
    }
  }, []);

  const getDayEvents = (day: Date) => {
    return events.filter((event) => isSameDay(new Date(event.startTime), day));
  };

  const getEventStyle = (event: Event) => {
    const start = new Date(event.startTime);
    const end = new Date(event.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const duration = (end.getTime() - start.getTime()) / (1000 * 60);

    const calendar = calendars.find((c) => c.id === event.calendarId);

    return {
      top: `${(startMinutes / 60) * 48}px`,
      height: `${(duration / 60) * 48}px`,
      backgroundColor: calendar?.color || "#3b82f6",
    };
  };

  const handleTimeSlotClick = (day: Date, hour: number) => {
    const slotTime = setMinutes(setHours(day, hour), 0);
    onTimeSlotClick(slotTime);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b bg-muted/30">
        <div className="w-16 flex-shrink-0" />
        {weekDays.map((day) => {
          const isToday = isSameDay(day, new Date());
          return (
            <div
              key={day.toISOString()}
              className="flex-1 text-center py-2 border-l"
            >
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {format(day, "EEE")}
              </div>
              <div
                className={`text-lg font-semibold ${
                  isToday ? "text-primary" : ""
                }`}
              >
                {format(day, "d")}
              </div>
            </div>
          );
        })}
      </div>
      <div ref={containerRef} className="flex-1 overflow-y-auto">
        <div className="flex">
          <div className="w-16 flex-shrink-0">
            {hours.map((hour) => (
              <div key={hour} className="h-12 border-b text-right pr-3 text-xs text-muted-foreground">
                {hour === 0 ? "" : format(setHours(new Date(), hour), "h a")}
              </div>
            ))}
          </div>
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="flex-1 relative border-l">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-12 border-b hover-elevate cursor-pointer"
                  onClick={() => handleTimeSlotClick(day, hour)}
                  data-testid={`timeslot-${format(day, "yyyy-MM-dd")}-${hour}`}
                />
              ))}
              <div className="absolute inset-0 pointer-events-none">
                {getDayEvents(day).map((event) => {
                  const calendar = calendars.find((c) => c.id === event.calendarId);
                  if (!calendar?.visible) return null;

                  const style = getEventStyle(event);
                  return (
                    <div
                      key={event.id}
                      className="absolute left-1 right-1 rounded-md px-2 py-1 text-white text-sm cursor-pointer pointer-events-auto border-l-4 hover-elevate overflow-hidden"
                      style={style}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      data-testid={`event-${event.id}`}
                    >
                      <div className="font-medium truncate">{event.title}</div>
                      <div className="text-xs opacity-90 truncate">
                        {format(new Date(event.startTime), "h:mm a")}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
