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
