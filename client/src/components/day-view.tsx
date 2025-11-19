import { format, setHours, setMinutes, isSameDay } from "date-fns";
import type { Event, Calendar } from "@shared/schema";
import { useMemo, useRef, useEffect } from "react";

interface DayViewProps {
  date: Date;
  events: Event[];
  calendars: Calendar[];
  onEventClick: (event: Event) => void;
  onTimeSlotClick: (startTime: Date) => void;
  onEventDrop: (eventId: string, newStart: Date, newEnd: Date) => void;
}

export function DayView({
  date,
  events,
  calendars,
  onEventClick,
  onTimeSlotClick,
  onEventDrop,
}: DayViewProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const containerRef = useRef<HTMLDivElement>(null);

  const dayEvents = useMemo(() => {
    return events.filter((event) => isSameDay(new Date(event.startTime), date));
  }, [events, date]);

  useEffect(() => {
    if (containerRef.current) {
      const currentHour = new Date().getHours();
      const scrollTo = currentHour * 48;
      containerRef.current.scrollTop = scrollTo - 100;
    }
  }, []);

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
      left: "0",
      right: "0",
    };
  };

  const handleTimeSlotClick = (hour: number) => {
    const slotTime = setMinutes(setHours(date, hour), 0);
    onTimeSlotClick(slotTime);
  };

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto">
      <div className="flex">
        <div className="w-16 flex-shrink-0">
          {hours.map((hour) => (
            <div key={hour} className="h-12 border-b text-right pr-3 text-xs text-muted-foreground">
              {hour === 0 ? "" : format(setHours(new Date(), hour), "h a")}
            </div>
          ))}
        </div>
        <div className="flex-1 relative border-l">
          {hours.map((hour) => (
            <div
              key={hour}
              className="h-12 border-b hover-elevate cursor-pointer"
              onClick={() => handleTimeSlotClick(hour)}
              data-testid={`timeslot-${hour}`}
            />
          ))}
          <div className="absolute inset-0 pointer-events-none">
            {dayEvents.map((event) => {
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
                    {format(new Date(event.startTime), "h:mm a")} - {format(new Date(event.endTime), "h:mm a")}
                  </div>
                  {event.location && (
                    <div className="text-xs opacity-90 truncate">{event.location}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
