import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Calendar } from "@shared/schema";

interface CalendarListProps {
  calendars: Calendar[];
  onToggleCalendar: (calendarId: string, visible: boolean) => void;
  onCreateCalendar: () => void;
  onEditCalendar: (calendar: Calendar) => void;
  onDeleteCalendar: (calendarId: string) => void;
}

export function CalendarList({
  calendars,
  onToggleCalendar,
  onCreateCalendar,
  onEditCalendar,
  onDeleteCalendar,
}: CalendarListProps) {
  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">My Calendars</h3>
        <Button
          variant="ghost"
          size="icon"
          className="w-7 h-7"
          onClick={onCreateCalendar}
          data-testid="button-create-calendar"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-1">
        {calendars.map((calendar) => (
          <div
            key={calendar.id}
            className="flex items-center gap-2 py-2 px-3 rounded-md hover-elevate group"
            data-testid={`calendar-item-${calendar.id}`}
          >
            <Checkbox
              checked={calendar.visible}
              onCheckedChange={(checked) => onToggleCalendar(calendar.id, !!checked)}
              data-testid={`checkbox-calendar-${calendar.id}`}
            />
            <div
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: calendar.color }}
            />
            <span className="flex-1 text-sm truncate">{calendar.name}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 opacity-0 group-hover:opacity-100"
                  data-testid={`button-calendar-menu-${calendar.id}`}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onEditCalendar(calendar)}
                  data-testid={`menu-edit-calendar-${calendar.id}`}
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDeleteCalendar(calendar.id)}
                  className="text-destructive"
                  data-testid={`menu-delete-calendar-${calendar.id}`}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
        {calendars.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-4">
            No calendars yet. Create one to get started!
          </div>
        )}
      </div>
    </div>
  );
}
