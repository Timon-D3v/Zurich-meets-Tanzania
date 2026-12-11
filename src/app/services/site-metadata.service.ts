import { inject, Injectable } from "@angular/core";
import { PUBLIC_CONFIG } from "../../publicConfig";
import { PageDescription } from "../..";
import { Meta, Title } from "@angular/platform-browser";
import { PublicEnvService } from "./public-env.service";

@Injectable({
    providedIn: "root",
})
export class SiteMetadataService {
    private meta = inject(Meta);
    private titleService = inject(Title);

    private publicEnvService = inject(PublicEnvService);

    getMetadataForRoute(route: string): PageDescription {
        try {
            if (Object.keys(PUBLIC_CONFIG.ROUTES.TITLES).includes(route)) {
                return PUBLIC_CONFIG.ROUTES.TITLES[route as `/${string}`];
            } else if (route.includes("/blog/")) {
                const title = decodeURIComponent(decodeURIComponent(route?.split("/")?.pop() ?? "")); //! No idea why this has to be twice. But I guess it works so I will leave it for now

                return {
                    title: title === "" ? "Blog" : title,
                    description: "Keine Beschreibung für diese Seite gefunden...",
                    lastUpdated: `(Unbekannt): ${Date()}`,
                };
            } else if (route.includes("/gallery/")) {
                const title = decodeURIComponent(decodeURIComponent(route?.split("/")?.pop() ?? "")); //! No idea why this has to be twice. But I guess it works so I will leave it for now

                return {
                    title: title === "" ? "Galerie" : title,
                    description: "Keine Beschreibung für diese Seite gefunden...",
                    lastUpdated: `(Unbekannt): ${Date()}`,
                };
            }

            throw new Error("No title found for route.");
        } catch (error) {
            if (error instanceof Error) {
                console.error("Error getting metadata for route:", error.message);
            }

            return {
                title: PUBLIC_CONFIG.NAME,
                description: "Keine Beschreibung für diese Seite gefunden...",
                lastUpdated: `(Unbekannt): ${Date()}`,
            };
        }
    }

    async updateMetadataForRoute(route: string): Promise<void> {
        const ORIGIN = await this.publicEnvService.getOrigin();

        const { title, description, lastUpdated } = this.getMetadataForRoute(route as `/${string}`);

        this.titleService.setTitle(title + PUBLIC_CONFIG.ROUTES.TITLE_SUFFIX);
        this.meta.updateTag({ content: title + PUBLIC_CONFIG.ROUTES.TITLE_SUFFIX }, "property='og:title'");

        this.meta.updateTag({ content: description }, "name='description'");
        this.meta.updateTag({ content: description }, "property='og:description'");

        this.meta.updateTag({ content: ORIGIN + route }, "property='og:url'");

        this.meta.updateTag({ content: lastUpdated }, "name='last-modified'");

        console.log("Title set to:", title + PUBLIC_CONFIG.ROUTES.TITLE_SUFFIX);
        console.log("Description set to:", description);
    }

    updateRobotsSettingsForRoute(route: string): void {
        if (PUBLIC_CONFIG.ROUTES.TYPES.ADMIN.includes(route)) {
            this.meta.updateTag({ content: "noindex,nofollow,noarchive" }, "name='robots'");
            this.meta.updateTag({ content: "noindex,nofollow,noarchive" }, "name='googlebot'");
        } else if (PUBLIC_CONFIG.ROUTES.TYPES.SECURED.includes(route) || PUBLIC_CONFIG.ROUTES.TYPES.AUTH.includes(route)) {
            this.meta.updateTag({ content: "index,follow,noarchive" }, "name='robots'");
            this.meta.updateTag({ content: "index,follow,noarchive" }, "name='googlebot'");
        } else {
            this.meta.updateTag({ content: "index,follow,archive" }, "name='robots'");
            this.meta.updateTag({ content: "index,follow,archive" }, "name='googlebot'");
        }
    }

    async setDefaultMetadata(): Promise<void> {
        const ORIGIN = await this.publicEnvService.getOrigin();

        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["CHAIRMAN"].name }, "name='chairman'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["CHAIRMAN"].email }, "name='chairman-contact'");

        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["SECRETARY"].name }, "name='secretary'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["SECRETARY"].email }, "name='secretary-contact'");

        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["DEVELOPER"].name }, "name='developer'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["DEVELOPER"].email }, "name='developer-contact'");
        this.meta.updateTag({ content: (PUBLIC_CONFIG.PERSONAS["DEVELOPER"].website as string) + "/contact" }, "name='developer-contact-page'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["DEVELOPER"].website as string }, "name='developer-website'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["DEVELOPER"].linkedIn as string }, "name='developer-linkedIn'");
        this.meta.updateTag({ content: PUBLIC_CONFIG.PERSONAS["DEVELOPER"].github as string }, "name='developer-github'");

        this.meta.updateTag({ content: ORIGIN + "/contact" }, "name='contact-page'");

        this.meta.updateTag({ content: PUBLIC_CONFIG.THEME_COLOR }, "name='theme-color'");
    }
}
