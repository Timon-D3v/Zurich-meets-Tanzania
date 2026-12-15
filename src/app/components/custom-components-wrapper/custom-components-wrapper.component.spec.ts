import { ComponentFixture, TestBed } from "@angular/core/testing";
import { CustomComponentsWrapperComponent } from "./custom-components-wrapper.component";

describe("CustomComponentsWrapperComponent", () => {
    let component: CustomComponentsWrapperComponent;
    let fixture: ComponentFixture<CustomComponentsWrapperComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CustomComponentsWrapperComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(CustomComponentsWrapperComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create", () => {
        expect(component).toBeTruthy();
    });
});
