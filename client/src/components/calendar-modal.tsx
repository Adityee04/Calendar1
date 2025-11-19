import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Calendar } from "@shared/schema";

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (calendarData: { name: string; color: string }) => void;
  calendar?: Calendar | null;
}

const CALENDAR_COLORS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#10b981", // green
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#14b8a6", // teal
  "#f97316", // orange
];

export function CalendarModal({
  isOpen,
  onClose,
  onSave,
  calendar,
}: CalendarModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(CALENDAR_COLORS[0]);

  useEffect(() => {
    if (calendar) {
      setName(calendar.name);
      setColor(calendar.color);
    } else {
      setName("");
      setColor(CALENDAR_COLORS[0]);
    }
  }, [calendar, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, color });
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setColor(CALENDAR_COLORS[0]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{calendar ? "Edit Calendar" : "Create Calendar"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calendarName">Calendar Name *</Label>
            <Input
              id="calendarName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Calendar"
              required
              data-testid="input-calendar-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {CALENDAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-10 h-10 rounded-md border-2 hover-elevate ${
                    color === c ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  data-testid={`color-${c}`}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button type="submit" data-testid="button-save-calendar">
              {calendar ? "Save Changes" : "Create Calendar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
