/* =========================================================
   AICI SCHIMBI TOATE TEXTELE. Restul codului nu trebuie atins.
   După ce modifici, reîncarcă pagina ca să vezi rezultatul.
   ========================================================= */
const CONFIG = {
  brand: {
    name: "Aramă",
    stampila: "ARAMĂ • FATTA A MANO • TRANSILVANIA • ",      // textul gravat pe fundul oalei
    say: "Se citește a-ra-mă. În română înseamnă „cupru”.",
    text1: "Un cuvânt românesc scurt, care spune direct din ce sunt făcute produsele noastre și pe care un italian îl poate pronunța fără efort.",
    text2: "Nu ascundem că venim din România: originea devine o poveste, nu un dezavantaj.",
    logoTitle: "O ștampilă de meșter.",
    logo: "Logo-ul pornește de la litera A, desenată ca profilul unei oale văzute din față și închisă într-un dublu cerc, la fel ca ștampilele meșterilor de altădată.",
    tagline: "Fatta a mano. Fatta per te."
  },

  // capitolele din meniu: cele 7 puncte ale proiectului
  capitole: ["Numele", "Piața", "Cultura", "Profilul", "Produsul", "Strategia", "Ideea"],

  intro: {
    line1: "Gătit cu răbdare.", sub: "Oale și cratițe lucrate manual în România, pentru bucătăria italiană",
    title: "O oală pe care o lași moștenire.",
    text: "Cupru bătut și cositorit manual în atelierul nostru din Transilvania. Fiecare set e configurat de client și vine cu garanție pe viață."
  },

  piata: {
    title: "Italia: o piață matură, care gătește acasă.",
    intro: "Una dintre cele mai bătrâne populații din Europa și una dintre cele mai legate de bucătăria de acasă. Pentru un brand premium, asta înseamnă clienți adulți, cu venit stabil, care cumpără pentru mulți ani.",
    // lit = ce parte din punctele hărții se aprind (0..1)
    stats: [
      { n: 49.2, d: 1, suf: "ani", label: "este vârsta mediană: jumătate dintre italieni sunt mai în vârstă de atât. 51% din populație sunt femei, iar natalitatea e de doar 1,14 copii per femeie.", src: "World Bank, 2025; ISTAT, 2024 și 2025", lit: .5 },
      { n: 83, d: 0, suf: "%", label: "dintre italieni declară că aleg produse Made in Italy.", src: "YouGov, 2025", lit: .83 }
    ],
    publicTitle: "Trei feluri de a sta la masă.",
    publicIntro: "Ne adresăm adulților între 35 și 65 de ani, mai ales din nordul și centrul Italiei, unde puterea de cumpărare e mai mare.",
    public: [
      { t: "Familia care gătește", age: "40–65 de ani, cu copii sau nepoți", d: "Gătesc zilnic și organizează mese lungi în weekend. Caută oale rezistente, care se încălzesc uniform și arată bine pe masă.", img: "img/public-familie.webp" },
      { t: "Pasionatul de gastronomie", age: "30–50 de ani, urban, venit peste medie", d: "Urmărește bucătari pe Instagram, încearcă rețete regionale și vrea unelte de profesionist. Pentru el, personalizarea contează.", img: "img/public-gurmand.webp" },
      { t: "Cadoul important", age: "La nunți, casă nouă, aniversări", d: "Un set gravat cu numele familiei e un cadou personal și durabil, exact ce se caută la o listă de nuntă.", img: "img/public-cadou.webp" }
    ],
    answerTitle: "Nu jucăm jocul lor.",
    answerText: "75% dintre italieni preferă mărcile locale, iar piața are deja nume puternice: Lagostina, Ballarini, Bialetti, Ruffoni.",
    answers: [
      ["Personalizare", "Nu concurăm pe „Made in Italy”. Fiecare set e unic."],
      ["Preț", "Cu aproximativ 20–25% sub mărcile premium consacrate."],
      ["Credibilitate", "Colecții create împreună cu bucătari italieni."],
      ["Garanție pe viață", "Elimină riscul de a încerca un brand nou."]
    ]
  },

  cultura: {
    title: "În Italia, masa e un ritual de familie.",
    intro: "Mesele lungi de duminică, rețetele transmise din generație în generație și ragù-ul care fierbe ore întregi fac din oală un obiect de familie, nu un simplu ustensil.",
    items: [
      { t: "Gătitul lent și regional", d: "Ragù în Emilia-Romagna, risotto în Lombardia, sugo în Campania. Se gătesc încet, ore în șir, și cer oale care distribuie căldura uniform. Exact ce face cuprul." },
      { t: "Anul Nou: afară cu cele vechi", d: "La Napoli exista obiceiul ca de Capodanno să se arunce pe fereastră oale și lucruri vechi. Gestul a rămas mai mult simbolic, dar ideea de început nou e vie. Pe ea construim campania." },
    ]
  },

  profil: {
    title: "Clientul italian, în șase inele.",
    intro: "Modelul lui Geert Hofstede compară culturile pe șase dimensiuni, cu scoruri de la 0 la 100. Am tradus fiecare scor al Italiei într-o decizie pentru brand.",
    // se afișează câte două
    dims: [
      { t: "Distanța față de putere", s: 50, d: "Comunicăm direct și cald, fără ton elitist." },
      { t: "Individualism", s: 76, d: "Fiecare vrea să se exprime prin ce cumpără. Oferim personalizare." },
      { t: "Masculinitate", s: 70, d: "Prezentăm oala ca obiect de performanță și statut." },
      { t: "Evitarea incertitudinii", s: 75, d: "Un brand nou pare riscant. Oferim garanție pe viață și retur gratuit 60 de zile." },
      { t: "Orientare pe termen lung", s: 61, d: "Contează costul pe an de folosire, nu prețul de pe raft." },
      { t: "Indulgență", s: 30, d: "Se cumpără cu cap. Justificăm prețul prin calitate, nu prin impuls." }
    ],
    src: "Scoruri: Hofstede Insights, Italia (setul clasic, 6 dimensiuni)",
    maslowTitle: "De la nevoia de bază la autorealizare.",
    maslow: "Gătitul acoperă nivelul de bază al piramidei lui Maslow: hrana zilnică. Brandul nostru urcă însă pe toată piramida.",
    piramida: [["Autorealizare", "setul creat de tine"], ["Stimă", "gravură, obiect de statut"], ["Apartenență", "masa în familie"], ["Siguranță", "garanție pe viață, materiale sigure"], ["Fiziologic", "gătitul de zi cu zi"]]
  },

  produs: {
    title: "Lucrate de mână în Transilvania.",
    intro: "Fiecare piesă trece prin mâinile unui singur meșter. Procesul durează două zile și a rămas același de generații.",
    steps: [
      { t: "Taglio", d: "Totul începe cu o foaie de cupru, tăiată rotund și curbată pe calapod de lemn." },
      { t: "Martellatura", d: "Sute de lovituri de ciocan întăresc metalul și îi dau textura." },
      { t: "Stagnatura", d: "Interiorul e cositorit manual, la flacără deschisă." },
      { t: "Lucidatura", d: "Lustruire și montarea mânerelor de alamă cu nituri." }
    ],
    materiale: [
      { t: "Rame", l: "Cupru", d: "Conduce căldura de peste 20 de ori mai bine decât inoxul. Sosul se îngroașă uniform, fără să se prindă de margini." },
      { t: "Ghisa smaltata", l: "Fontă emailată", d: "Ține căldura ore întregi. Perfectă pentru ragù, tocănițe și pâine coaptă în oală." },
      { t: "Acciaio", l: "Oțel inoxidabil", d: "Rezistent, ușor de întreținut, merge pe inducție. Pentru bucătăria de zi cu zi." }
    ],
    // piesele din configurator
    produse: [
      { id: "casseruola", t: "Casseruola", price: 189 },
      { id: "padella", t: "Padella", price: 129 },
      { id: "tegame", t: "Tegame", price: 169 },
      { id: "moka", t: "Moka", price: 79 }
    ]
  },

  configurator: {
    title: "Creează-ți setul.",
    finisaje: [{ id: "lucios", t: "Lucios", add: 0 }, { id: "mat", t: "Satinat", add: 10 }, { id: "batut", t: "Bătut manual", add: 25 }],
    manere: [{ id: "alama", t: "Alamă", c: "#cf9f45", add: 0 }, { id: "cupru", t: "Cupru", c: "#c56a30", add: 0 }, { id: "negru", t: "Negru mat", c: "#1b1b1b", add: 12 }, { id: "verde", t: "Verde email", c: "#14503f", add: 12 }],
    gravura: 15, reducere: .1, reducereDeLa: 3, gravuraInitiala: "Famiglia Rossi",
    nota: "Prețuri fictive, pentru proiect. Reducere de 10% de la 3 piese."
  },

  strategie: {
    // primul „P” rămâne pe loc, restul cuvântului se schimbă
    ps: [
      { rest: "rodus", d: "Oale din cupru, fontă emailată și inox, lucrate manual în România, cu garanție pe viață.", list: ["Configurator de set și gravură personală", "Colecții create cu bucătari italieni", "Materiale certificate, fără PFAS"] },
      { rest: "reț", d: "Premium accesibil: cu aproximativ 20–25% sub mărcile premium consacrate, datorită costurilor de producție din România.", list: ["Prețuri psihologice, de la 79 €", "Reducere de 10% pentru seturi", "Accent pe costul pe an de folosire"] },
      { rest: "lasare", d: "Pornim din nord, unde puterea de cumpărare e mai mare, apoi extindem spre centru și sud.", list: ["Magazin online propriu, cu livrare în 48 de ore", "Magazine de specialitate în Milano, Torino, Bologna și Florența", "Un showroom pop-up în Milano"] },
      { rest: "romovare", d: "Comunicăm în italiană, cu accent pe poveste, meșteșug și personalizare. Originea românească e dovada de autenticitate.", list: ["Instagram și TikTok: video cu meșterul și rețete", "Colaborări cu bucătari și creatori culinari italieni", "Showcooking în magazine și la târguri de profil"] }
    ],
    bugetTitle: "Cum împărțim bugetul de promovare.",
    bugetIntro: "Primul an, pentru un public adult care se informează online, dar cumpără după ce vede și atinge produsul.",
    buget: [["Social media și creatori culinari", 35], ["Campania de Anul Nou", 25], ["Showcooking și târguri", 20], ["Magazine partenere", 12], ["Presă de lifestyle", 8]],
    bugetNota: "Procente propuse de echipă, ca exemplu."
  },

  idee: {
    traditie: "Napoli, 31 decembrie.",
    traditieText: "La miezul nopții, tradiția spunea să arunci pe fereastră ce e vechi, ca să faci loc anului care vine.",
    line1: "Butta il vecchio,", ro1: "Aruncă vechiul,",
    line2: "tieni per sempre.", ro2: "păstrează pentru totdeauna.",
    anGravat: "Capodanno 2027",                             // gravura de pe oala nouă
    intro: "În loc să arunci oala veche pe fereastră, o aduci la noi.",
    flowTitle: "De la oala veche la una pe viață.",
    perioada: "26 decembrie – 6 ianuarie, în toată Italia",
    flow: [
      { t: "Aduci oala veche", d: "În magazinele partenere sau prin curier gratuit." },
      { t: "Primești 30% reducere", d: "La un set Aramă configurat de tine, cu gravura gratuită." },
      { t: "Reciclăm metalul", d: "Arătăm în social media câte kilograme am adunat." },
      { t: "Gravăm anul nou", d: "Fiecare oală primește anul, ca amintire a unui început nou." }
    ],
    whyTitle: "De ce funcționează",
    why: [
      { t: "Pornește de la cultura lor", d: "Folosim o tradiție italiană reală, așa că un brand străin vorbește limba culturală locală." },
      { t: "Scade riscul perceput", d: "Reducerea mare și garanția pe viață răspund aversiunii ridicate față de risc (75)." },
      { t: "Se potrivește cu termenul lung", d: "„Păstrează pentru totdeauna” se leagă de orientarea pe termen lung (61) și de o cultură care cumpără cu cap (indulgență 30)." },
      { t: "Creează conținut și vizibilitate", d: "Momentul de Anul Nou, gravura cu anul și reciclarea sunt ușor de povestit pe social media și în presă." }
    ]
  },

  final: {
    title: "Grazie.",
    // Scrie aici numele echipei, de exemplu: ["Ana Pop", "Mihai Ionescu"]. Cât timp lista e goală, nu apare nimic pe site.
    echipa: [],
    loc: "Brașov, România și Milano, Italia",
    surse: [
      ["ISTAT, Indicatori demografici 2025", "https://www.istat.it/en/press-release/demographic-indicators-year-2025/"],
      ["Il Sole 24 Ore, populația Italiei (ISTAT, recensământ 2024)", "https://en.ilsole24ore.com/art/population-italy-12-million-women-more-men-campania-and-youngest-region-AIX37IT"],
      ["World Bank, via worldstats.io, piramida populației 2025", "https://worldstats.io/population-pyramid/italy"],
      ["YouGov, Made in Italy nel cuore", "https://yougov.com/it-it/articoli/52374-made-in-italy-nel-cuore-come-lidentita-guida-i-consumi"],
      ["Hofstede Insights, Country Comparison Tool: Italia", "https://www.hofstede-insights.com/country-comparison-tool?countries=italy"],
      ["Mordor Intelligence, Italy Cookware Market", "https://www.mordorintelligence.com/industry-reports/italy-cookware-market"],
      ["Italia.it, New Year traditions in Italy", "https://www.italia.it/en/italy/things-to-do/new-year-traditions-in-italy"]
    ],
    nota: "Brand fictiv, creat pentru un proiect de Marketing Internațional. Numele, logo-ul și prețurile sunt provizorii."
  }
};
