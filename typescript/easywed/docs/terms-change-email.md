# Email about the new terms (§ 16)

The email itself is `templates/policy-updates/2027-01-ai-assistants.html`, Polish first and English below. It goes with the release that publishes the terms and the privacy policy describing the AI connector. Have a lawyer read it together with them.

Subject: `Zmiana regulaminu i polityki prywatności easywed. / Changes to our terms and privacy policy`

- Send it on the day of that release, from `szymon@easywed.app`, to every account. The 14 days run from this email.
- § 16 ust. 2 says the changed terms are _sent_, not only linked. Attach both documents as PDFs, printed from `/pl/terms` and `/pl/privacy`.
- Replace every `[DATA]` and `[DATE]` with `termsEffective` from `src/lib/legal/config.ts`, for example "16 stycznia 2027 r." and "16 January 2027".
- One recipient per message, or BCC. Never a shared To or CC.
- It is a notice about the contract, so it goes to everyone, and there is no unsubscribe link. Keep promotion out of it.
- Keep a record of who it went to and when.

Supabase doesn't send this one. The files directly in `templates/` are its sign-in emails; `templates/policy-updates/` is sent by hand, one file per change, kept as a record of what people were told.
