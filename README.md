# Świąteczna kartka

Otwórz [index.html](index.html) w przeglądarce. Strona działa bez kompilacji. Pliki w katalogu głównym są gotowe do obsługi przez GitHub Pages.

- Tekst życzeń znajduje się w sekcji `#writing` w pliku `index.html`.
- `ink.js` animuje pismo. Zmiana treści lub tempa może wymagać ponownego zgrania dźwięku pióra w `lot.m4a`.
- `list.js` steruje odtwarzaniem, kadrowaniem w pionie, muzyką i dźwiękami. W poziomie film zachowuje proporcje 16:9 (1920 × 1080, 60 kl./s po interpolacji). W pionie odtwarzany jest osobny montaż 9:16 w 60 kl./s z pliku `pion.mp4`.
- `list.css` określa wygląd koperty, pasków kinowych i przycisków. Na ekranach dotykowych przyciski pozostają widoczne.
- `film.mp4` zawiera spacer i otwarcie kartki. Po otwarciu animację pyłku kontynuuje `blask.mp4`.
