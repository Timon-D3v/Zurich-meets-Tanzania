import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ApiEndpointResponse, GetAllNewsApiEndpointResponse, GetLastXNewsIdsApiEndpointResponse, GetNewsApiEndpointResponse, NewsContent } from "../..";
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root",
})
export class NewsService {
    private http = inject(HttpClient);

    getNews(id: number): Observable<GetNewsApiEndpointResponse> {
        const request = this.http.get<GetNewsApiEndpointResponse>("/api/news/getNews/" + id);

        return request;
    }

    getLatestNews(): Observable<GetNewsApiEndpointResponse> {
        const request = this.http.get<GetNewsApiEndpointResponse>("/api/news/getLatestNews");

        return request;
    }

    getLastXNews(x: number): Observable<GetLastXNewsIdsApiEndpointResponse> {
        const request = this.http.get<GetLastXNewsIdsApiEndpointResponse>("/api/news/getLastXNews/" + x);

        return request;
    }

    getAllNews(): Observable<GetAllNewsApiEndpointResponse> {
        const request = this.http.get<GetAllNewsApiEndpointResponse>(`/api/secured/admin/news/getAllNews`);

        return request;
    }

    createNews(title: string, content: NewsContent, images: { url: string; file: File }[], sendNewsletter: boolean): Observable<ApiEndpointResponse> {
        const formData = new FormData();

        const imageNames = images.map((image) => image.url);

        formData.append("title", title);
        formData.append("newsContent", JSON.stringify(content));
        formData.append("imageNames", JSON.stringify(imageNames));
        formData.append("sendNewsletter", sendNewsletter ? "true" : "false");

        images.forEach((image) => {
            formData.append("images", image.file);
        });

        const request = this.http.post<ApiEndpointResponse>("/api/secured/admin/news/createNews", formData);

        return request;
    }

    updateNews(newsId: number, title: string, content: NewsContent, images: { url: string; file: File }[], sendNewsletter: boolean): Observable<ApiEndpointResponse> {
        const formData = new FormData();

        const imageNames = images.map((image) => image.url);

        formData.append("newsId", newsId.toString());
        formData.append("title", title);
        formData.append("newsContent", JSON.stringify(content));
        formData.append("imageNames", JSON.stringify(imageNames));
        formData.append("sendNewsletter", sendNewsletter ? "true" : "false");

        images.forEach((image) => {
            formData.append("images", image.file);
        });

        const request = this.http.post<ApiEndpointResponse>("/api/secured/admin/news/updateNews", formData);

        return request;
    }

    deleteNews(newsId: number): Observable<ApiEndpointResponse> {
        const request = this.http.post<ApiEndpointResponse>("/api/secured/admin/news/deleteNews", { newsId });

        return request;
    }
}
