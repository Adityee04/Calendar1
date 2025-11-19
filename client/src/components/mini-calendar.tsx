import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from "date-fns";
import { useState } from "react";

interface MiniCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export function MiniCalendar({ selectedDate, onSelectDate }: MiniCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const firstDayOfWeek = monthStart.getDay();
  const emptyCells = Array(firstDayOfWeek).fill(null);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="p-4 border-b">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">{format(currentMonth, "MMMM yyyy")}</h3>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            data-testid="button-mini-prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            data-testid="button-mini-next"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day, index) => (
          <div key={`weekday-${index}`} className="text-xs font-medium text-center text-muted-foreground pb-1">
            {day[0]}
          </div>
        ))}
        {emptyCells.map((_, index) => (
          <div key={`empty-${index}`} />
        ))}
        {days.map((day) => {
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, new Date());
          const isCurrentMonth = isSameMonth(day, currentMonth);

          return (
            <Button
              key={day.toISOString()}
              variant="ghost"
              size="icon"
              className={`w-8 h-8 p-0 text-xs hover-elevate ${
                isSelected
                  ? "bg-primary text-primary-foreground hover:bg-primary"
                  : isToday
                  ? "font-semibold"
                  : !isCurrentMonth
                  ? "text-muted-foreground/40"
                  : ""
              }`}
              onClick={() => onSelectDate(day)}
              data-testid={`mini-day-${format(day, "yyyy-MM-dd")}`}
            >
              {format(day, "d")}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
