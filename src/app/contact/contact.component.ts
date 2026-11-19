import { Component, effect, inject, OnInit, PLATFORM_ID, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { NotificationService } from "../services/notification.service";
import { isPlatformBrowser } from "@angular/common";
import { PUBLIC_CONFIG } from "../../publicConfig";
import { ThemeService } from "../services/theme.service";
import { AuthService } from "../services/auth.service";
import { ContactService } from "../services/contact.service";
import { ApiEndpointResponse, GetContactRequestVerificationTokenApiEndpointResponse } from "../..";

@Component({
    selector: "app-contact",
    imports: [ReactiveFormsModule],
    templateUrl: "./contact.component.html",
    styleUrl: "./contact.component.scss",
})
export class ContactComponent implements OnInit {
    submitButtonText = signal("Absenden");
    submitButtonDisabled = signal(false);

    verificationCodeSent = signal(false);

    backgroundImageUrl = signal("/stock/sky.jpg");

    contactForm = new FormGroup({
        firstNameControl: new FormControl(""),
        lastNameControl: new FormControl(""),
        emailControl: new FormControl(""),
        messageControl: new FormControl(""),
    });

    contactVerificationForm = new FormGroup({
        tokenControl: new FormControl(""),
        verificationCodeControl: new FormControl(""),
    });

    private authService = inject(AuthService);
    private themeService = inject(ThemeService);
    private contactService = inject(ContactService);
    private notificationService = inject(NotificationService);

    private platformId = inject(PLATFORM_ID);

    private _updateBackgroundImageUrl = effect(() => {
        this.backgroundImageUrl.set(this.themeService.currentTheme() === "light" ? "/stock/sky.jpg" : "/stock/nightsky.jpg");
    });

    ngOnInit(): void {
        this.backgroundImageUrl.set(this.themeService.getTheme() === "light" ? "/stock/sky.jpg" : "/stock/nightsky.jpg");

        if (this.authService.isLoggedIn()) {
            this.autofill();
        }
    }

    /**
     * <Function>onSubmit</Function>
     *
     * Handles submission of the contact form after validating all required fields.
     * Checks if running in browser context first (to avoid server-side POST requests).
     * Performs client-side validation for firstName, lastName, email (with regex pattern matching), and message
     * (minimum 10 characters required) displaying error notifications for any invalid input.
     * Shows submission loading state by disabling submit button and updating text to "Versenden...".
     * Makes an API request via ContactService.submitMessageAndGetVerificationToken() after passing validation.
     * On successful token generation: shows confirmation notification, switches forms (to verification), updates UI state for awaiting verification code input.
     * On API error or null token: displays error message, resets submission state to original values.
     * On subscription errors: logs to console and notifies user with error then reset button to enabled state.
     *
     * @param {Event} event - The submit event triggered by clicking the contact form's submit button.
     * @returns {void} Does not return a value; handles all async responses via Observable and ensures UI state properly resets. Throws no errors.
     */
    onSubmit(event: Event): void {
        event.preventDefault();

        this.submitButtonDisabled.set(true);
        this.submitButtonText.set("Versenden...");

        const firstName = this.contactForm.value.firstNameControl;
        const lastName = this.contactForm.value.lastNameControl;
        const email = this.contactForm.value.emailControl;
        const message = this.contactForm.value.messageControl;

        if (typeof firstName !== "string" || firstName.trim() === "") {
            this.notificationService.error("Eingabefehler:", "Bitte gib deinen Vornamen ein.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Absenden");

            return;
        }

        if (typeof lastName !== "string" || lastName.trim() === "") {
            this.notificationService.error("Eingabefehler:", "Bitte gib deinen Nachnamen ein.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Absenden");

            return;
        }

        if (typeof email !== "string" || email.trim() === "" || !PUBLIC_CONFIG.REGEX.MATCH_VALID_EMAIL.test(email)) {
            this.notificationService.error("Eingabefehler:", "Bitte gib eine gültige E-Mail-Adresse ein.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Absenden");

            return;
        }

        if (typeof message !== "string" || message.trim() === "" || message.trim().length < 10) {
            this.notificationService.error("Eingabefehler:", "Bitte gib eine Nachricht ein. (Mindestens 10 Zeichen)");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Absenden");

            return;
        }

        if (!isPlatformBrowser(this.platformId)) {
            console.error("Cannot send post request if not in browser context.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Absenden");

            return;
        }

        const request = this.contactService.submitMessageAndGetVerificationToken(firstName.trim(), lastName.trim(), email.trim(), message.trim());

        request.subscribe({
            next: (response: GetContactRequestVerificationTokenApiEndpointResponse) => {
                if (response.error || !response.data?.token) {
                    this.notificationService.error("Fehler:", response.message);

                    this.submitButtonDisabled.set(false);
                    this.submitButtonText.set("Absenden");

                    return;
                }

                this.notificationService.info("Bestätigung erforderlich:", "Um Spam zu vermeiden, bitten wir dich, deine E-Mail-Adresse zu bestätigen. Bitte gib den Code aus deinem Postfach ein, um deine Anfrage zu bestätigen.");

                this.contactForm.reset();

                this.verificationCodeSent.set(true);
                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bestätigen");

                console.info("Verification token:", response.data.token);
                this.contactVerificationForm.patchValue({
                    tokenControl: response.data.token,
                });
            },
            error: (error: unknown) => {
                console.error("Error while submitting contact request:", error);
                this.notificationService.error("Fehler", "Beim Absenden deiner Nachricht ist ein Fehler aufgetreten. Bitte versuche es erneut.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Absenden");
            },
        });
    }

    /**
     * <Function>onVerificationSubmit</Function>
     *
     * Handles submission of the verification token form after validating required fields.
     * Validates submission token format (64-character lowercase alphanumeric string) and verification code format (10-character lowercase alphanumeric string).
     * Checks if running in browser context first (to avoid server-side API calls).
     * Makes an API request via ContactService.confirmVerificationToken() using the provided token and verification code.
     * On successful confirmation: shows success notification, resets verification form, switches back to contact submission mode, re-enables original submit button.
     * On error responses (invalid/expired code): displays error message informing user their request cannot be confirmed.
     * On subscription errors: logs to console and notifies user of error before resetting UI state.
     *
     * @param {Event} event - The submit event triggered by clicking the verification form's submit button.
     * @returns {void} Does not return a value; handles all async responses via Observable and ensures UI properly resets. Throws no errors.
     */
    onVerificationSubmit(event: Event): void {
        event.preventDefault();

        this.submitButtonDisabled.set(true);
        this.submitButtonText.set("Bestätigen...");

        const token = this.contactVerificationForm.value.tokenControl;
        const verificationCode = this.contactVerificationForm.value.verificationCodeControl;

        if (typeof token !== "string" || !PUBLIC_CONFIG.REGEX.MATCH_VALID_VERIFICATION_TOKEN.test(token.toLowerCase())) {
            this.notificationService.error("Applikationsfehler:", "Es wurde kein gültiger Token übermittelt. Bitte lade die Seite neu und versuche es noch einmal.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bestätigen");

            return;
        }

        if (typeof verificationCode !== "string" || !PUBLIC_CONFIG.REGEX.MATCH_VALID_2FA_TOKEN.test(verificationCode.toLowerCase())) {
            this.notificationService.error("Eingabefehler:", "Bitte gib einen gültigen Bestätigungscode ein.");

            this.submitButtonDisabled.set(false);
            this.submitButtonText.set("Bestätigen");

            return;
        }

        const request = this.contactService.confirmVerificationToken(token, verificationCode);

        request.subscribe({
            next: (response: ApiEndpointResponse) => {
                if (response.error) {
                    this.notificationService.error("Fehler:", "Deine Anfrage konnte nicht bestätigt werden, da der Bestätigungscode ungültig oder abgelaufen ist.");

                    this.submitButtonDisabled.set(false);
                    this.submitButtonText.set("Bestätigen");

                    return;
                }

                this.notificationService.success("Versendet!", "Deine E-Mail-Adresse wurde erfolgreich bestätigt und deine Nachricht wurde versendet. Wir werden uns so schnell wie möglich bei dir melden.");

                this.verificationCodeSent.set(false);

                this.contactVerificationForm.reset();

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Absenden");
            },
            error: (error: unknown) => {
                console.error("Error while confirming contact request verification token:", error);
                this.notificationService.error("Fehler", "Beim Bestätigen des Bestätigungscodes ist ein Fehler aufgetreten. Bitte versuche es erneut.");

                this.submitButtonDisabled.set(false);
                this.submitButtonText.set("Bestätigen");
            },
        });
    }

    /**
     * <Function>autofill</Function>
     *
     * Auto-populates the contact form with user's profile information if they are currently logged in.
     * Reads user data from AuthService.user() signal (returns null if not authenticated).
     * Extracts firstName, lastName, and email from user object to pre-fill corresponding form controls.
     * Used during ngOnInit when authService.isLoggedIn() is true to improve user experience for returning visitors.
     *
     * @returns {void} Does not return a value; updates the contactForm with autofilled values via patchValue(). Throws no errors.
     */
    autofill(): void {
        this.contactForm.patchValue({
            firstNameControl: this.authService.user()?.firstName ?? "",
            lastNameControl: this.authService.user()?.lastName ?? "",
            emailControl: this.authService.user()?.email ?? "",
        });
    }
}
