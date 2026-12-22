// Alles, was sich ändern kann, steht hier. Der Rest der Seite muss dafür nicht angefasst werden.
const DATEN = {
  // Buchungsweg: 1 = Anfrage, 2 = Sofortbuchung, 3 = Nachricht
  variante: 1,
  vorschau: true,          // true zeigt den Umschalter für die drei Varianten; für Gäste auf false stellen

  preis: 99,               // Euro pro Nacht für 2 Personen
  mindestNaechte: 6,
  email: "mail@granzin3.de",
  telefon: "+4939822296040",
  whatsapp: "",            // z. B. "4917012345678", nur Ziffern; leer = noch keine Nummer
  formularUrl: "",         // Adresse des Formular-Dienstes; leer = Anfrage öffnet das E-Mail-Programm

  // Belegte Zeiträume: Anreise- und Abreisetag. Am Abreisetag kann der nächste Gast anreisen.
  beispielBelegung: true,  // auf false stellen, sobald unten die echten Termine stehen
  belegt: [
    { von: "2026-12-27", bis: "2027-01-03" },
    { von: "2027-02-06", bis: "2027-02-13" },
    { von: "2027-03-26", bis: "2027-04-05" },
    { von: "2027-05-06", bis: "2027-05-17" },
    { von: "2027-06-12", bis: "2027-06-26" },
    { von: "2027-07-10", bis: "2027-07-31" },
    { von: "2027-08-07", bis: "2027-08-21" },
    { von: "2027-09-18", bis: "2027-09-25" },
    { von: "2027-10-09", bis: "2027-10-16" }
  ],

  // Galerie: Datei in den Ordner "bilder" legen und hier eintragen. Reihenfolge = Anzeige.
  galerie: [
    { datei: "gaestehaus.webp", text: "Das Gästehaus mit der blauen Tür" },
    { datei: "wohn-schlafraum.webp", text: "Wohn- und Schlafbereich" },
    { datei: "kueche-essplatz.webp", text: "Küche mit Essecke" },
    { datei: "sofaecke.webp", text: "Sofaecke" },
    { datei: "wohnraum-treppe.webp", text: "Offener Wohnraum mit Treppe nach oben" },
    { datei: "esstisch.webp", text: "Gedeckter Esstisch" },
    { datei: "bad.webp", text: "Duschbad" },
    { datei: "flur.webp", text: "Flur" },
    { datei: "innenhof.webp", text: "Innenhof" },
    { datei: "hof-blaue-tuer.webp", text: "Sitzplätze im Hof" },
    { datei: "see-boot.webp", text: "Mit dem Boot auf dem See" },
    { datei: "granziner-see.webp", text: "Granziner See" },
    { datei: "granzin-dorf.webp", text: "Blick auf das Dorf" },
    { datei: "nationalpark.webp", text: "Wälder und Seen im Nationalpark" },
    { datei: "wiese.webp", text: "Wiesen in der Umgebung" },
    { datei: "steinpilz.webp", text: "Steinpilz im Kiefernwald" }
  ]
};
