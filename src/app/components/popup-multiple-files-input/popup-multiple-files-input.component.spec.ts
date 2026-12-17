import { ComponentFixture, TestBed } from "@angular/core/testing";
import { PopupMultipleFilesInputComponent } from "./popup-multiple-files-input.component";

describe("PopupMultipleFilesInputComponent", () => {
    let component: PopupMultipleFilesInputComponent;
    let fixture: ComponentFixture<PopupMultipleFilesInputComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PopupMultipleFilesInputComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PopupMultipleFilesInputComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create", () => {
        expect(component).toBeTruthy();
    });
});
