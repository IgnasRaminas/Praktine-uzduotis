Prisijungęs naudotojas gali pateikti renginį su nuotrauka, peržiūrėti savo renginius, juos redaguoti ir ištrinti.
Administratorius gali pridėti kategorijų, blokuoti naudotojus, peržiūrėti pateiktus renginius, juos patvirtinti arba užblokuoti.
Viešoji dalis sukurta naudojant HTML, CSS, „React“ ir „Vite“. „Node.js“ bei „Express“ pateikia REST API, o duomenys saugomi „MySQL“ bazėje.

Ko reikia

„Node.js“ 22.12 ar naujesnės versijos ir „npm“.
„MySQL 8.4“. Vietiniam paleidimui galima naudoti veikiantį „Docker Desktop“.
Komandas vykdykite projekto šakniniame aplanke. Toliau pateikti „PowerShell“ pavyzdžiai.

Vietinis paleidimas

Jei jau turite paruoštą `.env` ir veikiančią duomenų bazę, pereikite prie programos paleidimo.

Duomenų bazė per „Docker“

Pirmą kartą paleiskite konteinerį. Duomenys bus saugomi vardiniame tome. `13306` yra vietinis prievadas, kuriuo programa pasieks „MySQL“.

```powershell
$env:MYSQL_PASSWORD = [Guid]::NewGuid().ToString('N')
$env:MYSQL_ROOT_PASSWORD = [Guid]::NewGuid().ToString('N')

docker run -d --name miesto-renginiai-mysql --restart unless-stopped -p 127.0.0.1:13306:3306 -v miesto-renginiai-mysql-data:/var/lib/mysql -e MYSQL_DATABASE=miesto_renginiai -e MYSQL_USER=miesto_renginiai -e MYSQL_PASSWORD -e MYSQL_ROOT_PASSWORD mysql:8.4
```

Po to palaukite, kol `docker logs miesto-renginiai-mysql` parodys galutinio serverio eilutę `ready for connections` su `port: 3306`. Tame pačiame terminale nukopijuokite serverio viešąjį raktą ir įrašykite konfigūraciją.

```powershell
docker cp miesto-renginiai-mysql:/var/lib/mysql/public_key.pem .env.mysql-public-key

@(
    'PORT=3000'
    'DB_HOST=127.0.0.1'
    'DB_PORT=13306'
    'DB_NAME=miesto_renginiai'
    'DB_USER=miesto_renginiai'
    "DB_PASSWORD=$env:MYSQL_PASSWORD"
    'DB_SERVER_PUBLIC_KEY_FILE=.env.mysql-public-key'
) | Set-Content -LiteralPath '.env' -Encoding Ascii

Remove-Item Env:MYSQL_PASSWORD, Env:MYSQL_ROOT_PASSWORD
```

Vėliau sustabdytą konteinerį galima paleisti komanda `docker start miesto-renginiai-mysql`. Jei naudojate jau turimą „MySQL“ serverį, sukurkite atskirą duomenų bazę ir ją galintį pasiekti naudotoją. Nukopijuokite `.env.example` į `.env` ir užpildykite prisijungimo duomenis. Naudojant `caching_sha2_password` be TLS, `DB_SERVER_PUBLIC_KEY_FILE` nurodykite patikimo serverio viešojo rakto failą. `.env` ir vietinis rakto failas ignoruojami „Git“.

Programos paleidimas

```powershell
npm ci
npm run db:init
npm run build
npm start
```

Viešoji dalis atidaroma adresu localhost:3000.
Registracija ir administracinė sritis atidaromos adresu localhost:3000/admin.
Jei `.env` pakeitėte `PORT`, naudokite pasirinktą prievadą.

Prisijungimas

Viešai paieškai ir vertinimui paskyros nereikia. Paprastą paskyrą susikurkite puslapyje `/admin` pasirinkę **Sukurti paskyrą**. Tada prisijunkite registracijos metu įvestu el. paštu ir slaptažodžiu.

Administratoriaus paskyrą vieną kartą sukurkite projekto terminale. Įveskite savo pasirinktą el. paštą ir 15–128 simbolių slaptažodį. Tais pačiais duomenimis prisijunkite puslapyje `/admin`.

```powershell
$env:ADMIN_EMAIL = Read-Host 'Administratoriaus el. paštas'
$adminSecret = Read-Host 'Administratoriaus slaptažodis' -AsSecureString
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $adminSecret).Password

try {
    npm run admin:create
} finally {
    Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
    Remove-Variable adminSecret
}
```

Greita funkcionalumo patikra

1. Prisijunkite administratoriumi ir pridėkite kategoriją.
2. Atsijunkite, užregistruokite paprastą naudotoją ir pateikite renginį. Nuotraukai tinka JPG, PNG arba WebP failas iki 5 MB.
3. Prisijunkite administratoriumi, atverkite **Renginių moderavimą** ir patvirtinkite renginį.
4. Viešajame puslapyje raskite jį pagal kategoriją ir dieną. Paspauskite žvaigždutę ir patikrinkite, ar padidėjo skaičius.
5. Administravimo srityje užblokuokite renginį ir patikrinkite viešą sąrašą.


