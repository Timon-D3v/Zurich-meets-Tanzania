import { Component, effect, inject, input, PLATFORM_ID, signal } from "@angular/core";
import { GetNewsApiEndpointResponse, News } from "../../..";
import { PUBLIC_CONFIG } from "../../../publicConfig";
import { NewsService } from "../../services/news.service";
import { NotificationService } from "../../services/notification.service";
import { isPlatformBrowser } from "@angular/common";
import { LoadingComponent } from "../loading/loading.component";
import { CustomComponentsWrapperComponent } from "../custom-components-wrapper/custom-components-wrapper.component";

@Component({
    selector: "app-news",
    imports: [LoadingComponent, CustomComponentsWrapperComponent],
    templateUrl: "./news.component.html",
    styleUrl: "./news.component.scss",
})
export class NewsComponent {
    id = input<number>(-1);
    isCurrentNews = input<boolean>(false);

    news = signal<News>(PUBLIC_CONFIG.NEWS.LOADING(PUBLIC_CONFIG.FALLBACK_IMAGE_URL));

    failedFetching = signal<boolean>(false);

    private newsService = inject(NewsService);
    private notificationService = inject(NotificationService);

    private platformId = inject(PLATFORM_ID);

    private _updateContent = effect(() => {
        this.loadNews(this.id());
    });

    ngOnInit(): void {
        this.loadNews(this.id());
    }

    loadNews(id: number): void {
        if (!isPlatformBrowser(this.platformId)) {
            console.error("Cannot fetch when not in browser context.");

            this.news.set(PUBLIC_CONFIG.NEWS.ERROR(PUBLIC_CONFIG.FALLBACK_IMAGE_URL, "Cannot fetch when not in browser context."));

            this.failedFetching.set(true);

            return;
        }

        const request = id === -1 ? this.newsService.getLatestNews() : this.newsService.getNews(id);

        request.subscribe({
            next: (response: GetNewsApiEndpointResponse) => {
                if (response.error || response.data === null) {
                    this.notificationService.error("Fehler:", "Die News konnten nicht geladen werden: " + response.message);

                    this.news.set(PUBLIC_CONFIG.NEWS.ERROR(PUBLIC_CONFIG.FALLBACK_IMAGE_URL, response.message));

                    this.failedFetching.set(true);

                    return;
                }

                this.news.set(response.data);

                this.failedFetching.set(false);
            },
            error: (error) => {
                console.error("Error while fetching news:", error);
                this.notificationService.error("Fehler:", "Die News konnten nicht geladen werden. Bitte versuche es erneut.");

                this.news.set(PUBLIC_CONFIG.NEWS.ERROR(PUBLIC_CONFIG.FALLBACK_IMAGE_URL, "Unbekannter Fehler. Bitte versuche es erneut."));

                this.failedFetching.set(true);
            },
        });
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
