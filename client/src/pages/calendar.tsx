import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CalendarHeader } from "@/components/calendar-header";
import { MiniCalendar } from "@/components/mini-calendar";
import { CalendarList } from "@/components/calendar-list";
import { DayView } from "@/components/day-view";
import { WeekView } from "@/components/week-view";
import { MonthView } from "@/components/month-view";
import { EventModal } from "@/components/event-modal";
import { CalendarModal } from "@/components/calendar-modal";
import { addDays, addWeeks, addMonths, subDays, subWeeks, subMonths, startOfDay } from "date-fns";
import type { Event, Calendar, UserSettings } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function CalendarPage() {
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [searchQuery, setSearchQuery] = useState("");
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedCalendar, setSelectedCalendar] = useState<Calendar | null>(null);
  const [eventInitialDate, setEventInitialDate] = useState<Date | undefined>();

  const { data: settings } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
  });

  const { data: calendars = [], isLoading: calendarsLoading } = useQuery<Calendar[]>({
    queryKey: ["/api/calendars"],
  });

  const { data: allEvents = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const filteredEvents = useMemo(() => {
    let events = allEvents;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      events = events.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.description?.toLowerCase().includes(query) ||
          event.location?.toLowerCase().includes(query)
      );
    }

    return events;
  }, [allEvents, searchQuery]);

  const createEventMutation = useMutation({
    mutationFn: async (eventData: Partial<Event>) => {
      return apiRequest("POST", "/api/events", eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Event Created", description: "Your event has been created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async (eventData: Partial<Event>) => {
      return apiRequest("PATCH", `/api/events/${eventData.id}`, eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Event Updated", description: "Your event has been updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update event", variant: "destructive" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("DELETE", `/api/events/${eventId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Event Deleted", description: "Your event has been deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete event", variant: "destructive" });
    },
  });

  const createCalendarMutation = useMutation({
    mutationFn: async (calendarData: { name: string; color: string }) => {
      return apiRequest("POST", "/api/calendars", calendarData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendars"] });
      toast({ title: "Calendar Created", description: "Your calendar has been created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create calendar", variant: "destructive" });
    },
  });

  const updateCalendarMutation = useMutation({
    mutationFn: async (data: { id: string; name: string; color: string }) => {
      return apiRequest("PATCH", `/api/calendars/${data.id}`, { name: data.name, color: data.color });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendars"] });
      toast({ title: "Calendar Updated", description: "Your calendar has been updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update calendar", variant: "destructive" });
    },
  });

  const deleteCalendarMutation = useMutation({
    mutationFn: async (calendarId: string) => {
      return apiRequest("DELETE", `/api/calendars/${calendarId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Calendar Deleted", description: "Your calendar has been deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete calendar", variant: "destructive" });
    },
  });

  const toggleCalendarMutation = useMutation({
    mutationFn: async (data: { id: string; visible: boolean }) => {
      return apiRequest("PATCH", `/api/calendars/${data.id}`, { visible: data.visible });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendars"] });
    },
  });

  const handleNavigate = (direction: "prev" | "next" | "today") => {
    if (direction === "today") {
      setCurrentDate(new Date());
    } else if (direction === "prev") {
      if (view === "day") setCurrentDate(subDays(currentDate, 1));
      else if (view === "week") setCurrentDate(subWeeks(currentDate, 1));
      else setCurrentDate(subMonths(currentDate, 1));
    } else {
      if (view === "day") setCurrentDate(addDays(currentDate, 1));
      else if (view === "week") setCurrentDate(addWeeks(currentDate, 1));
      else setCurrentDate(addMonths(currentDate, 1));
    }
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setEventInitialDate(undefined);
    setIsEventModalOpen(true);
  };

  const handleTimeSlotClick = (startTime: Date) => {
    if (calendars.length === 0) {
      toast({
        title: "No Calendar",
        description: "Please create a calendar first",
        variant: "destructive",
      });
      return;
    }
    setSelectedEvent(null);
    setEventInitialDate(startTime);
    setIsEventModalOpen(true);
  };

  const handleDayClick = (date: Date) => {
    if (calendars.length === 0) {
      toast({
        title: "No Calendar",
        description: "Please create a calendar first",
        variant: "destructive",
      });
      return;
    }
    setSelectedEvent(null);
    setEventInitialDate(startOfDay(date));
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = (eventData: Partial<Event>) => {
    if (selectedEvent) {
      updateEventMutation.mutate(eventData);
    } else {
      createEventMutation.mutate(eventData);
    }
  };

  const handleSaveCalendar = (calendarData: { name: string; color: string }) => {
    if (selectedCalendar) {
      updateCalendarMutation.mutate({ id: selectedCalendar.id, ...calendarData });
    } else {
      createCalendarMutation.mutate(calendarData);
    }
  };

  const handleCreateCalendar = () => {
    setSelectedCalendar(null);
    setIsCalendarModalOpen(true);
  };

  const handleEditCalendar = (calendar: Calendar) => {
    setSelectedCalendar(calendar);
    setIsCalendarModalOpen(true);
  };

  if (calendarsLoading || eventsLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading calendar...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <CalendarHeader
        currentDate={currentDate}
        view={view}
        onViewChange={setView}
        onNavigate={handleNavigate}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
      />
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r bg-sidebar flex-shrink-0 overflow-y-auto">
          <MiniCalendar selectedDate={currentDate} onSelectDate={setCurrentDate} />
          <CalendarList
            calendars={calendars}
            onToggleCalendar={(id, visible) => toggleCalendarMutation.mutate({ id, visible })}
            onCreateCalendar={handleCreateCalendar}
            onEditCalendar={handleEditCalendar}
            onDeleteCalendar={(id) => deleteCalendarMutation.mutate(id)}
          />
        </aside>
        <main className="flex-1 overflow-hidden flex flex-col">
          {view === "day" && (
            <DayView
              date={currentDate}
              events={filteredEvents}
              calendars={calendars}
              onEventClick={handleEventClick}
              onTimeSlotClick={handleTimeSlotClick}
              onEventDrop={() => {}}
            />
          )}
          {view === "week" && (
            <WeekView
              date={currentDate}
              events={filteredEvents}
              calendars={calendars}
              onEventClick={handleEventClick}
              onTimeSlotClick={handleTimeSlotClick}
              onEventDrop={() => {}}
            />
          )}
          {view === "month" && (
            <MonthView
              date={currentDate}
              events={filteredEvents}
              calendars={calendars}
              onEventClick={handleEventClick}
              onDayClick={handleDayClick}
            />
          )}
        </main>
      </div>
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={(id) => deleteEventMutation.mutate(id)}
        event={selectedEvent}
        calendars={calendars}
        initialDate={eventInitialDate}
      />
      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        onSave={handleSaveCalendar}
        calendar={selectedCalendar}
      />
    </div>
  );
}
