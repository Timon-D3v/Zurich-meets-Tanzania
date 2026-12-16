import { Component, inject, PLATFORM_ID, signal, OnInit } from "@angular/core";
import { NotificationService } from "../../../services/notification.service";
import { ApiEndpointResponse, GetAllNewsApiEndpointResponse, News } from "../../../..";
import { PopupSelectionInputComponent } from "../../../components/popup-selection-input/popup-selection-input.component";
import { formatDateRangeString } from "../../../../shared/utils";
import { NewsService } from "../../../services/news.service";

@Component({
    imports: [PopupSelectionInputComponent],
    selector: "app-news-delete-news",
    styleUrl: "./news-delete-news.component.scss",
    templateUrl: "./news-delete-news.component.html",
})
export class NewsDeleteNewsComponent implements OnInit {
    news = signal<News[]>([]);
    selectionOpen = signal<boolean>(true);

    private newsIdMap = new Map<string, number>();

    private newsService = inject(NewsService);
    private notificationService = inject(NotificationService);

    private platformId = inject(PLATFORM_ID);

    ngOnInit(): void {
        this.getAllNews();
    }

    getAllNews(): void {
        const request = this.newsService.getAllNews();

        request.subscribe({
            next: (response: GetAllNewsApiEndpointResponse) => {
                if (response.error || response.data === null) {
                    this.notificationService.error("Fehler beim Laden der News", "Die News konnten nicht geladen werden: " + response.message);

                    return;
                }

                this.news.set(response.data);
            },
            error: (error) => {
                console.error("Error while fetching news:", error);
                this.notificationService.error("Fehler beim Laden der News", "Die News konnten nicht geladen werden. Bitte versuche es später erneut.");
            },
        });
    }

    deleteNews(readableNews: string): void {
        this.closeSelection();

        const id = this.newsIdMap.get(readableNews);

        if (typeof id !== "number" || isNaN(id) || id < 1) {
            this.notificationService.error("News nicht gefunden", "Die News konnten nicht gefunden werden. Bitte aktualisiere die Seite und versuche es erneut.");

            return;
        }

        const request = this.newsService.deleteNews(id);

        request.subscribe({
            next: (response: ApiEndpointResponse) => {
                if (response.error) {
                    this.notificationService.error("Fehler beim Löschen", "Die News konnten nicht gelöscht werden: " + response.message);

                    this.closeSelection();

                    return;
                }

                this.notificationService.success("News gelöscht", "Die News wurden erfolgreich gelöscht.");

                // Refresh the news
                this.getAllNews();
            },
            error: (error: unknown) => {
                console.error("Error while deleting news:", error);

                this.notificationService.error("Fehler beim Löschen", "Die News konnten nicht gelöscht werden. Bitte versuche es später erneut.");
            },
        });
    }

    openSelection(): void {
        this.selectionOpen.set(true);
    }

    closeSelection(): void {
        this.selectionOpen.set(false);
    }

    getReadableNewsNames(news: News[]): string[] {
        const readableNews: string[] = [];

        const getNewsName = (news: News, round = 0): string => {
            let newsName = news.title;

            if (round >= 1) {
                newsName += ` (${new Date(news.date).toLocaleDateString()})`;
            }

            if (round >= 2) {
                newsName += ` [${news.id}]`;
            }

            if (round > 2) {
                newsName += `{${round}}`;
            }

            if (readableNews.includes(newsName)) {
                return getNewsName(news, round + 1);
            }

            return newsName;
        };

        for (const element of news) {
            const newsName = getNewsName(element);

            readableNews.push(newsName);

            this.newsIdMap.set(newsName, element.id);
        }

        return readableNews;
    }
}
