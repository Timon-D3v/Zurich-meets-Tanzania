import { ComponentFixture, TestBed } from "@angular/core/testing";
import { NewsDeleteNewsComponent } from "./news-delete-news.component";

describe("NewsDeleteNewsComponent", () => {
    let component: NewsDeleteNewsComponent;
    let fixture: ComponentFixture<NewsDeleteNewsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NewsDeleteNewsComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(NewsDeleteNewsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create", () => {
        expect(component).toBeTruthy();
    });
});
