import { Component, input } from "@angular/core";
import { CustomElements } from "../../..";
import { BoardComponent } from "../board/board.component";
import { CustomLineComponent } from "../custom-line/custom-line.component";
import { TeamFromIdComponent } from "../team-from-id/team-from-id.component";
import { CustomImageComponent } from "../custom-image/custom-image.component";
import { CustomTitleComponent } from "../custom-title/custom-title.component";
import { CustomTableComponent } from "../custom-table/custom-table.component";
import { CustomVideoComponent } from "../custom-video/custom-video.component";
import { CustomSourceComponent } from "../custom-source/custom-source.component";
import { CustomSubtitleComponent } from "../custom-subtitle/custom-subtitle.component";
import { CustomParagraphComponent } from "../custom-paragraph/custom-paragraph.component";
import { CustomPdfViewerComponent } from "../custom-pdf-viewer/custom-pdf-viewer.component";
import { CustomImageCarouselComponent } from "../custom-image-carousel/custom-image-carousel.component";
import { CustomMultipleListsComponent } from "../custom-multiple-lists/custom-multiple-lists.component";
import { CustomImageWithTextComponent } from "../custom-image-with-text/custom-image-with-text.component";
import { CustomMultipleButtonsComponent } from "../custom-multiple-buttons/custom-multiple-buttons.component";

@Component({
    imports: [
        TeamFromIdComponent,
        CustomLineComponent,
        CustomImageWithTextComponent,
        CustomImageCarouselComponent,
        CustomImageComponent,
        CustomParagraphComponent,
        CustomSubtitleComponent,
        CustomTitleComponent,
        CustomMultipleListsComponent,
        CustomVideoComponent,
        CustomTableComponent,
        CustomSourceComponent,
        CustomPdfViewerComponent,
        CustomMultipleButtonsComponent,
        BoardComponent,
    ],
    selector: "app-custom-components-wrapper",
    styleUrl: "./custom-components-wrapper.component.scss",
    templateUrl: "./custom-components-wrapper.component.html",
})
export class CustomComponentsWrapperComponent {
    elements = input.required<CustomElements>();
}
