import { Component, inject, input, output, PLATFORM_ID } from "@angular/core";
import { News } from "../../../..";
import { PUBLIC_CONFIG } from "../../../../publicConfig";
import { CustomComponentsWrapperComponent } from "../../../components/custom-components-wrapper/custom-components-wrapper.component";
import { CdkDrag, CdkDragDrop, CdkDragPreview, CdkDropList } from "@angular/cdk/drag-drop";

@Component({
    selector: "app-news-edit-news",
    imports: [CustomComponentsWrapperComponent, CdkDragPreview, CdkDropList, CdkDrag],
    templateUrl: "./news-edit-news.component.html",
    styleUrl: "./news-edit-news.component.scss",
})
export class NewsEditNewsComponent {
    newsTitle = input<string | null>(null);
    news = input<News>(PUBLIC_CONFIG.NEWS.LOADING(PUBLIC_CONFIG.FALLBACK_IMAGE_URL));

    moveOutput = output<CdkDragDrop<string[]>>();
    editOutput = output<number>();
    deleteOutput = output<number>();

    readonly FALLBACK_IMAGE_URL = PUBLIC_CONFIG.FALLBACK_IMAGE_URL;

    private platformId = inject(PLATFORM_ID);

    moveElement(event: CdkDragDrop<string[]>): void {
        this.moveOutput.emit(event);
    }

    editElement(index: number): void {
        this.editOutput.emit(index);
    }

    deleteElement(index: number): void {
        this.deleteOutput.emit(index);
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString("de-CH", {
            weekday: "short",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    }
}
