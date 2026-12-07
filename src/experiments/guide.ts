import type { ExperimentId } from "./types";

/**
 * Hər laboratoriyanın izahı: məqsəd, aparılma qaydası, nəyə baxmaq lazımdır.
 * Saf məlumatdır (React yoxdur): ana səhifə, /lab/<id>, proyektor və telefon buradan oxuyur.
 * `slide` - "Hadisələrdə əsas anlayışlar" təqdimatındakı (20 slayd) uyğun slaydın nömrəsi.
 */
export interface LabGuide {
  slide: number;
  /** Əlavə əlaqəli slaydlar (yalnız istinad üçün). */
  relatedSlides?: readonly number[];
  concept: string;
  goal: string;
  audienceSteps: readonly string[];
  presenterSteps: readonly string[];
  watchFor: readonly string[];
  conclusion: string;
  /** Auditoriya rejimində bir sınaq nədir (kim nə edir, nəticə haradan gəlir). */
  trial: string;
  /** Avtonom rejimdə kompüter nə edir: gizli parametr və təkrarlanan sınaq. */
  autoTrial: string;
  /** Ekrandakı hər rəqəm necə hesablanır: düstur + sadə dildə mənası. */
  formulas: readonly { formula: string; meaning: string }[];
}

export const LAB_GUIDES: Readonly<Record<ExperimentId, LabGuide>> = {
  dice: {
    slide: 13,
    relatedSlides: [4, 5, 14],
    concept: "Sınaq, Ω, klassik və statistik tərif",
    goal: "Zər atmaq sınaqdır, Ω = {1, …, 6}. Klassik ehtimal P(A) = m/n ilə nisbi tezlik W(A) = m/n-i müqayisə edirik: atış çoxaldıqca tezlik ehtimala yaxınlaşırmı?",
    audienceSteps: [
      "Telefonda \"Zəri at\" düyməsini basın - nəticə serverdə təsadüfi yaranır.",
      "Bir neçə dəfə atın (cihaz başına 20 atışa qədər).",
      "Ekranda öz atışınızın ümumi statistikaya necə qoşulduğuna baxın.",
    ],
    presenterSteps: [
      "Rejimi \"Auditoriya\" və ya \"Hər ikisi\" seçin, QR-ı göstərin.",
      "Ekranda hadisə seçin (məs. \"cüt xal\") və klassik P(A) = 3/6 olduğunu deyin.",
      "Atış sayı artdıqca W(A)-nın xəttinin P(A) ətrafında sabitləşməsini göstərin.",
      "Avtonom rejimdə zər gizli şəkildə qərəzli ola bilər - \"Gizli parametri göstər\" ilə açın.",
    ],
    watchFor: ["Nisbi tezlik xətti və klassik ehtimalın kəsik xətti", "n artdıqca dalğalanmanın azalması"],
    conclusion: "n böyüdükcə W(A) klassik P(A) ətrafında sabitləşir - statistik dayanıqlıq.",
    trial: "Bir sınaq = bir zər atışı. Telefonda \"Zəri at\" basılanda nəticəni (1-6) server təsadüfi seçir; hər cihaz 20 dəfəyə qədər ata bilər.",
    autoTrial: "Kompüter gizli şəkildə zəri ya düzgün (hər üz 1/6), ya da qərəzli seçir və saniyədə 1-1000 dəfə atır. Biz yalnız nəticələri görürük; \"Gizli parametri göstər\" ilə həqiqi ehtimallar açılır.",
    formulas: [
      { formula: "P(A) = m / 6", meaning: "klassik ehtimal: A-ya əlverişli üzlərin sayı (m) bütün üzlərə (6) bölünür. Cüt xal üçün 3/6 = 0,50." },
      { formula: "W(A) = m / n", meaning: "nisbi tezlik: n atışdan neçəsində (m) A baş verib. Təcrübədən gələn ehtimal." },
      { formula: "95% interval", meaning: "W(A)-nın ətrafındakı aralıq: həqiqi ehtimal böyük ehtimalla bu aralıqdadır. n artdıqca daralır." },
      { formula: "χ² testi", meaning: "6 üzün sayları bərabər bölgüdən (n/6) nə qədər fərqlənir; p < 0,05 olarsa zər qərəzli sayılır." },
    ],
  },
  "event-types": {
    slide: 6,
    relatedSlides: [7],
    concept: "Yəqin, mümkünsüz və təsadüfi hadisə; birgə və birgə olmayan hadisələr",
    goal: "Zər misalları üzərində hadisənin növünü tanımağı məşq edirik: Ω, ∅ və ya təsadüfi hadisə; A ∩ B boşdurmu?",
    audienceSteps: [
      "Telefonda sualı oxuyun.",
      "Hadisənin növünü seçib göndərin.",
      "Təqdimatçı cavabı açanda ekrandakı izahı oxuyun.",
    ],
    presenterSteps: [
      "Rejimi \"Auditoriya\" seçin, ilk sualı göstərin.",
      "Cavablar toplandıqdan sonra \"Cavabı göstər\" (R) - izah ekranda çıxır.",
      "\"Növbəti sual\" ilə növbəti suala keçin.",
    ],
    watchFor: ["Auditoriyanın cavablarının paylanması", "Doğru cavabın izahı"],
    conclusion: "Yəqin hadisə Ω-dır (P = 1), mümkünsüz ∅-dır (P = 0), təsadüfi hadisə üçün 0 < P(A) < 1.",
    trial: "Bir sınaq = bir nəfərin bir suala cavabı. Ekranda zər hadisəsi (Ω-nın alt çoxluğu) verilir, siz onun növünü seçirsiniz.",
    autoTrial: "Kompüter Ω = {1,…,6}-dan təsadüfi alt çoxluqlar (hadisələr) yaradır və hər birinin növünü qaydaya görə təyin edir: boşdursa mümkünsüz, Ω-dırsa yəqin, qalanı təsadüfi.",
    formulas: [
      { formula: "A = Ω ⇒ P(A) = 1", meaning: "yəqin hadisə - mütləq baş verir." },
      { formula: "A = ∅ ⇒ P(A) = 0", meaning: "mümkünsüz hadisə - heç vaxt baş vermir." },
      { formula: "0 < P(A) < 1", meaning: "təsadüfi hadisə - baş verə də bilər, verməyə də." },
      { formula: "A ∩ B = ∅", meaning: "birgə olmayan hadisələr: bir sınaqda ikisi birlikdə baş verə bilməz." },
    ],
  },
  seasons: {
    slide: 8,
    relatedSlides: [16],
    concept: "Hadisələrin tam qrupu və bərabər imkanlı hadisələr",
    goal: "Dörd fəsil tam qrup təşkil edir: hər kəs yalnız bir fəsildə doğulub. Bəs fəsillər bərabər imkanlıdırmı - hər birinin payı 0,25-dirmi?",
    audienceSteps: ["Doğulduğunuz fəsli seçin və göndərin.", "Ekranda payların 0,25 ilə müqayisəsinə baxın."],
    presenterSteps: [
      "\"Auditoriya\" rejimində cavabları toplayın.",
      "Payların cəminin həmişə 1 olduğunu vurğulayın (normallaşdırma aksiomu).",
      "Avtonom rejimdə gizli paylarla böyük nümunənin kiçik fərqləri necə aşkar etdiyini göstərin.",
    ],
    watchFor: ["Dörd hissəyə bölünmüş Ω", "Hər payın 0,25 xəttindən fərqi"],
    conclusion: "Fəsillər cüt-cüt birgə deyil və birləşməsi Ω-dır; ehtimalların cəmi 1-dir.",
    trial: "Bir sınaq = bir nəfərin doğulduğu fəsli seçməsi. Hər kəs yalnız bir dəfə cavab verir.",
    autoTrial: "Kompüter dörd fəsil üçün gizli paylar seçir (bəzən demək olar bərabər, bəzən fərqli) və təsadüfi \"insanlar\" yaradır. Böyük nümunə kiçik fərqləri də aşkar edir.",
    formulas: [
      { formula: "pay = fəslin sayı / n", meaning: "hər fəslin nisbi tezliyi." },
      { formula: "ΣP = 1", meaning: "fəsillər tam qrupdur: hər kəs düz bir fəslə düşür, payların cəmi həmişə 1-dir." },
      { formula: "0,25 xətti", meaning: "fəsillər bərabər imkanlı olsaydı hər payın gözlənilən qiyməti." },
      { formula: "χ² testi", meaning: "müşahidə olunan sayların bərabər bölgüdən (n/4) fərqi; ən azı 20 cavab lazımdır." },
    ],
  },
  venn: {
    slide: 17,
    relatedSlides: [10, 11],
    concept: "Cəm, hasil, şərti ehtimal və asılılıq",
    goal: "İki real hadisə: A - qəhvə və ya çay içmək, B - 7 saatdan az yatmaq. Venn diaqramında A ∩ B, A ∪ B görürük və yoxlayırıq: P(A | B) = P(A)-mı, yəni hadisələr asılı deyilmi?",
    audienceSteps: ["İki suala \"bəli/xeyr\" cavab verin.", "Cavabınızın Venn diaqramının hansı bölgəsinə düşdüyünə baxın."],
    presenterSteps: [
      "\"Auditoriya\" və ya \"Hər ikisi\" rejimini seçin.",
      "Ekranda bölgələri izah edin: A ∩ B, A \\ B, B \\ A, Ā ∩ B̄.",
      "P(A | B) ilə P(A | B̄) sütunlarını müqayisə edin: bərabərdirsə - asılılıq yoxdur.",
    ],
    watchFor: ["Venn bölgələrindəki saylar", "P(A | B) və P(A | B̄) sütunları"],
    conclusion: "P(A | B) = P(A ∩ B) / P(B). Əgər P(A | B) = P(A), hadisələr asılı deyil.",
    trial: "Bir sınaq = bir nəfərin iki \"bəli/xeyr\" cavabı: A (qəhvə/çay içirsinizmi?) və B (7 saatdan az yatırsınızmı?). Cavab Venn diaqramının 4 bölgəsindən birinə düşür.",
    autoTrial: "Kompüter P(A), P(B) və onların asılılıq dərəcəsini (OR) gizli seçir, sonra təsadüfi \"insanlar\" yaradır. Asılılığı yalnız saylardan tapmağa çalışırıq.",
    formulas: [
      { formula: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)", meaning: "cəm: ən azı biri baş verir (kəsişmə iki dəfə sayılmasın deyə çıxılır)." },
      { formula: "P(A | B) = P(A ∩ B) / P(B)", meaning: "şərti ehtimal: yalnız B olanlar arasında A-nın payı." },
      { formula: "P(A | B) = P(A | B̄)", meaning: "bərabərdirsə A və B asılı deyil; intervallar kəsişmirsə asılılıq var." },
      { formula: "OR (əmsallar nisbəti)", meaning: "1-ə yaxındırsa asılılıq yoxdur, 1-dən uzaqdırsa var." },
    ],
  },
  birthday: {
    slide: 9,
    concept: "Əks hadisə: P(A) = 1 − P(Ā)",
    goal: "Qrupda iki nəfərin doğum günü üst-üstə düşmə ehtimalı intuisiyadan çox böyükdür. Birbaşa hesablamaq çətindir, əks hadisə ilə isə asandır.",
    audienceSteps: ["Yalnız doğum gününüzün gün və ayını daxil edin (il və ad lazım deyil).", "Ekranda üst-üstə düşən tarixlərə baxın."],
    presenterSteps: [
      "Əvvəl auditoriyadan təxmin soruşun: 23 nəfərdə ehtimal nə qədərdir?",
      "Tarixləri toplayın, üst-üstə düşənləri göstərin.",
      "\"Cavabı göstər\" ilə P(A) = 1 − 365·364·…/365ⁿ düsturunu açın.",
    ],
    watchFor: ["Ehtimal əyrisi və cari qrup ölçüsü", "Üst-üstə düşən tarixlər"],
    conclusion: "23 nəfərdə ehtimal ≈ 0,51-dir: əks hadisə mürəkkəb hesabı sadələşdirir.",
    trial: "Bir sınaq = bir nəfərin ad gününü (gün və ay) və ehtimal təxminini göndərməsi. Otaqdakı hamı birlikdə bir \"qrup\" təşkil edir.",
    autoTrial: "Kompüter n nəfərlik təsadüfi qruplar yaradır (hər kəsə 365 gündən biri) və eyni ad günü olub-olmadığını yoxlayır. Minlərlə qrupda bunun tezliyi düsturla müqayisə olunur.",
    formulas: [
      { formula: "P(Ā) = 365·364·…·(365−n+1) / 365ⁿ", meaning: "əks hadisə: hamının ad günü fərqlidir." },
      { formula: "P(A) = 1 − P(Ā)", meaning: "ən azı iki nəfərin ad günü eynidir. n = 23 üçün ≈ 0,51." },
      { formula: "tezlik = uyğunluq olan qruplar / bütün qruplar", meaning: "simulyasiyadan gələn təcrübi ehtimal." },
    ],
  },
  "monte-carlo": {
    slide: 15,
    concept: "Həndəsi ehtimal: P = mes g / mes G",
    goal: "Kvadrata təsadüfi nöqtə atılır. Daxili dairəyə düşmə ehtimalı sahələrin nisbətidir: π/4. Nöqtələri sayıb π-ni tapırıq.",
    audienceSteps: ["\"100 nöqtə at\" düyməsini basın.", "Nöqtələrinizin ümumi kvadrata əlavə olunmasına baxın."],
    presenterSteps: [
      "P = πr² / (2r)² = π/4 düsturunu xatırladın.",
      "Nöqtələr artdıqca π-nin qiymətinin 3,14-ə yaxınlaşmasını göstərin.",
      "Avtonom rejimdə sürəti artırıb minlərlə nöqtə ilə yoxlayın.",
    ],
    watchFor: ["Dairə daxilində və xaricində nöqtələr", "4 · (daxildəki / hamısı) qiyməti"],
    conclusion: "Nöqtə sayı artdıqca 4 · m/n → π: həndəsi ehtimal sahələrin nisbətidir.",
    trial: "Bir sınaq = kvadrata bir təsadüfi nöqtə. Telefonda düymə basanda 100 nöqtə təsadüfi atılır və ümumi kvadrata əlavə olunur.",
    autoTrial: "Kompüter saniyədə 1-1000 nöqtə atır. Gizli parametr yoxdur - həqiqi cavab π-dir, xətanın n artdıqca necə azaldığını görürük.",
    formulas: [
      { formula: "P = mes g / mes G = πr² / (2r)² = π/4", meaning: "həndəsi ehtimal: dairənin sahəsi kvadratın sahəsinə bölünür." },
      { formula: "P ≈ dairədəki / bütün nöqtələr", meaning: "nöqtələrin sayından tapılan təcrübi ehtimal." },
      { formula: "π ≈ 4 · P", meaning: "beləcə π-ni nöqtə sayaraq tapırıq." },
      { formula: "xəta ~ 1/√n", meaning: "100 dəfə çox nöqtə dəqiqliyi cəmi 10 dəfə artırır." },
    ],
  },
  "bayes-test": {
    slide: 18,
    concept: "Tam ehtimal düsturu və Bayes düsturu",
    goal: "Xəstəlik 1%-də var, test xəstələrin 90%-ni tapır, sağlamların 9%-ində səhv müsbət verir. Test müsbətdirsə, həqiqətən xəstə olma ehtimalı nədir? Çoxları 90% deyir - Bayes isə başqa cavab verir.",
    audienceSteps: ["Ssenarini oxuyun.", "Sürgü ilə təxmininizi (%) seçib göndərin.", "Cavab açılanda tezlik ağacına baxın."],
    presenterSteps: [
      "Ssenarini yüksək səslə oxuyun, təxminləri toplayın.",
      "Auditoriyanın təxminlərinin paylanmasını göstərin.",
      "\"Cavabı göstər\" - tezlik ağacı ilə P(X | +) = P(+ | X)·P(X) / P(+) hesablayın.",
    ],
    watchFor: ["Təxminlərin paylanması və düzgün cavab", "Tezlik ağacında müsbət testlərin mənbəyi"],
    conclusion: "P(xəstə | +) ≈ 9%: müsbət testlərin çoxu sağlam insanlardandır - baza ehtimalını unutmaq olmaz.",
    trial: "Bir sınaq = bir nəfərin təxmini: \"test müsbətdirsə, xəstə olma ehtimalı neçə faizdir?\" Sürgü ilə faiz seçib göndərirsiniz.",
    autoTrial: "Kompüter yayılma, həssaslıq və yalançı müsbət nisbətini gizli seçir, təsadüfi insanları \"test edir\" və müsbət nəticə alanlar arasında neçəsinin həqiqətən xəstə olduğunu sayır.",
    formulas: [
      { formula: "P(+) = P(+ | X)·P(X) + P(+ | X̄)·P(X̄)", meaning: "tam ehtimal: müsbət nəticə həm xəstələrdən, həm sağlamlardan gəlir." },
      { formula: "P(X | +) = P(+ | X)·P(X) / P(+)", meaning: "Bayes düsturu: müsbət testdə həqiqətən xəstə olma ehtimalı." },
      { formula: "ssenari: 0,9·0,01 / (0,9·0,01 + 0,09·0,99) ≈ 0,092", meaning: "cəmi ~9% - çünki sağlamlar çox olduğundan səhv müsbətlər üstünlük təşkil edir." },
      { formula: "P̂(X | +) = xəstə və müsbət / bütün müsbətlər", meaning: "simulyasiyada sayaraq tapılan qiymət." },
    ],
  },
  "random-seq": {
    slide: 14,
    concept: "Statistik tərif: nisbi tezlik və təsadüfilik",
    goal: "İnsan təsadüfi ardıcıllığı \"uydura\" bilərmi? 20 sikkə atışının ardıcıllığını yazırsınız, sonra onu real təsadüfi ardıcıllıqlarla müqayisə edirik.",
    audienceSteps: ["Sikkəni 20 dəfə atdığınızı təsəvvür edin.", "G (gerb) və R (rəqəm) düymələri ilə ardıcıllığı yazıb göndərin."],
    presenterSteps: [
      "Ardıcıllıqları toplayın.",
      "Ən uzun seriyanın paylanmasını həqiqi təsadüfi paylanma ilə müqayisə edin.",
      "Avtonom rejimdə klassifikatorun insan və təsadüfi ardıcıllıqları necə ayırdığını göstərin.",
    ],
    watchFor: ["Ən uzun seriyanın paylanması", "İnsan və kompüter ardıcıllıqlarının fərqi"],
    conclusion: "Həqiqi təsadüfdə uzun seriyalar (GGGG) tez-tez olur, insanlar isə onlardan qaçır.",
    trial: "Bir sınaq = bir nəfərin \"təsadüfi\" görünən 20 simvolluq G/R ardıcıllığı uydurması (sikkə atmadan, başdan).",
    autoTrial: "Kompüter həqiqi təsadüfi 20 atışlıq ardıcıllıqlar yaradır və bir klassifikator (logistik reqressiya) insan ardıcıllıqlarını təsadüfi olanlardan ayırmağı öyrənir.",
    formulas: [
      { formula: "ən uzun seriya", meaning: "ardıcıl eyni simvolların maksimum sayı (GGGGR → 4)." },
      { formula: "dəqiq ehtimal", meaning: "həqiqi təsadüfdə hər seriya uzunluğunun nəzəri payı (qrafikdə kəsik xətt)." },
      { formula: "4+ seriyanın payı", meaning: "20 atışda həqiqi təsadüfdə ~77%; insanlar adətən daha az yazır." },
      { formula: "dəqiqlik", meaning: "klassifikatorun düzgün təyin etdiyi ardıcıllıqların payı." },
    ],
  },
  "ab-test": {
    slide: 19,
    relatedSlides: [17, 18],
    concept: "Tətbiq: A/B testlər, şərti ehtimal və Bayes",
    goal: "Saytda bir neçə reklam var - hansı daha çox klik alır? Klik bir hadisədir; alqoritm hər reklam üçün klik ehtimalını Bayes ilə yeniləyir və trafiki ən yaxşısına yönəldir.",
    audienceSteps: ["Telefonda göstərilən reklama baxın.", "Maraqlıdırsa klik edin, deyilsə keçin.", "Bir neçə reklam üçün təkrarlayın."],
    presenterSteps: [
      "\"Hər ikisi\" rejimində auditoriya klikləri alqoritmə əlavə olunur.",
      "Posterior paylanmaların daralmasını və trafik payının dəyişməsini göstərin.",
      "Sonda gizli həqiqəti açıb itki (regret) qrafikini şərh edin.",
    ],
    watchFor: ["Hər reklamın posterior paylanması (Beta)", "Trafik payı və kumulyativ itki"],
    conclusion: "Bayes yeniləməsi məlumatı qərara çevirir: alqoritm bərabər bölgüdən daha az klik itirir.",
    trial: "Bir sınaq = bir ziyarətçiyə bir reklam göstərilməsi və onun klikləyib-kliklməməsi. Telefonda göstərilən reklamı ya klikləyirsiniz, ya keçirsiniz.",
    autoTrial: "Kompüter hər reklam üçün gizli klik ehtimalı seçir (2-12%). Alqoritm (Thompson seçimi) hər ziyarətçiyə hansı reklamı göstərəcəyinə Bayes yeniləməsi ilə qərar verir və bərabər bölgü ilə müqayisə olunur.",
    formulas: [
      { formula: "klik nisbəti = kliklər / göstərmələr", meaning: "hər reklamın təcrübi klik ehtimalı." },
      { formula: "Beta(1 + klik, 1 + klik etməyən)", meaning: "hər reklamın klik ehtimalı haqqında bilik (posterior); məlumat artdıqca daralır." },
      { formula: "Thompson seçimi", meaning: "hər posteriordan bir ədəd çəkilir, ən böyüyü göstərilir - yaxşı reklam getdikcə daha çox göstərilir." },
      { formula: "itki (regret)", meaning: "ən yaxşı reklam göstərilsəydi əlavə alınacaq kliklər; alqoritm bunu bərabər bölgüdən az edir." },
    ],
  },
};

/** Ümumi izah: laboratoriyanın məqsədi və aparılma qaydası (ana səhifə, proyektor lobbisi). */
export const LAB_PURPOSE =
  "Təqdimatdakı nəzəriyyəni canlı yoxlayırıq: auditoriya telefonla real təsadüfi sınaqlar aparır, nəticələr ekranda nisbi tezliyə çevrilir və nəzəri ehtimalla müqayisə olunur.";

export const LAB_FLOW: readonly { title: string; text: string }[] = [
  { title: "Slayd", text: "Təqdimatçı uyğun slaydı göstərir və laboratoriyanı aktiv edir." },
  { title: "QR", text: "Auditoriya QR kodu skan edir - telefonda həmin eksperiment avtomatik açılır." },
  { title: "Sınaq", text: "Hər cavab bir sınaqdır: nəticələr ekranda canlı olaraq nisbi tezliyə çevrilir." },
  { title: "Nəticə", text: "\"Cavabı göstər\" ilə nəzəri qiymət açılır və təcrübə ilə müqayisə olunur." },
];

export const MODE_HELP: readonly { title: string; text: string }[] = [
  { title: "Auditoriya", text: "Nəticələr yalnız telefonlardan gələn cavablardan qurulur." },
  { title: "Avtonom", text: "Proqram gizli parametr seçir və sınaqları özü aparır - auditoriyasız da işləyir." },
  { title: "Hər ikisi", text: "Auditoriyanın cavabları kompüterin simulyasiyası ilə yan-yana göstərilir." },
];

export function slideLabel(id: ExperimentId): string {
  const g = LAB_GUIDES[id];
  const all = [g.slide, ...(g.relatedSlides ?? [])].sort((a, b) => a - b);
  return `Slayd ${all.join(", ")}: ${g.concept}`;
}
