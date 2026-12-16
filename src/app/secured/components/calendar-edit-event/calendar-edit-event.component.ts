import { Component, inject, OnInit, PLATFORM_ID, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { NotificationService } from "../../../services/notification.service";
import { isPlatformBrowser } from "@angular/common";
import { CalendarService } from "../../../services/calendar.service";
import { formatDateRangeString } from "../../../../shared/utils";
import { ApiEndpointResponse, CalendarEvent, GetCalendarEventsApiEndpointResponse } from "../../../..";
import { PopupSelectionInputComponent } from "../../../components/popup-selection-input/popup-selection-input.component";
import { throws } from "assert";

@Component({
    imports: [ReactiveFormsModule, PopupSelectionInputComponent],
    selector: "app-calendar-edit-event",
    styleUrl: "./calendar-edit-event.component.scss",
    templateUrl: "./calendar-edit-event.component.html",
})
export class CalendarEditEventComponent implements OnInit {
    submitButtonText = signal<string>("Bearbeiten");
    submitButtonDisabled = signal<boolean>(false);
    selectionOpen = signal<boolean>(true);

    events = signal<CalendarEvent[]>([]);
    selectedEvent = signal<CalendarEvent | null>(null);

    private eventsIdsMap = new Map<string, number>();

    editCalendarEventForm = new FormGroup({
        eventDescriptionControl: new FormControl<string>(""),
        multipleDaysControl: new FormControl<boolean>(false),
        startDateControl: new FormControl<string>(""),
        endDateControl: new FormControl<string>(""),
        eventDateControl: new FormControl<string>(""),
        specificTimeControl: new FormControl<boolean>(false),
        startTimeControl: new FormControl<string>(""),
        endTimeControl: new FormControl<string>(""),
    });

    eventIsMultipleDays = signal<boolean>(false);
    eventTimeIsSpecific = signal<boolean>(false);

    private calendarService = inject(CalendarService);
    private notificationService = inject(NotificationService);

    private platformId = inject(PLATFORM_ID);

    ngOnInit(): void {
        this.getAllEvents();
    }

    getAllEvents(): void {
        const calendarRequest = this.calendarService.getAllEvents();

        calendarRequest.subscribe({
            next: (response: GetCalendarEventsApiEndpointResponse) => {
                if (response.error) {
                    this.notificationService.error("Fehler beim Laden der Events", "Die Events konnten nicht geladen werden: " + response.message);

                    return;
                }

                this.events.set(response.data);
            },
            error: (error) => {
                console.error("Error while fetching calendar events:", error);
                this.notificationService.error("Fehler beim Laden der Events", "Die Events konnten nicht geladen werden. Bitte versuche es später erneut.");
            },
        });
    }

    onSubmit(event: Event): void {
        event.preventDefault();

        this.submitButtonDisabled.set(true);
        this.submitButtonText.set("Verarbeiten...");

        const title = this.editCalendarEventForm.value.eventDescriptionControl;
        const isMultipleDays = this.editCalendarEventForm.value.multipleDaysControl;
        const startDate = this.editCalendarEventForm.value.startDateControl;
        const endDate = this.editCalendarEventForm.value.endDateControl;
        const date = this.editCalendarEventForm.value.eventDateControl;
        const timeIsSpecific = this.editCalendarEventForm.value.specificTimeControl;
        const startTime = this.editCalendarEventForm.value.startTimeControl;
        const endTime = this.editCalendarEventForm.value.endTimeControl;

        if (!isPlatformBrowser(this.platformId)) {
            console.error("Cannot send post request if not in browser context.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bearbeiten");

            return;
        }

        if (typeof isMultipleDays !== "boolean") {
            this.notificationService.error("Eingabefehler:", "Bitte gib an, ob es sich um ein mehrtägiges Event handelt oder nicht.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bearbeiten");

            return;
        }

        if (typeof timeIsSpecific !== "boolean") {
            this.notificationService.error("Eingabefehler:", "Bitte gib an, ob es sich um ein Event mit spezifischer Uhrzeit handelt oder nicht.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bearbeiten");

            return;
        }

        if (typeof title !== "string" || title.trim() === "") {
            this.notificationService.error("Eingabefehler:", "Bitte gib dem Event eine Beschreibung.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bearbeiten");

            return;
        }

        if (isMultipleDays) {
            if (typeof startDate !== "string" || startDate.trim() === "" || isNaN(Date.parse(startDate))) {
                this.notificationService.error("Eingabefehler:", "Bitte gib ein gültiges Startdatum ein.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }

            if (typeof endDate !== "string" || endDate.trim() === "" || isNaN(Date.parse(endDate))) {
                this.notificationService.error("Eingabefehler:", "Bitte gib ein gültiges Enddatum ein.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }

            if (new Date(startDate) >= new Date(endDate)) {
                this.notificationService.error("Eingabefehler:", "Das Startdatum darf nicht nach dem Enddatum liegen.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }
        } else {
            if (typeof date !== "string" || date.trim() === "" || isNaN(Date.parse(date))) {
                this.notificationService.error("Eingabefehler:", "Bitte gib ein gültiges Datum ein.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }
        }

        if (timeIsSpecific) {
            if (typeof startTime !== "string" || startTime.trim() === "" || !/^\d{2}:\d{2}$/.test(startTime)) {
                this.notificationService.error("Eingabefehler:", "Bitte gib eine gültige Startzeit im Format HH:MM ein.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }

            if (typeof endTime !== "string" || endTime.trim() === "" || !/^\d{2}:\d{2}$/.test(endTime)) {
                this.notificationService.error("Eingabefehler:", "Bitte gib eine gültige Endzeit im Format HH:MM ein.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }

            if (new Date(`2000-01-01T${startTime}:00`) >= new Date(`2000-01-01T${endTime}:00`)) {
                this.notificationService.error("Eingabefehler:", "Die Startzeit darf nicht nach der Endzeit liegen.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                return;
            }
        }

        const request = this.calendarService.createEvent(title, isMultipleDays, date ?? "", startDate ?? "", endDate ?? "", timeIsSpecific, startTime ?? "", endTime ?? "");

        request.subscribe({
            next: (response) => {
                if (response.error) {
                    this.notificationService.error("Fehler:", response.message);

                    this.submitButtonDisabled.set(false);
                    this.submitButtonText.set("Bearbeiten");

                    return;
                }

                this.notificationService.success("Erfolg:", "Das Event wurde erfolgreich zum Kalender hinzugefügt.");

                this.editCalendarEventForm.reset();

                this.editCalendarEventForm.patchValue({
                    multipleDaysControl: false,
                    specificTimeControl: false,
                });

                this.eventIsMultipleDays.set(false);
                this.eventTimeIsSpecific.set(false);

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bearbeiten");

                this.deleteEvent(this.selectedEvent()?.id ?? -1);

                this.selectedEvent.set(null);
            },
            error: (error) => {
                console.error(error);
                this.notificationService.error("Fataler Fehler:", "Beim Erstellen des Events ist ein fataler Fehler aufgetreten: " + error.message);
            },
        });

        console.log("Form Value:", this.editCalendarEventForm.value);

        this.submitButtonDisabled.set(false);
        this.submitButtonText.set("Bearbeiten");
    }

    deleteEvent(eventId: number): void {
        if (eventId === -1) {
            this.notificationService.error("Event nicht gefunden", "Das Event konnte nicht gefunden werden. Bitte aktualisiere die Seite und versuche es erneut.");

            return;
        }

        const request = this.calendarService.deleteEvent(eventId);

        request.subscribe({
            next: (response: ApiEndpointResponse) => {
                if (response.error) {
                    this.notificationService.error("Fehler beim Löschen", "Das Event konnte nicht gelöscht werden: " + response.message);

                    this.closeSelection();

                    return;
                }

                this.notificationService.success("Event gelöscht", "Das Event wurde erfolgreich gelöscht.");

                // Refresh the events
                this.getAllEvents();
            },
            error: (error: unknown) => {
                console.error("Error while deleting event:", error);

                this.notificationService.error("Fehler beim Löschen", "Das Event konnte nicht gelöscht werden. Bitte versuche es später erneut.");
            },
        });
    }

    selectEvent(eventTitle: string): void {
        this.selectionOpen.set(false);

        const id = this.eventsIdsMap.get(eventTitle);

        if (typeof id !== "number" || isNaN(id) || id < 1) {
            this.notificationService.error("Event nicht gefunden", "Das Event konnten nicht gefunden werden. Bitte aktualisiere die Seite und versuche es erneut.");

            return;
        }

        for (const event of this.events()) {
            if (event.id === id) {
                this.selectedEvent.set(event);

                const [startDate, startTime] = event.startDate.replace(/(\d{2}:\d{2}):\d{2}$/, "$1").split(" ");
                const [endDate, endTime] = event.endDate.replace(/(\d{2}:\d{2}):\d{2}$/, "$1").split(" ");

                const startTimeIsSameAsEndTime = startTime === endTime;
                const startDateIsSameAsEndDate = startDate === endDate;

                this.eventTimeIsSpecific.set(!startTimeIsSameAsEndTime);
                this.eventIsMultipleDays.set(!startDateIsSameAsEndDate);

                this.editCalendarEventForm.patchValue({
                    eventDescriptionControl: event.title,
                    startDateControl: startDate,
                    endDateControl: endDate,
                    eventDateControl: startDate,
                    startTimeControl: startTime,
                    endTimeControl: endTime,
                    multipleDaysControl: !startDateIsSameAsEndDate,
                    specificTimeControl: !startTimeIsSameAsEndTime,
                });

                break;
            }
        }
    }

    openSelection(): void {
        this.selectionOpen.set(true);
    }

    closeSelection(): void {
        this.selectionOpen.set(false);
    }

    toggleIfEventIsMultipleDays(): void {
        this.eventIsMultipleDays.update((isMultipleDays) => !isMultipleDays);
    }

    toggleIfEventTimeIsSpecific(): void {
        this.eventTimeIsSpecific.update((isSpecific) => !isSpecific);
    }

    getEventTitles(events: CalendarEvent[]): string[] {
        const readableEvents: string[] = [];

        this.eventsIdsMap = new Map();

        for (const event of events) {
            const eventTitle = `${formatDateRangeString(new Date(event.startDate), new Date(event.endDate))} - ${event.title}`;

            readableEvents.push(eventTitle);

            this.eventsIdsMap.set(eventTitle, event.id);
        }

        return readableEvents;
    }
}
