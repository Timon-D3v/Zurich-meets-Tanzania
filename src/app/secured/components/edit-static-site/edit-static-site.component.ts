import { Component, input, output } from "@angular/core";
import { CdkDrag, CdkDragDrop, CdkDragPreview, CdkDropList } from "@angular/cdk/drag-drop";
import { StaticSite } from "../../../..";
import { HeroComponent } from "../../../components/hero/hero.component";
import { CustomComponentsWrapperComponent } from "../../../components/custom-components-wrapper/custom-components-wrapper.component";

@Component({
    selector: "app-edit-static-site",
    imports: [CdkDragPreview, CdkDropList, CdkDrag, HeroComponent, CustomComponentsWrapperComponent],
    templateUrl: "./edit-static-site.component.html",
    styleUrl: "./edit-static-site.component.scss",
})
export class EditStaticSiteComponent {
    readonly site = input.required<StaticSite>();

    moveOutput = output<CdkDragDrop<string[]>>();
    editOutput = output<number>();
    deleteOutput = output<number>();

    moveElement(event: CdkDragDrop<string[]>): void {
        this.moveOutput.emit(event);
    }

    editElement(index: number): void {
        this.editOutput.emit(index);
    }

    deleteElement(index: number): void {
        this.deleteOutput.emit(index);
    }
}
