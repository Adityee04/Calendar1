import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, ChevronLeft, ChevronRight, Search, Settings, LogOut, User } from "lucide-react";
import { useLocation } from "wouter";
import { format } from "date-fns";

interface CalendarHeaderProps {
  currentDate: Date;
  view: "day" | "week" | "month";
  onViewChange: (view: "day" | "week" | "month") => void;
  onNavigate: (direction: "prev" | "next" | "today") => void;
  onSearch: (query: string) => void;
  searchQuery: string;
}

export function CalendarHeader({
  currentDate,
  view,
  onViewChange,
  onNavigate,
  onSearch,
  searchQuery,
}: CalendarHeaderProps) {
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setLocation("/login");
  };

  const getDateDisplay = () => {
    if (view === "day") {
      return format(currentDate, "MMMM d, yyyy");
    } else if (view === "week") {
      return format(currentDate, "MMMM yyyy");
    } else {
      return format(currentDate, "MMMM yyyy");
    }
  };

  return (
    <header className="h-14 border-b bg-background px-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary" />
          <h1 className="text-lg font-semibold">Calendar</h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate("today")}
          data-testid="button-today"
        >
          Today
        </Button>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9"
            onClick={() => onNavigate("prev")}
            data-testid="button-prev"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9"
            onClick={() => onNavigate("next")}
            data-testid="button-next"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 max-w-md">
        <div className="text-lg font-semibold text-center" data-testid="text-current-date">
          {getDateDisplay()}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search events"
            className="pl-9"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="flex gap-1 border rounded-md p-1">
          <Button
            variant={view === "day" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("day")}
            data-testid="button-view-day"
          >
            Day
          </Button>
          <Button
            variant={view === "week" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("week")}
            data-testid="button-view-week"
          >
            Week
          </Button>
          <Button
            variant={view === "month" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("month")}
            data-testid="button-view-month"
          >
            Month
          </Button>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="w-9 h-9" data-testid="button-user-menu">
              <User className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => setLocation("/settings")} data-testid="menu-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
