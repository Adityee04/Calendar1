import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addDays, startOfWeek, endOfWeek } from "date-fns";
import type { Event, Calendar } from "@shared/schema";

interface MonthViewProps {
  date: Date;
  events: Event[];
  calendars: Calendar[];
  onEventClick: (event: Event) => void;
  onDayClick: (date: Date) => void;
}

export function MonthView({
  date,
  events,
  calendars,
  onEventClick,
  onDayClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDayEvents = (day: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.startTime);
      return isSameDay(eventDate, day);
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-7 border-b bg-muted/30">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center py-2 text-sm font-medium text-muted-foreground uppercase tracking-wide"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="flex-1 grid grid-cols-7 auto-rows-fr">
        {calendarDays.map((day) => {
          const isToday = isSameDay(day, new Date());
          const isCurrentMonth = isSameMonth(day, date);
          const dayEvents = getDayEvents(day);

          return (
            <div
              key={day.toISOString()}
              className={`border-r border-b p-1 min-h-24 hover-elevate cursor-pointer ${
                !isCurrentMonth ? "bg-muted/20" : ""
              }`}
              onClick={() => onDayClick(day)}
              data-testid={`day-${format(day, "yyyy-MM-dd")}`}
            >
              <div
                className={`text-sm font-medium mb-1 ${
                  isToday
                    ? "bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center"
                    : !isCurrentMonth
                    ? "text-muted-foreground/50"
                    : ""
                }`}
              >
                {format(day, "d")}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => {
                  const calendar = calendars.find((c) => c.id === event.calendarId);
                  if (!calendar?.visible) return null;

                  return (
                    <div
                      key={event.id}
                      className="text-xs px-1 py-0.5 rounded-sm truncate text-white border-l-2"
                      style={{
                        backgroundColor: calendar?.color || "#3b82f6",
                        borderColor: calendar?.color || "#3b82f6",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      data-testid={`event-${event.id}`}
                    >
                      {event.allDay ? event.title : `${format(new Date(event.startTime), "h:mm a")} ${event.title}`}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground px-1">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
