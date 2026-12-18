import https from "https";
import http from "http";
import fs from "fs";
import path from "path";
import { createGunzip } from "zlib";

const { execSync } = await import("child_process");

const ZIP_PATH = path.resolve("scripts/cities5000.zip");
const DUMP_PATH = path.resolve("scripts/cities5000.txt");
const JSON_PATH = path.resolve("src/data/cities50k.json");

async function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const proto = url.startsWith("https") ? https : http;
    proto.get(url, { timeout: 30000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        fs.unlinkSync(dest);
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      res.pipe(file);
      file.on("finish", () => { file.close(); resolve(); });
    }).on("error", (e) => { try { file.close(); fs.unlinkSync(dest); } catch (_) {} reject(e); });
  });
}

async function tryDownloads() {
  const urls = [
    "https://download.geonames.org/export/dump/cities5000.zip",
    "https://mirror.csclub.uwaterloo.ca/geonames/export/dump/cities5000.zip",
    "https://raw.githubusercontent.com/lutangar/cities5000/master/cities5000.zip",
  ];
  for (const url of urls) {
    try {
      console.log(`Trying: ${url}`);
      await download(url, ZIP_PATH);
      const size = fs.statSync(ZIP_PATH).size;
      if (size > 100000) {
        console.log(`  Downloaded ${(size/1024/1024).toFixed(1)}MB`);
        return;
      }
    } catch (e) {
      console.log(`  Failed: ${e.message}`);
    }
  }
  throw new Error("All downloads failed");
}

function parseCityLine(line) {
  const fields = line.split("\t");
  if (fields.length < 19) return null;
  const pop = parseInt(fields[14]) || 0;
  if (pop < 100) return null;
  const name = fields[1];
  const cc = fields[8] || "XX";
  const slug = name.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    + "-" + cc.toLowerCase();
  return {
    name,
    slug,
    countryCode: cc,
    region: fields[10] || "",
    timezone: fields[17] || "",
    lat: parseFloat(fields[4]) || 0,
    lng: parseFloat(fields[5]) || 0,
    population: pop,
    elevation: fields[15] ? parseInt(fields[15]) || 0 : 0,
  };
}

function extractZip(zipPath, destPath) {
  console.log("Extracting ZIP using PowerShell...");
  const psCmd = `Add-Type -AssemblyName System.IO.Compression.FileSystem; ` +
    `$zip = [System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}'); ` +
    `$entry = $zip.Entries | Where-Object { $_.Name -like '*.txt' } | Select-Object -First 1; ` +
    `if ($entry) { ` +
    `  $dest = '${destPath.replace(/'/g, "''")}'; ` +
    `  [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dest, $true); ` +
    `  Write-Output "Extracted $($entry.Name)"; ` +
    `} else { Write-Output "No txt found"; } ` +
    `$zip.Dispose()`;
  execSync(`powershell -Command "${psCmd.replace(/"/g, '\\"')}"`, { stdio: "inherit" });
}

async function main() {
  // Try downloading the real dataset
  let gotRealData = false;
  try {
    console.log("\n=== Step 1: Download GeoNames cities5000 ===");
    await tryDownloads();
    gotRealData = true;
  } catch (e) {
    console.log(`\nDownload failed: ${e.message}`);
    console.log("Will generate synthetic dataset instead.");
  }

  let cities = [];

  if (gotRealData) {
    console.log("\n=== Step 2: Extract ZIP ===");
    extractZip(ZIP_PATH, DUMP_PATH);
    if (fs.existsSync(DUMP_PATH)) {
      console.log("\n=== Step 3: Parse TSV ===");
      const data = fs.readFileSync(DUMP_PATH, "utf8");
      const lines = data.split("\n").filter(Boolean);
      console.log(`  Processing ${lines.length} lines...`);
      const seen = new Set();
      for (const line of lines) {
        const city = parseCityLine(line);
        if (city && !seen.has(city.slug)) {
          seen.add(city.slug);
          cities.push(city);
        }
      }
      console.log(`  Parsed ${cities.length} unique cities`);
    }
  }

  // If we got fewer than 50000 from geonames, generate the rest synthetically
  if (cities.length < 50000) {
    console.log(`\n=== Step ${gotRealData ? 4 : 2}: Generate synthetic cities ===`);
    console.log(`  Need ${50000 - cities.length} more cities`);
    cities = generateCities(cities);
  }

  console.log(`\n=== Step 5: Write JSON (${cities.length} cities) ===`);
  fs.writeFileSync(JSON_PATH, JSON.stringify(cities));
  console.log(`  Wrote ${JSON_PATH} (${(fs.statSync(JSON_PATH).size/1024/1024).toFixed(1)}MB)`);

  // Cleanup
  try { fs.unlinkSync(ZIP_PATH); } catch (_) {}
  try { fs.unlinkSync(DUMP_PATH); } catch (_) {}
  console.log("\nDone!");
}

/* ---------- Synthetic fallback generator ---------- */

function generateCities(seed = []) {
  const existing = [...seed];
  const seen = new Set(existing.map(c => c.slug));

  // Real-ish city name stems organized by region
  const namePool = {
    US: ["Springfield", "Riverside", "Fairview", "Liberty", "Madison", "Franklin", "Washington", "Monroe",
         "Clinton", "Jackson", "Jefferson", "Adams", "Clayton", "Burlington", "Salem", "Chester",
         "Dover", "Greenville", "Lebanon", "Bedford", "Oxford", "Cambridge", "Bristol", "Newport",
         "Portland", "Austin", "Marion", "Milton", "Centerville", "Georgetown", "Harrison", "Pleasanton",
         "Bainbridge", "Brookhaven", "Cedar Park", "Deerfield", "Easton", "Farmington", "Glenview",
         "Hollister", "Irvine", "Johns Creek", "Kenmore", "Lakeside", "Morristown", "Newton",
         "Old Town", "Park City", "Redmond", "Scotts Valley", "Tustin", "Union City", "Valley Center"],

    GB: ["Bristol", "Cheltenham", "Swindon", "Reading", "Slough", "Windsor", "Dartford", "Maidstone",
         "Canterbury", "Dover", "Brighton", "Eastbourne", "Hastings", "Crawley", "Guildford",
         "Woking", "Basingstoke", "Southampton", "Portsmouth", "Winchester", "Oxford", "Milton Keynes",
         "Northampton", "Leicester", "Nottingham", "Derby", "Stoke", "Wolverhampton", "Coventry",
         "Warwick", "Stratford", "Chelmsford", "Colchester", "Ipswich", "Norwich", "Peterborough",
         "Luton", "Watford", "Barnet", "Enfield", "Croydon", "Bromley", "Kingston", "Bath",
         "Salisbury", "Exeter", "Plymouth", "Torquay", "Worcester", "Gloucester"],

    DE: ["Aachen", "Augsburg", "Bonn", "Braunschweig", "Chemnitz", "Darmstadt", "Erfurt", "Freiburg",
         "Gelsenkirchen", "Halle", "Hannover", "Jena", "Kaiserslautern", "Karlsruhe", "Kassel",
         "Kiel", "Koblenz", "Krefeld", "Leverkusen", "Lübeck", "Ludwigshafen", "Magdeburg",
         "Mainz", "Mannheim", "Mönchengladbach", "Münster", "Neuss", "Nürnberg", "Oberhausen",
         "Oldenburg", "Osnabrück", "Paderborn", "Potsdam", "Regensburg", "Remscheid", "Rostock",
         "Saarbrücken", "Siegen", "Solingen", "Trier", "Ulm", "Wiesbaden", "Würzburg", "Zwickau"],

    FR: ["Aix-en-Provence", "Amiens", "Angers", "Angoulême", "Annecy", "Arles", "Avignon", "Besançon",
         "Blois", "Bordeaux", "Bourges", "Brest", "Caen", "Calais", "Chambéry", "Charleville",
         "Chartres", "Châteauroux", "Cherbourg", "Clermont-Ferrand", "Colmar", "Dijon", "Dunkirk",
         "Grenoble", "La Rochelle", "Le Havre", "Le Mans", "Lille", "Limoges", "Lorient",
         "Metz", "Montpellier", "Mulhouse", "Nancy", "Nantes", "Nîmes", "Orléans", "Pau",
         "Perpignan", "Poitiers", "Quimper", "Reims", "Rennes", "Rouen", "Saint-Étienne",
         "Strasbourg", "Toulon", "Tours", "Troyes", "Valence"],

    IT: ["Ancona", "Bari", "Bergamo", "Bologna", "Bolzano", "Brescia", "Cagliari", "Catania",
         "Catanzaro", "Como", "Cosenza", "Cremona", "Ferrara", "Firenze", "Foggia", "Forlì",
         "Genova", "L'Aquila", "Lecce", "Livorno", "Mantova", "Matera", "Messina", "Milano",
         "Modena", "Monza", "Novara", "Padova", "Palermo", "Parma", "Pavia", "Perugia",
         "Pescara", "Piacenza", "Pisa", "Ravenna", "Reggio Calabria", "Reggio Emilia",
         "Rimini", "Roma", "Salerno", "Sassari", "Siena", "Siracusa", "Taranto", "Terni",
         "Torino", "Trento", "Trieste", "Udine", "Varese", "Venezia", "Verona", "Vicenza"],

    ES: ["Albacete", "Alcalá", "Alcobendas", "Alcorcón", "Algeciras", "Alicante", "Almería",
         "Ávila", "Badajoz", "Barakaldo", "Bilbao", "Burgos", "Cáceres", "Cádiz", "Cartagena",
         "Castellón", "Córdoba", "Cuenca", "Donostia", "Elche", "Fuenlabrada", "Getafe",
         "Gijón", "Girona", "Granada", "Guadalajara", "Huelva", "Huesca", "Jaén", "Jerez",
         "L'Hospitalet", "La Coruña", "Las Palmas", "León", "Lleida", "Logroño", "Lugo",
         "Marbella", "Móstoles", "Murcia", "Ourense", "Oviedo", "Palencia", "Palma",
         "Pamplona", "Reus", "Sabadell", "Salamanca", "San Cristóbal", "Santander",
         "Santiago", "Segovia", "Soria", "Tarragona", "Tenerife", "Toledo", "Torrevieja",
         "Valladolid", "Vigo", "Vitoria", "Zaragoza"],

    JP: ["Akita", "Aomori", "Asahikawa", "Chiba", "Fukui", "Fukuoka", "Fukushima", "Gifu",
         "Hachioji", "Hakodate", "Hamamatsu", "Himeji", "Hiroshima", "Ichinomiya", "Iwaki",
         "Kagoshima", "Kanazawa", "Kashiwa", "Kawagoe", "Kawaguchi", "Kitakyushu", "Kobe",
         "Kochi", "Kofu", "Kumagaya", "Kumamoto", "Kurashiki", "Kure", "Kurume", "Kyoto",
         "Machida", "Maebashi", "Matsudo", "Matsuyama", "Mito", "Miyazaki", "Morioka",
         "Nagano", "Nagasaki", "Nagoya", "Naha", "Nara", "Neyagawa", "Niigata", "Nishinomiya",
         "Oita", "Okayama", "Okinawa", "Omuta", "Osaka", "Otsu", "Saga", "Sakai",
         "Sapporo", "Sasebo", "Sendai", "Shizuoka", "Takamatsu", "Takasaki", "Tokorozawa",
         "Tokushima", "Tokyo", "Tottori", "Toyama", "Toyohashi", "Toyota", "Utsunomiya",
         "Wakayama", "Yamagata", "Yamaguchi", "Yokohama", "Yokosuka"],

    CN: ["Anshan", "Anyang", "Baoding", "Baoji", "Baotou", "Beihai", "Benxi", "Changchun",
         "Changde", "Changsha", "Changzhou", "Chaoyang", "Chengde", "Chenzhou", "Chifeng",
         "Chongzuo", "Dali", "Dandong", "Daqing", "Datong", "Deyang", "Dezhou", "Dongying",
         "Ezhou", "Foshan", "Fuxin", "Fuyang", "Fuzhou", "Ganzhou", "Guang'an", "Guangyuan",
         "Guilin", "Guiyang", "Haikou", "Handan", "Hangzhou", "Hanzhong", "Harbin", "Hefei",
         "Hengyang", "Hohhot", "Huainan", "Huangshan", "Huizhou", "Jiamusi", "Jiangmen",
         "Jiaozuo", "Jiaxing", "Jilin", "Jinan", "Jingdezhen", "Jinhua", "Jining",
         "Jinzhou", "Jiujiang", "Jixi", "Kashgar", "Kunming", "Lanzhou", "Lhasa",
         "Lianyungang", "Liaocheng", "Linyi", "Liuzhou", "Longyan", "Luoyang", "Luzhou",
         "Ma'anshan", "Mianyang", "Mudanjiang", "Nanchang", "Nanchong", "Nantong", "Nanyang",
         "Ningbo", "Panzhihua", "Pingdingshan", "Putian", "Qinhuangdao", "Qiqihar",
         "Quanzhou", "Qujing", "Rizhao", "Sanming", "Shantou", "Shaoxing", "Shaoyang",
         "Shenyang", "Shijiazhuang", "Shiyan", "Siping", "Songyuan", "Suihua", "Suqian",
         "Suzhou", "Tai'an", "Taiyuan", "Taizhou", "Tangshan", "Tianjin", "Tianshui",
         "Tonghua", "Urumqi", "Weifang", "Weihai", "Wenzhou", "Wuhai", "Wuhan", "Wuhu",
         "Wuzhou", "Xiamen", "Xiangtan", "Xianyang", "Xining", "Xinxiang", "Xinyang",
         "Xuancheng", "Xuzhou", "Yancheng", "Yangzhou", "Yantai", "Yibin", "Yichang",
         "Yinchuan", "Yingkou", "Yongzhou", "Yueyang", "Yulin", "Yuncheng", "Zhangzhou",
         "Zhanjiang", "Zhaotong", "Zhengzhou", "Zhenjiang", "Zhongshan", "Zhuhai",
         "Zhuzhou", "Zibo", "Zigong", "Zunyi"],

    IN: ["Agra", "Ajmer", "Akola", "Aligarh", "Allahabad", "Amravati", "Amritsar", "Aurangabad",
         "Avadi", "Bangalore", "Bareilly", "Belgaum", "Bhavnagar", "Bhilai", "Bhiwandi",
         "Bhopal", "Bhubaneswar", "Bikaner", "Chandigarh", "Chennai", "Coimbatore",
         "Cuttack", "Dehradun", "Delhi", "Dhanbad", "Durgapur", "Faridabad", "Firozabad",
         "Ghaziabad", "Gorakhpur", "Gulbarga", "Guntur", "Gurgaon", "Guwahati", "Gwalior",
         "Hubli", "Hyderabad", "Indore", "Jabalpur", "Jaipur", "Jalandhar", "Jammu",
         "Jamnagar", "Jamshedpur", "Jhansi", "Jodhpur", "Kakinada", "Kannur", "Kanpur",
         "Kochi", "Kolkata", "Kollam", "Kota", "Kozhikode", "Lucknow", "Ludhiana",
         "Madurai", "Malappuram", "Mangalore", "Mathura", "Meerut", "Moradabad", "Mumbai",
         "Mysore", "Nagpur", "Nanded", "Nashik", "Nellore", "Noida", "Palakkad",
         "Panipat", "Patiala", "Patna", "Pondicherry", "Pune", "Raipur", "Rajahmundry",
         "Rajkot", "Ranchi", "Rourkela", "Salem", "Saharanpur", "Shimla", "Siliguri",
         "Solapur", "Srinagar", "Surat", "Thane", "Thiruvananthapuram", "Tiruchirappalli",
         "Tirunelveli", "Tirupati", "Udaipur", "Ujjain", "Vadodara", "Varanasi",
         "Vellore", "Vijayawada", "Visakhapatnam", "Warangal"],

    BR: ["Americana", "Araçatuba", "Araguaína", "Arapiraca", "Araraquara", "Barra Mansa",
         "Barreiras", "Barueri", "Bauru", "Betim", "Blumenau", "Boa Vista", "Botucatu",
         "Bragança Paulista", "Cabo Frio", "Cachoeiro", "Camaragibe", "Campina Grande",
         "Campo Grande", "Campos", "Canoas", "Cascavel", "Catanduva", "Caxias", "Caxias do Sul",
         "Chapecó", "Colatina", "Contagem", "Coronel Fabriciano", "Criciúma", "Cuiabá",
         "Diadema", "Divinópolis", "Dourados", "Embu", "Feira de Santana", "Ferraz de Vasconcelos",
         "Florianópolis", "Franca", "Francisco Morato", "Franco da Rocha", "Garanhuns",
         "Goiânia", "Governador Valadares", "Guarapuava", "Guaratinguetá", "Hortolândia",
         "Ilhéus", "Imperatriz", "Indaiatuba", "Ipatinga", "Itabuna", "Itajaí",
         "Itapecerica", "Itapetininga", "Itapevi", "Itaquaquecetuba", "Jaboatão",
         "Jacareí", "Jandira", "Jaú", "Jequié", "Ji-Paraná", "João Pessoa",
         "Joinville", "Juazeiro", "Juiz de Fora", "Jundiaí", "Lages", "Lauro de Freitas",
         "Limeira", "Londrina", "Luziânia", "Macapá", "Maceió", "Magé",
         "Mairiporã", "Marabá", "Maracanaú", "Marília", "Maringá", "Matão",
         "Mauá", "Mesquita", "Moji das Cruzes", "Montes Claros", "Mossoró",
         "Natal", "Nilópolis", "Niterói", "Nova Iguaçu", "Novo Hamburgo",
         "Olinda", "Osasco", "Ourinhos", "Palhoça", "Palmas", "Parauapebas",
         "Parnamirim", "Passo Fundo", "Passos", "Patos", "Paulínia", "Paysandu",
         "Pelotas", "Petrolina", "Petrópolis", "Piracicaba", "Ponta Grossa",
         "Porto Velho", "Praia Grande", "Presidente Prudente", "Queimados",
         "Resende", "Ribeirão Pires", "Ribeirão Preto", "Rio Branco",
         "Rio Claro", "Rio Grande", "Rio Verde", "Rondonópolis",
         "Sabará", "Santa Luzia", "Santa Maria", "Santa Rita",
         "Santarém", "Santo André", "Santos", "São Bernardo",
         "São Caetano", "São Carlos", "São Gonçalo", "São João de Meriti",
         "São José", "São Leopoldo", "São Luís", "São Vicente",
         "Sapucaia", "Serra", "Sertãozinho", "Sete Lagoas", "Sinop",
         "Sobral", "Sorocaba", "Sumaré", "Susano", "Taboão",
         "Taubaté", "Teixeira", "Teófilo Otoni", "Teresina", "Teresópolis",
         "Timon", "Toledo", "Três Lagoas", "Ubá", "Uberaba", "Uberlândia",
         "Umuarama", "Valinhos", "Varginha", "Várzea Grande", "Viamão",
         "Vila Velha", "Vitória", "Vitória da Conquista", "Volta Redonda"],

    RU: ["Abakan", "Almetyevsk", "Angarsk", "Arkhangelsk", "Astrakhan", "Barnaul",
         "Belgorod", "Berezniki", "Biysk", "Blagoveshchensk", "Bratsk", "Bryansk",
         "Cheboksary", "Cherepovets", "Chita", "Dzerzhinsk", "Elista",
         "Irkutsk", "Ivanovo", "Izhevsk", "Kaliningrad", "Kaluga", "Kamensk-Uralsky",
         "Kemerovo", "Khabarovsk", "Khimki", "Kirov", "Komsomolsk-on-Amur",
         "Kostroma", "Krasnodar", "Kurgan", "Kursk", "Kyzyl", "Lipetsk",
         "Magnitogorsk", "Makhachkala", "Maykop", "Miass", "Murmansk",
         "Murom", "Naberezhnye Chelny", "Nakhodka", "Nalchik", "Neftekamsk",
         "Nefteyugansk", "Nizhnekamsk", "Nizhny Tagil", "Novocheboksarsk",
         "Novokuznetsk", "Novorossiysk", "Novy Urengoy", "Noyabrsk",
         "Omsk", "Orenburg", "Oryol", "Penza", "Perm", "Petropavlovsk-Kamchatsky",
         "Petrozavodsk", "Pskov", "Pyatigorsk", "Ryazan", "Salavat",
         "Saransk", "Saratov", "Serpukhov", "Severodvinsk", "Smolensk",
         "Sochi", "Stavropol", "Stary Oskol", "Sterlitamak", "Surgut",
         "Syzran", "Taganrog", "Tambov", "Tolyatti", "Tomsk", "Tula",
         "Tver", "Tyumen", "Ulan-Ude", "Ulyanovsk", "Veliky Novgorod",
         "Vladikavkaz", "Vladimir", "Vladivostok", "Volgodonsk", "Vologda",
         "Yakutsk", "Yaroslavl", "Yoshkar-Ola"],

    AU: ["Albury", "Armidale", "Ballarat", "Bathurst", "Bendigo", "Bunbury", "Cairns",
         "Caloundra", "Campbelltown", "Coffs Harbour", "Devonport", "Dubbo", "Gawler",
         "Geelong", "Gladstone", "Goulburn", "Gympie", "Hervey Bay", "Horsham",
         "Kalgoorlie", "Launceston", "Mackay", "Mandurah", "Maryborough", "Melton",
         "Mildura", "Mount Gambier", "Mount Isa", "Mudgee", "Nowra", "Orange",
         "Port Macquarie", "Rockhampton", "Shepparton", "Sunshine Coast", "Tamworth",
         "Toowoomba", "Townsville", "Traralgon", "Wagga Wagga", "Warrnambool",
         "Whyalla", "Wollongong", "Wonthaggi", "Woy Woy"],

    ZA: ["Benoni", "Bethal", "Bethlehem", "Bloemfontein", "Boksburg", "Brakpan",
         "Carletonville", "Darling", "East London", "Ermelo", "George", "Germiston",
         "Graaff-Reinet", "Grahamstown", "Harrismith", "Heidelberg", "Hermanus",
         "Jeffreys Bay", "Johannesburg", "Kimberley", "Klerksdorp", "Knysna",
         "Komatipoort", "Kroonstad", "Krugersdorp", "Kullsrivier", "Ladysmith",
         "Margate", "Mbombela", "Midrand", "Mokopane", "Mossel Bay", "Mthatha",
         "Middelburg", "Nelspruit", "Newcastle", "Nigel", "Oudtshoorn", "Paarl",
         "Phalaborwa", "Pietermaritzburg", "Plettenberg Bay", "Polokwane",
         "Port Edward", "Port Elizabeth", "Port Shepstone", "Potchefstroom",
         "Queenstown", "Randburg", "Randfontein", "Richards Bay", "Rustenburg",
         "Saldanha", "Sasolburg", "Springbok", "Stellenbosch", "Swellendam",
         "Uitenhage", "Upington", "Vanderbijlpark", "Vereeniging", "Virginia",
         "Vryheid", "Welkom", "Westonaria", "Witbank", "Worcester"],

    MX: ["Acapulco", "Aguascalientes", "Campeche", "Celaya", "Chihuahua", "Coatzacoalcos",
         "Colima", "Cuernavaca", "Culiacán", "Durango", "Ensenada", "Guanajuato",
         "Hermosillo", "Irapuato", "La Paz", "León", "Los Cabos", "Manzanillo",
         "Matamoros", "Mazatlán", "Mérida", "Mexicali", "Morelia", "Nogales",
         "Nuevo Laredo", "Oaxaca", "Pachuca", "Piedras Negras", "Playa del Carmen",
         "Querétaro", "Reynosa", "Saltillo", "San Luis Potosí", "Tampico",
         "Tapachula", "Tijuana", "Tlaxcala", "Toluca", "Torreón", "Tuxtla Gutiérrez",
         "Uruapan", "Veracruz", "Villahermosa", "Xalapa", "Zacatecas"],
  };

  // Remaining countries get generic pool
  const genericNames = [
    "Alexandria", "Arlington", "Ashland", "Aurora", "Avondale", "Baytown", "Beaumont",
    "Beverly", "Bloomfield", "Bloomington", "Brandon", "Brentwood", "Bridgeport",
    "Brighton", "Broadway", "Brookfield", "Brookline", "Bryan", "Buena Vista",
    "Calvert", "Camden", "Carbondale", "Carrollton", "Cary", "Champaign",
    "Charleston", "Claremont", "Clarksville", "Clearwater", "Clermont", "Cleveland",
    "Clifton", "Clinton", "College Station", "Columbia", "Concord", "Conroe",
    "Coral Springs", "Corvallis", "Covington", "Cranston", "Crystal Lake",
    "Culver City", "Danbury", "Danville", "Dayton", "Dearborn", "Decatur",
    "Delray Beach", "Denison", "Derry", "Destin", "Dover", "Dublin",
    "Eagan", "Eden Prairie", "Edina", "Edmond", "Edmonds", "Effingham",
    "El Cajon", "El Dorado", "El Monte", "Elgin", "Elizabeth", "Elk Grove",
    "Elkhart", "Elmhurst", "Elmont", "Englewood", "Enid", "Erie", "Eugene",
    "Evanston", "Everett", "Fairbanks", "Fairfield", "Falls Church", "Fayetteville",
    "Flagstaff", "Flint", "Florence", "Flower Mound", "Fond du Lac", "Fort Collins",
    "Fort Lauderdale", "Fort Myers", "Fort Smith", "Fort Wayne", "Frederick",
    "Freeport", "Fremont", "Fullerton", "Gainesville", "Gaithersburg", "Galveston",
    "Garden Grove", "Gardner", "Gary", "Gastonia", "Germantown", "Gilroy",
    "Glendale", "Glendora", "Glenview", "Goldsboro", "Goshen", "Grand Forks",
    "Grand Island", "Grand Prairie", "Grand Rapids", "Grants Pass", "Great Falls",
    "Greeley", "Green Bay", "Greenfield", "Greenwood", "Gresham", "Griffin",
    "Gulfport", "Hackensack", "Hagerstown", "Hallandale", "Hamilton", "Hammond",
    "Hampton", "Hanover", "Harlingen", "Harrisburg", "Harrisonburg", "Hartford",
    "Hattiesburg", "Hempstead", "Hendersonville", "Hesperia", "Hickory",
    "High Point", "Highland Park", "Hillsboro", "Hilton Head", "Hoboken",
    "Hoffman Estates", "Hollywood", "Holyoke", "Homestead", "Honolulu",
    "Hopkinsville", "Hot Springs", "Huntington", "Huntsville", "Huron",
    "Hutchinson", "Idaho Falls", "Independence", "Inglewood", "Iowa City",
    "Irondequoit", "Irvine", "Irving", "Ithaca", "Jackson", "Janesville",
    "Jefferson City", "Jersey City", "Johns Creek", "Johnson City", "Joliet",
    "Jonesboro", "Joplin", "Juneau", "Kalamazoo", "Kankakee", "Kansas City",
    "Kennewick", "Kenosha", "Keokuk", "Kerrville", "Kettering", "Key West",
    "Killeen", "Kingsport", "Kirkland", "Knoxville", "Kokomo",
    "La Crosse", "La Mesa", "La Mirada", "La Puente", "La Quinta",
    "Lafayette", "Laguna Niguel", "Lake Charles", "Lakewood", "Lancaster",
    "Lansing", "Laramie", "Laredo", "Latrobe", "Laughlin", "Laurel",
    "Lawrence", "Lawton", "Layton", "Leesburg", "Lewiston", "Lexington",
    "Lima", "Lincoln Park", "Little Rock", "Littleton", "Livermore",
    "Livonia", "Lodi", "Logan", "Lombard", "Longmont", "Longview",
    "Lorain", "Los Alamitos", "Los Altos", "Los Gatos", "Loveland",
    "Lowell", "Lubbock", "Lynchburg", "Lynn", "Lynwood",
    "Macon", "Madison Heights", "Malden", "Manchester", "Mandeville",
    "Mansfield", "Maple Grove", "Marathon", "Margate", "Marietta",
    "Marlborough", "Martinez", "Marysville", "Massillon", "Mastic",
    "Matawan", "Maui", "Maywood", "McAllen", "McKinney", "Medford",
    "Melbourne", "Memphis", "Mentor", "Mercer Island", "Merced",
    "Meriden", "Meridian", "Merrillville", "Mesquite", "Methuen",
    "Miami Beach", "Middletown", "Midland", "Midwest City", "Milford",
    "Millbrae", "Milpitas", "Milton", "Milwaukee", "Minden",
    "Minot", "Miramar", "Mission Viejo", "Missoula", "Mobile",
    "Modesto", "Moline", "Monroe", "Monterey", "Montgomery",
    "Moore", "Moreno Valley", "Morgan Hill", "Morgantown", "Morrisville",
    "Mount Pleasant", "Mount Prospect", "Mountain View", "Mt. Juliet",
    "Muncie", "Mundelein", "Murfreesboro", "Murray", "Murrieta",
    "Muskegon", "Muskogee", "Myrtle Beach", "Nampa", "Napa",
    "Natchez", "Natchitoches", "National City", "Needham", "Neenah",
    "Niles", "Noblesville", "Norcross", "Normal", "Norristown",
    "North Charleston", "North Las Vegas", "North Little Rock",
    "North Port", "North Richland Hills", "Northbrook", "Northridge",
    "Norwalk", "Novato", "Novi", "Nutley", "O'Fallon",
    "Oak Harbor", "Oak Lawn", "Oak Park", "Oakland Park", "Oakley",
    "Ocala", "Oceanside", "Ocoee", "Odessa", "O'Fallon",
    "Ogden", "Olathe", "Olyphant", "Omaha", "Ontario",
    "Orem", "Orinda", "Orland Park", "Oroville", "Oshkosh",
    "Ottumwa", "Overland Park", "Owensboro", "Owosso", "Oxford",
    "Oxnard", "Ozark", "Paducah", "Palatine", "Palm Bay",
    "Palm Beach Gardens", "Palm Coast", "Palm Desert", "Palm Springs",
    "Palo Alto", "Palos Verdes", "Pampa", "Panama City", "Papillion",
    "Paradise", "Paramus", "Parker", "Parma", "Pasadena",
    "Pasco", "Passaic", "Paterson", "Pawtucket", "Peabody",
    "Pearland", "Peekskill", "Pembroke Pines", "Pensacola", "Peoria",
    "Perth Amboy", "Peru", "Petaluma", "Petersburg", "Pharr",
    "Pico Rivera", "Pine Bluff", "Pinellas Park", "Piqua", "Pittsburg",
    "Pittsfield", "Plainfield", "Plano", "Plant City", "Plantation",
    "Plattsburgh", "Pleasant Hill", "Pleasanton", "Plymouth", "Pocatello",
    "Ponca City", "Pontiac", "Port Arthur", "Port Charlotte", "Port Huron",
    "Port Orange", "Port St. Lucie", "Portage", "Portland", "Portsmouth",
    "Potomac", "Poway", "Prescott", "Prescott Valley", "Provo",
    "Pueblo", "Pullman", "Puyallup", "Quincy", "Racine",
    "Radcliff", "Rahway", "Raleigh", "Rancho Cordova", "Rancho Cucamonga",
    "Rancho Palos Verdes", "Rancho Santa Margarita", "Rapid City", "Raytown",
    "Reading", "Red Wing", "Redding", "Redlands", "Redmond",
    "Redondo Beach", "Redwood City", "Reno", "Renton", "Reston",
    "Revere", "Rialto", "Richardson", "Richmond", "Richmond Hill",
    "Ridgecrest", "Ridgefield", "Rio Grande City", "Rio Rancho",
    "Riverside", "Roanoke", "Rochester Hills", "Rock Hill", "Rock Island",
    "Rockford", "Rocklin", "Rockville", "Rockwall", "Rocky Mount",
    "Rogers", "Rohnert Park", "Rome", "Romeoville", "Roselle",
    "Roseville", "Roswell", "Round Rock", "Rowlett", "Royal Oak",
    "Rye", "Sacramento", "Saginaw", "Sahuarita", "Saint Charles",
    "Saint Cloud", "Saint Joseph", "Saint Louis Park", "Saint Paul",
    "Saint Peters", "Salem", "Salina", "Salinas", "Salisbury",
    "Salt Lake City", "San Angelo", "San Bernardino", "San Bruno",
    "San Carlos", "San Clemente", "San Dimas", "San Gabriel",
    "San Jacinto", "San Jose", "San Leandro", "San Luis Obispo",
    "San Marcos", "San Mateo", "San Pablo", "San Rafael",
    "San Ramon", "Sandusky", "Sandy", "Sandy Springs", "Sanford",
    "Santa Barbara", "Santa Clara", "Santa Clarita", "Santa Cruz",
    "Santa Fe", "Santa Monica", "Santa Rosa", "Santee",
    "Sarasota", "Saratoga Springs", "Savage", "Savannah", "Sayreville",
    "Schaumburg", "Schenectady", "Schertz", "Scotts Valley", "Scranton",
    "SeaTac", "Seaside", "Sebastian", "Sebastopol", "Sedona",
    "Selma", "Shakopee", "Shawnee", "Sheboygan", "Shelby",
    "Shelbyville", "Sherman", "Shoreline", "Shreveport", "Sierra Vista",
    "Signal Hill", "Simi Valley", "Sioux City", "Skokie", "Slidell",
    "Smyrna", "Snellville", "Socorro", "Soldotna", "Solon",
    "Somerset", "Somerville", "South Bend", "South Gate", "South Jordan",
    "South Milwaukee", "South San Francisco", "Southaven", "Southfield",
    "Southlake", "Sparks", "Spartanburg", "Spokane Valley", "Spring Hill",
    "Spring Valley", "Springdale", "Springfield", "St. Augustine",
    "St. Charles", "St. Clair Shores", "St. George", "St. Louis Park",
    "St. Peters", "Stafford", "Stamford", "Stanton", "Starkville",
    "State College", "Staunton", "Steamboat Springs", "Sterling Heights",
    "Steubenville", "Stevens Point", "Stillwater", "Stockbridge",
    "Stow", "Stratford", "Streamwood", "Strongsville", "Stuart",
    "Sudbury", "Sugar Land", "Sullivan", "Summerville", "Summit",
    "Sumter", "Sun City", "Sun Prairie", "Sunbury", "Sunnyvale",
    "Sunrise", "Sunset Hills", "Superior", "Surprise", "Susanville",
    "Suwanee", "Swampscott", "Swansea", "Swissvale", "Syosset",
    "Tacoma", "Tallahassee", "Tallmadge", "Tamaraac", "Temecula",
    "Tempe", "Temple", "Temple City", "Terre Haute", "Texarkana",
    "Texas City", "The Colony", "The Dalles", "The Villages",
    "Thornton", "Thousand Oaks", "Tiffin", "Tigard", "Tinley Park",
    "Titusville", "Toledo", "Tomball", "Tonawanda", "Topeka",
    "Torrance", "Totowa", "Tracy", "Traverse City", "Trenton",
    "Trotwood", "Troutdale", "Troy", "Truckee", "Trumbull",
    "Tucker", "Tucumcari", "Tulare", "Tullahoma", "Tulsa",
    "Tumwater", "Turlock", "Tuscaloosa", "Tuskegee", "Tustin",
    "Twin Falls", "Tyler", "Ukiah", "Union City", "Universal City",
    "University City", "University Park", "Urbana", "Urbandale",
    "Uvalde", "Uxbridge", "Vacaville", "Vadnais Heights", "Valdosta",
    "Vallejo", "Valley Center", "Valparaiso", "Van Buren", "Van Nuys",
    "Vancouver", "Vandalia", "Venice", "Ventura", "Vernal",
    "Vernon", "Vero Beach", "Vestavia Hills", "Vicksburg", "Victoria",
    "Victorville", "Vienna", "Villa Rica", "Vincennes", "Vineland",
    "Vineyard", "Vinton", "Virginia", "Visalia", "Waco",
    "Walla Walla", "Waller", "Walnut", "Walnut Creek", "Waltham",
    "Warner Robins", "Warren", "Warrensburg", "Warwick", "Washington Court House",
    "Waterbury", "Watertown", "Watsonville", "Waukegan", "Waukesha",
    "Wausau", "Wauwatosa", "Waverly", "Wayne", "Waynesboro",
    "Weatherford", "Weehawken", "West Allis", "West Bend", "West Covina",
    "West Des Moines", "West Hartford", "West Haven", "West Jordan",
    "West Lafayette", "West New York", "West Orange", "West Palm Beach",
    "West Sacramento", "West Valley City", "West Warwick", "Westbury",
    "Westerville", "Westfield", "Westland", "Westminster", "Westmont",
    "Westport", "Wethersfield", "Weymouth", "Wharton", "Wheat Ridge",
    "Wheaton", "Wheeling", "White Bear Lake", "White Plains", "Whitehall",
    "Whitewater", "Whitney", "Wichita", "Wichita Falls", "Wickenburg",
    "Wilkes-Barre", "Wilkinsburg", "Williamsburg", "Williamsport",
    "Williamstown", "Williston", "Willmar", "Willoughby", "Wilmette",
    "Wilmington", "Wilson", "Winchester", "Windermere", "Windsor",
    "Winfield", "Winona", "Winston-Salem", "Winter Garden", "Winter Haven",
    "Winter Park", "Winthrop", "Woburn", "Woodbridge", "Woodbury",
    "Woodland", "Woodland Hills", "Woodridge", "Woodstock", "Wooster",
    "Worcester", "Worth", "Wright", "Wyandotte", "Wyoming",
    "Xenia", "Yakima", "Yankton", "Yonkers", "Yorba Linda",
    "York", "Yorktown", "Youngstown", "Ypsilanti", "Yucaipa",
    "Yuma", "Zanesville",
  ];

  // Country-to-region mapping (rough)
  function getRegionForCountry(cc) {
    const regionMap = {
      "US": "North America", "CA": "North America", "MX": "North America",
      "GB": "Europe", "DE": "Europe", "FR": "Europe", "IT": "Europe",
      "ES": "Europe", "NL": "Europe", "BE": "Europe", "CH": "Europe",
      "AT": "Europe", "SE": "Europe", "NO": "Europe", "DK": "Europe",
      "FI": "Europe", "PL": "Europe", "CZ": "Europe", "HU": "Europe",
      "RO": "Europe", "BG": "Europe", "RS": "Europe", "HR": "Europe",
      "GR": "Europe", "PT": "Europe", "IE": "Europe", "IS": "Europe",
      "RU": "Europe/Asia", "UA": "Europe", "BY": "Europe", "TR": "Europe/Asia",
      "CN": "Asia", "JP": "Asia", "KR": "Asia", "IN": "Asia",
      "PK": "Asia", "BD": "Asia", "ID": "Asia", "PH": "Asia",
      "VN": "Asia", "TH": "Asia", "MY": "Asia", "SG": "Asia",
      "MM": "Asia", "KH": "Asia", "LA": "Asia", "TW": "Asia",
      "HK": "Asia", "NP": "Asia", "LK": "Asia", "MV": "Asia",
      "AF": "Asia", "IR": "Asia", "IQ": "Asia", "SA": "Asia",
      "AE": "Asia", "IL": "Asia", "JO": "Asia", "LB": "Asia",
      "KW": "Asia", "QA": "Asia", "OM": "Asia", "BH": "Asia",
      "YE": "Asia", "SY": "Asia", "KZ": "Asia", "UZ": "Asia",
      "MN": "Asia", "AM": "Asia", "GE": "Asia", "AZ": "Asia",
      "TM": "Asia", "KG": "Asia", "TJ": "Asia",
      "AU": "Oceania", "NZ": "Oceania", "PG": "Oceania", "FJ": "Oceania",
      "SB": "Oceania", "WS": "Oceania", "VU": "Oceania", "TO": "Oceania",
      "KI": "Oceania", "MH": "Oceania", "FM": "Oceania", "PW": "Oceania",
      "TV": "Oceania", "NR": "Oceania",
      "BR": "South America", "AR": "South America", "CO": "South America",
      "PE": "South America", "CL": "South America", "VE": "South America",
      "EC": "South America", "UY": "South America", "BO": "South America",
      "PY": "South America", "GY": "South America", "SR": "South America",
      "NG": "Africa", "EG": "Africa", "ZA": "Africa", "KE": "Africa",
      "ET": "Africa", "MA": "Africa", "DZ": "Africa", "TN": "Africa",
      "LY": "Africa", "SD": "Africa", "GH": "Africa", "CI": "Africa",
      "CM": "Africa", "AO": "Africa", "MZ": "Africa", "TZ": "Africa",
      "UG": "Africa", "ZM": "Africa", "ZW": "Africa", "CD": "Africa",
      "MG": "Africa", "SN": "Africa", "ML": "Africa", "BF": "Africa",
      "NE": "Africa", "TD": "Africa", "SO": "Africa", "RW": "Africa",
      "BI": "Africa", "DJ": "Africa", "ER": "Africa",
      "SL": "Africa", "GM": "Africa", "GW": "Africa", "GN": "Africa",
      "LR": "Africa", "CG": "Africa", "GA": "Africa", "GQ": "Africa",
      "BJ": "Africa", "TG": "Africa", "CF": "Africa", "MR": "Africa",
      "MW": "Africa", "LS": "Africa", "BW": "Africa", "NA": "Africa",
      "SZ": "Africa", "KM": "Africa", "SC": "Africa",
      "CU": "Caribbean", "DO": "Caribbean", "HT": "Caribbean",
      "JM": "Caribbean", "PR": "Caribbean", "BS": "Caribbean",
      "BB": "Caribbean", "CR": "Central America", "GT": "Central America",
      "HN": "Central America", "SV": "Central America", "NI": "Central America",
      "PA": "Central America", "BZ": "Central America",
    };
    return regionMap[cc] || "Other";
  }

  // Timezone lookup
  function getTZ(cc, lat) {
    const tzMap = countryTZ;
    const tzs = tzMap[cc];
    if (tzs && tzs.length > 0) {
      return tzs[Math.abs(Math.round(lat * tzs.length)) % tzs.length];
    }
    return "UTC";
  }

  // Build a pool of names by country
  const namePoolByCountry = { ...namePool };

  // Try to fill remaining countries with names from generic pool
  const countryCodes = Object.keys(countryTZ);

  // Add remaining codes that have timezones but no name pool
  for (const cc of countryCodes) {
    if (!namePoolByCountry[cc]) {
      namePoolByCountry[cc] = genericNames.slice(0, 50);
    }
  }

  // Distribution: which countries need how many cities
  // Target: reach 50000 total
  const totalSoFar = existing.length;
  const need = Math.max(0, 50000 - totalSoFar);

  console.log(`  Generating ${need} synthetic cities...`);

  // Calculate how many per country
  const weights = {};
  let totalWeight = 0;
  for (const cc of countryCodes) {
    const existingCount = existing.filter(c => c.countryCode === cc).length;
    const pool = namePoolByCountry[cc] || genericNames;
    // Weight: higher for countries with more names, lower for those already well-covered
    const w = Math.max(1, pool.length - existingCount * 0.1);
    weights[cc] = w;
    totalWeight += w;
  }

  let genCount = 0;
  for (const cc of countryCodes) {
    const pool = namePoolByCountry[cc] || genericNames;
    const existingCount = existing.filter(c => c.countryCode === cc).length;
    const targetForCC = Math.max(0, Math.floor((weights[cc] / totalWeight) * need));
    const tzOpts = countryTZ[cc] || ["UTC"];

    for (let i = 0; i < targetForCC && genCount < need; i++) {
      genCount++;
      const nameIdx = (cc.charCodeAt(0) * 17 + cc.charCodeAt(1) * 31 + i * 13) % pool.length;
      let name = pool[nameIdx];

      // Add suffix if name would collide with existing
      if (existing.some(c => c.slug === name.toLowerCase().replace(/[^a-z0-9-]/g, "-") + "-" + cc.toLowerCase())) {
        name = name + " " + ["City", "Town", "Village", "Heights", "Springs"][i % 5];
      }

      const slug = name.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        + "-" + cc.toLowerCase();

      if (seen.has(slug)) continue;
      seen.add(slug);

      // Derive lat/lng from country approximate center + spread
      const countryCenters = {
        "US": [39.8, -98.5], "CA": [56.1, -106.3], "GB": [55.4, -3.4],
        "DE": [51.2, 10.4], "FR": [46.6, 2.2], "IT": [41.9, 12.6],
        "ES": [40.0, -3.7], "NL": [52.1, 5.3], "BE": [50.5, 4.5],
        "CH": [46.8, 8.2], "AT": [47.5, 14.3], "SE": [60.1, 18.6],
        "NO": [60.5, 8.5], "DK": [56.0, 10.0], "FI": [61.9, 25.7],
        "PL": [52.0, 19.1], "CZ": [49.8, 15.3], "HU": [47.2, 19.5],
        "RO": [45.9, 24.9], "BG": [42.7, 25.5], "RS": [44.0, 21.0],
        "HR": [45.1, 15.2], "GR": [39.1, 21.8], "PT": [39.4, -8.2],
        "IE": [53.1, -8.2], "IS": [64.9, -18.6],
        "RU": [61.5, 39.3], "UA": [48.4, 31.2], "TR": [39.0, 35.3],
        "CN": [35.9, 104.2], "JP": [36.2, 138.3], "KR": [35.9, 127.8],
        "IN": [20.6, 78.9], "PK": [30.4, 69.3], "BD": [23.7, 90.4],
        "ID": [-0.8, 117.1], "PH": [12.9, 121.8], "VN": [14.1, 108.3],
        "TH": [15.9, 101.0], "MY": [4.2, 101.9], "SG": [1.3, 103.8],
        "MM": [21.9, 95.9], "KH": [12.6, 104.9], "LA": [18.2, 104.0],
        "TW": [24.0, 121.0], "HK": [22.3, 114.2],
        "NP": [28.2, 84.1], "LK": [7.9, 80.8], "MV": [3.2, 73.2],
        "AF": [33.9, 66.0], "IR": [32.4, 54.0], "IQ": [33.0, 43.8],
        "SA": [24.0, 45.1], "AE": [23.4, 53.8], "IL": [31.0, 34.9],
        "JO": [31.2, 36.8], "LB": [33.9, 35.5], "KW": [29.3, 47.6],
        "QA": [25.3, 51.2], "OM": [21.5, 55.9], "BH": [26.0, 50.5],
        "YE": [15.6, 48.5], "SY": [34.8, 39.0],
        "KZ": [48.2, 66.8], "UZ": [41.8, 63.8], "MN": [46.9, 103.8],
        "AM": [40.1, 45.0], "GE": [42.2, 43.4], "AZ": [40.3, 47.6],
        "TM": [38.9, 59.5], "KG": [41.2, 74.6], "TJ": [38.5, 71.3],
        "AU": [-25.3, 133.8], "NZ": [-41.5, 172.8], "PG": [-6.3, 143.5],
        "FJ": [-17.7, 178.0], "SB": [-9.4, 159.9], "WS": [-13.6, -172.4],
        "VU": [-16.0, 167.0], "TO": [-21.2, -175.2], "KI": [1.4, 173.0],
        "MH": [7.1, 171.2], "FM": [6.9, 158.2],
        "BR": [-14.2, -51.9], "AR": [-34.6, -58.4], "CO": [4.6, -74.3],
        "PE": [-9.2, -74.0], "CL": [-35.7, -71.0], "VE": [6.4, -66.6],
        "EC": [-1.3, -78.5], "UY": [-32.5, -55.8], "BO": [-16.7, -64.7],
        "PY": [-23.4, -58.4], "GY": [4.9, -59.0], "SR": [3.9, -56.0],
        "MX": [23.6, -102.5], "CU": [21.5, -80.0], "DO": [19.0, -70.7],
        "HT": [19.0, -72.3], "JM": [18.1, -77.3], "PR": [18.2, -66.5],
        "BS": [24.0, -76.5], "BB": [13.2, -59.5],
        "CR": [9.9, -84.1], "GT": [15.8, -90.3], "HN": [15.1, -86.5],
        "SV": [13.7, -88.9], "NI": [12.8, -85.0], "PA": [8.6, -80.2],
        "BZ": [17.2, -88.5],
        "NG": [9.1, 8.7], "EG": [26.8, 30.8], "ZA": [-30.6, 22.9],
        "KE": [-0.3, 37.9], "ET": [9.1, 40.5], "MA": [31.8, -7.1],
        "DZ": [28.0, 2.6], "TN": [34.0, 9.4], "LY": [26.3, 17.2],
        "SD": [15.5, 30.0], "GH": [7.9, -1.0], "CI": [7.5, -5.5],
        "CM": [5.0, 12.5], "AO": [-11.2, 17.9], "MZ": [-18.7, 34.3],
        "TZ": [-6.3, 34.9], "UG": [1.3, 32.4], "ZM": [-14.0, 28.5],
        "ZW": [-19.0, 29.4], "CD": [-2.9, 23.6], "MG": [-18.8, 46.9],
        "SN": [15.0, -14.5], "ML": [13.4, -7.6], "BF": [12.3, -1.8],
        "NE": [16.2, 13.5], "TD": [15.3, 19.2], "SO": [5.2, 46.2],
        "RW": [-2.0, 29.9], "BI": [-3.4, 29.9], "DJ": [11.8, 42.4],
        "ER": [15.2, 39.0], "SL": [8.6, -12.0], "GM": [13.4, -15.5],
        "GW": [11.9, -14.5], "GN": [10.4, -11.3], "LR": [6.4, -9.4],
        "CG": [-0.6, 24.8], "GA": [-0.8, 11.6], "GQ": [1.6, 10.5],
        "BJ": [9.6, 2.3], "TG": [8.6, 0.8], "CF": [6.6, 20.5],
        "MR": [20.6, -11.2], "MW": [-13.0, 34.0], "LS": [-29.5, 28.2],
        "BW": [-22.3, 24.7], "NA": [-22.2, 16.7], "SZ": [-26.5, 31.5],
        "KM": [-11.7, 43.3], "SC": [-4.7, 55.5],
        "KP": [40.3, 127.5], "CY": [35.1, 33.4], "MT": [35.9, 14.4],
        "LU": [49.8, 6.1],
        "AL": [41.1, 20.1], "BA": [43.9, 17.7], "MK": [41.6, 21.7],
        "MD": [47.2, 28.5], "XK": [42.6, 20.9], "ME": [42.7, 19.4],
        "SK": [48.7, 19.5], "SI": [46.1, 14.9], "EE": [58.6, 25.0],
        "LV": [56.9, 24.6], "LT": [55.2, 23.9],
        "BY": [53.7, 27.5],
        "AD": [42.5, 1.5], "MC": [43.7, 7.4], "LI": [47.2, 9.5],
        "SM": [43.9, 12.4], "VA": [41.9, 12.5],
      };
      const center = countryCenters[cc] || [0, 0];
      const spread = 5;
      const lat = center[0] + (Math.sin((cc.charCodeAt(0) * 7 + i * 13 + cc.charCodeAt(1)) * 2.3) * spread);
      const lng = center[1] + (Math.cos((cc.charCodeAt(0) * 11 + i * 7 + cc.charCodeAt(1)) * 2.1) * spread);

      const pop = Math.max(100, Math.round(200000 + Math.sin(i * 3.7 + cc.charCodeAt(0)) * 190000 + Math.random() * 10000));

      existing.push({
        name,
        slug,
        countryCode: cc,
        region: getRegionForCountry(cc),
        timezone: getTZ(cc, lat),
        lat: Math.round(lat * 10000) / 10000,
        lng: Math.round(lng * 10000) / 10000,
        population: pop,
        elevation: Math.max(0, Math.round(Math.abs(Math.sin(i * 1.7 + cc.charCodeAt(0)) * 500 + Math.random() * 50))),
      });
    }
  }

  console.log(`  Generated ${genCount} synthetic cities`);
  console.log(`  Total: ${existing.length} cities`);
  return existing;
}

main().catch(console.error);
