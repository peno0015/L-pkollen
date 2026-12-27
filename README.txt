LÖPKOLLEN – SÄSONG 2027 (NY STARTSIDA)
======================

En enkel, fristående PWA på svenska. Ingen Firebase, inloggning,
extern serverdatabas eller API-nyckel behövs.

TESTA PÅ DATORN
1. Packa upp ZIP-filen.
2. Öppna index.html för en grundläggande förhandsvisning, eller
   öppna mappen i VS Code och starta en lokal webbserver (t.ex.
   Live Server). En lokal server rekommenderas eftersom webbläsare
   kan hantera lokal lagring annorlunda för file://-adresser.

INSTALLERA PÅ IPHONE
1. Publicera innehållet i mappen Lopkollen på en statisk webbserver
   med HTTPS (samma sätt som dina tidigare PWA-appar). Alla filer
   ska ligga i samma mapp på webbplatsen.
2. Öppna den resulterande HTTPS-adressen i Safari på iPhone.
3. Tryck Dela och välj Lägg till på hemskärmen.
4. Appen kan även användas offline efter den första fullständiga
   inläsningen, om webbläsaren installerat service workern.

SÅ ANVÄNDER DU APPEN
- Start visar nästa oavklarade aktivitet och tio följande pass i
  datumordning. Bocka av för att gå vidare. Äldre oavklarade pass
  ligger kvar tills du genomför, flyttar eller tar bort dem.
- Plusknappen på Start lägger till ett nytt pass med dagens datum.
- Kalender: tryck på ett datum för att filtrera listan. Tryck igen eller
  välj Visa hela månaden för att visa alla månadens pass.
- Tryck på passets namn för att visa detaljer och redigera typ, namn,
  datum, tempo, beskrivning och om passet är frivilligt.
- Nytt pass: lägg till ett eget pass. Ta bort: tar bort ett pass.
- Bocka av: det genomförda passet försvinner från kalendern,
  du får XP och det hamnar i Historik. Ångra finns direkt efteråt.
- Historik: återställ genomförda pass om du bockat av fel.
- Mina lopp: se datum, mål och registrera ditt resultat via Redigera.
- Framsteg: se XP, nivå, träningsstatistik och upplåsta märken.
- Kugghjulet: exportera/importera säkerhetskopior och stäng av
  animationer. Återställ originalkalender tar bort alla egna ändringar.

SPARNING
Alla uppgifter sparas i localStorage för just den adress och
webbläsare där du använder appen. Dator och iPhone synkar inte.
Om du rensar webbläsardata eller byter webbplatsadress kan
uppgifterna försvinna. Exportera en JSON-säkerhetskopia
regelbundet, och importera den på en ny enhet vid behov.

TRÄNINGSPLAN
Startplanen innehåller 150 träningspass och fyra tävlingar,
januari–december 2027. Januari har ett frivilligt långpass och
intervaller på helgen. Resten av våren och sommaren utgår från
ett kvalitetspass, ett lugnt pass och ett långpass. I september–
oktober byts delar av träningen mot terräng. Tävlingsveckorna
är lättare. Efter sista loppet ligger lugn underhållsträning.

Datumen kommer från dig. Tempon och pass är preliminära förslag,
inte krav. Justera efter dagsform och arbetsbelastning. Vid
behov flytta, korta ned eller radera ett pass. Inga straff eller
förlorade XP för pass som inte genomförs. Du får XP för genomförda
pass; återställning eller radering av ett redan avklarat pass
tar naturligtvis även bort just det passets XP.

TyngreSnabbare: tävlingsdatum och distans har lagts in. Reglerna
för eventuella viktklasser och försprång har inte verifierats.

FILER
index.html             Appens gränssnitt
style.css              Design/mobilanpassning
plan.js                Originalkalendern och färgerna
app.js                 Funktioner och lokal lagring
manifest.webmanifest   PWA-metadata
sw.js                  Offline-cache
icon-192.png           Appikon
icon-512.png           Appikon

UPPDATERA BEFINTLIG APP
Byt ut webbplatsens appfiler mot denna version på samma adress.
Lokal sparning använder samma nyckel och format som tidigare.
Säkerhetskopiera först för säkerhets skull. Om den gamla designen
visas, stäng appen och öppna igen när den har internetåtkomst.
