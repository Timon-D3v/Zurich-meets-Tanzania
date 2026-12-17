import { Component, inject, input, output, signal } from "@angular/core";
import { NotificationService } from "../../services/notification.service";
import { CdkDrag, CdkDragDrop, CdkDragPreview, CdkDropList, moveItemInArray } from "@angular/cdk/drag-drop";
import { FilePreviewComponent } from "../file-preview/file-preview.component";
import { LocalFile } from "../../..";
import fi from "@angular/common/locales/fi";

@Component({
    imports: [CdkDragPreview, CdkDropList, CdkDrag, FilePreviewComponent],
    selector: "app-popup-multiple-files-input",
    styleUrl: "./popup-multiple-files-input.component.scss",
    templateUrl: "./popup-multiple-files-input.component.html",
})
export class PopupMultipleFilesInputComponent {
    title = input<string>("Dateien aussuchen:");
    description = input<string>("Bitte suche dir alle Dateien aus, die du hinzufügen möchtest und bringe sie in die richtige Reihenfolge. Du kannst sie auch nachher noch ändern.");
    label = input<string>("Dateien:");
    submitButtonText = input<string>("Hinzufügen");
    accept = input<string>("*");

    private map = new Map<string, string>();

    resultOutput = output<File[]>();
    closeOutput = output<void>();

    files = signal<File[]>([]);

    private notificationService = inject(NotificationService);

    onSubmit(event: Event): void {
        event.preventDefault();

        this.resultOutput.emit(this.files());
    }

    close(): void {
        this.closeOutput.emit();
    }

    onChange(event: Event): void {
        if (!(event.target instanceof HTMLInputElement)) {
            return;
        }

        const inputElement = event.target;

        if (!inputElement.files || inputElement.files.length === 0) {
            this.notificationService.error("Keine Datei ausgewählt:", "Bitte wähle eine Datei aus.");
            return;
        }

        const files = inputElement.files;

        this.files.set([]);

        for (const file of files) {
            const url = URL.createObjectURL(file);

            this.map.set(file.name, url);

            this.files.update((files: File[]): File[] => {
                return [...files, file];
            });
        }
    }

    moveElement(event: CdkDragDrop<string[]>): void {
        moveItemInArray(this.files(), event.previousIndex, event.currentIndex);
    }

    addFiles(event: Event): void {
        if (!(event.target instanceof HTMLInputElement)) {
            return;
        }

        const inputElement = event.target;

        if (!inputElement.files || inputElement.files.length === 0) {
            this.notificationService.error("Keine Datei ausgewählt:", "Bitte wähle eine Datei aus.");
            return;
        }

        const files = inputElement.files;

        for (const file of files) {
            this.files.update((files: File[]): File[] => {
                return [...files, file];
            });
        }
    }

    deleteLast(): void {
        this.files.update((files: File[]): File[] => {
            files.pop();

            return [...files];
        });
    }

    convertFile(file: File): LocalFile {
        return {
            mimeType: file.type,
            id: Math.floor(Math.random() * 100_000 + 1),
            folderId: -1,
            uuid: this.map.get(file.name) ?? "",
            filename: file.name,
        };
    }
}
