import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { SiteLink } from "./site-link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
} from "@/components/site/icons";
import type {
  OilGuideQuestionnaireData,
  OilGuideRecommendationResult,
} from "@/server/oil-encyclopedia/recommendations";
import { submitOilGuideAnswers } from "@/server/oil-guide/recommendations-api";

import { oilGuideTaxonomy, selectOilGuideTopics } from "@/lib/oil-guide-taxonomy.mjs";

type InitialData = {
  status: "ready" | "disabled" | "unavailable";
  data: OilGuideQuestionnaireData;
};

type StepKey = "category" | "concern" | "texture";
type Step = { key: StepKey; label: string };

function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

const illustrations: Record<string, { viewBox: string; body: ReactNode }> = {
  "cat-hair-shaft": {
    viewBox: "0 0 48 48",
    body: (
      <>
        <mask id="hs" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect width="48" height="48" fill="#fff" />
          <path d="M12 9Q21 16 34 6" fill="none" stroke="#000" strokeWidth="1.8" />
          <path d="M12 17Q21 24 34 14" fill="none" stroke="#000" strokeWidth="1.8" />
          <path d="M12 25Q21 32 34 22" fill="none" stroke="#000" strokeWidth="1.8" />
          <path d="M12 33Q21 40 34 30" fill="none" stroke="#000" strokeWidth="1.8" />
        </mask>
        <clipPath id="hc">
          <circle cx="21" cy="21" r="16.500" />
        </clipPath>
        <g clipPath="url(#hc)">
          <path
            fill="currentColor"
            mask="url(#hs)"
            d="M18.5 2C25 12 15 22 16.5 31C17 35 18 38 19.500 41L29 39C26.500 33 26 28 28 21C30.500 13 30 7 27.500 2Z"
          />
        </g>
        <circle cx="21" cy="21" r="18" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M34 34L45 45" stroke="currentColor" strokeWidth="4.500" strokeLinecap="round" />
      </>
    ),
  },
  "cat-hair-roots-scalp": {
    viewBox: "0 0 48 48",
    body: (
      <>
        <g fill="currentColor">
          <path d="M11.588 27.977a7.79 7.79 0 0 1 7.119 4.625c2.04 4.583 8.546 4.583 10.586 0a7.79 7.79 0 0 1 7.12-4.625H44v2h-7.588a5.79 5.79 0 0 0-5.292 3.437c-2.744 6.166-11.496 6.166-14.24 0a5.79 5.79 0 0 0-5.292-3.437H4v-2zm-3.839 6.992a1 1 0 1 1 0 1.998a1 1 0 0 1 0-1.998m3.502 0a1 1 0 1 1 0 1.998a1 1 0 0 1 0-1.998m25.498 0a.999.999 0 1 1 0 1.998a.999.999 0 0 1 0-1.998m3.502 0a1 1 0 1 1 0 1.998a1 1 0 0 1 0-1.998" />
          <path d="M30.74 10.164a1.01 1.01 0 0 1 1.405 1.303c-.113.246-.851 1.862-1.595 3.535a161 161 0 0 0-1.04 2.382c-.308.725-.501 1.215-.55 1.382l-.006.023c-.306 1.066-1.589 5.589-.727 9.47c.605 2.732.01 4.517-1.16 5.578c-1.09.986-2.453 1.133-3 1.133c-.532 0-2.033-.131-3.172-1.28c-1.21-1.22-1.72-3.271-.86-6.471c2.92-10.888 9.997-16.524 10.575-16.97zM5.999 31.973a1 1 0 1 1 0 2a1 1 0 0 1 0-2m3.501 0a.999.999 0 1 1 0 1.998a.999.999 0 0 1 0-1.998m3.501 0A1 1 0 1 1 13 33.972a1 1 0 0 1 .001-2m21.998.001a1 1 0 1 1 0 2a1 1 0 0 1 0-2m3.501 0a.999.999 0 1 1 0 1.998a.999.999 0 0 1 0-1.998m3.501 0A1 1 0 1 1 42 33.972a1 1 0 0 1 .001-2" />
        </g>
      </>
    ),
  },
  "cat-skin": {
    viewBox: "0 0 24 24",
    body: (
      <>
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        >
          <path d="M8 21.5V19l-3.25-4.75c-.75-1-.5-2 .25-2.5s1.75-.25 2.25.75L8.5 14V5.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5V11V4c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v7v-5.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v6V8c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v7c0 3-2 4.5-3.5 4.5v2" />
          <path
            fill="currentColor"
            d="M13.75 12.5c1 1.25 1.75 2 1.75 3s-.75 1.75-1.75 1.75S12 16.5 12 15.5s.75-1.75 1.75-3"
          />
        </g>
      </>
    ),
  },
  "cat-traditional-topical": {
    viewBox: "0 0 24 24",
    body: (
      <>
        <path
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          d="m11.49 9.57l-.98-1.14q-.66-.75.14-1.34l4.83-3.58q.8-.59 1.46.17l.12.14q.66.76-.04 1.48l-4.17 4.3q-.7.72-1.36-.03M4.25 13.5h15.5a7.75 7.75 0 0 1-15.5 0"
        />
      </>
    ),
  },
  "cat-massage": {
    viewBox: "0 0 24 24",
    body: (
      <>
        <path
          fill="currentColor"
          d="M7.85 13.775Q6.75 13.65 5.888 13T4.6 11.325L2 5l6-3l2 3h5.2q.4 0 .775.163t.65.437L23 12l-1.275.9q-.5.35-1.125.338t-1.175-.313L12.75 9.2L10 9l-.1 1.5l2.4.175l2.175 1.25q.475.25.588.688t-.038.862t-.562.7t-1.013.225zm-4.6 7.2L2.7 19.05l4.75-1.25q1.8-.475 3.825-.888t3.7-.412q1.875 0 3.488.75t3.187 2.025L20.3 20.75q-1.275-1.075-2.637-1.662t-2.688-.588q-1.6 0-3.525.413t-3.475.812z"
        />
      </>
    ),
  },
};
function CategoryArt({ id }: { id: string }) {
  const art = illustrations[id];
  if (!art) return null;
  return (
    <svg aria-hidden="true" viewBox={art.viewBox} className="mb-2 h-14 w-14">
      {art.body}
    </svg>
  );
}

function ChoiceButton({
  selected,
  title,
  subtitle,
  onClick,
  compact = false,
  art,
}: {
  selected: boolean;
  title: string;
  subtitle?: string | null;
  compact?: boolean;
  art?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "flex w-full items-center justify-between gap-2 rounded-2xl border text-right transition-colors",
        art ? "relative !items-start last:col-span-2 sm:last:col-span-1" : "",
        compact ? "min-h-11 px-3 py-2 text-sm" : "min-h-[72px] px-4 py-3",
        selected
          ? "border-gold bg-cream text-forest shadow-sm"
          : "border-line bg-white text-forest hover:border-gold/60",
      ].join(" ")}
    >
      <span className="min-w-0">
        {art && <CategoryArt id={art} />}
        <span className="block font-semibold">{title}</span>
        {subtitle ? (
          <span className="mt-1 block text-xs text-muted" dir="auto">
            {subtitle}
          </span>
        ) : null}
      </span>
      <span
        className={[
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          selected ? "border-forest bg-forest text-white" : "border-line bg-paper text-transparent",
        ].join(" ")}
      >
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}

function RecommendationCard({
  recommendation,
  rank,
}: {
  recommendation: OilGuideRecommendationResult["recommendations"][number];
  rank: number;
}) {
  const primary = rank === 1;
  const commerceLabel = {
    available: "در فروشگاه موجود است",
    out_of_stock: "محصول ثبت شده، اما فعلاً موجود نیست",
    not_mapped: "فعلاً در فروشگاه عرضه نشده",
    unavailable: "وضعیت عرضه در فروشگاه مشخص نیست",
  }[recommendation.commerce.availability];

  return (
    <article
      className={[
        "overflow-hidden rounded-3xl border bg-white",
        primary ? "border-gold shadow-md" : "border-line",
      ].join(" ")}
    >
      <div
        className={[
          "flex items-center justify-between gap-3 px-5 py-4",
          primary ? "bg-forest text-white" : "bg-paper text-forest",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          <span
            className={[
              "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
              primary ? "bg-gold text-forest" : "bg-cream text-forest",
            ].join(" ")}
          >
            {rank.toLocaleString("fa-IR")}
          </span>
          <span className="text-sm font-semibold">
            {["بهترین تطابق", "تطابق دوم", "تطابق سوم"][rank - 1]}
          </span>
        </div>
        <div className="text-left">
          <span className="block text-[11px] opacity-75">امتیاز تطابق</span>
          <strong className="text-xl tabular-nums">
            {recommendation.score.toLocaleString("fa-IR")}
            <span className="mr-1 text-xs">از ۱۰۰</span>
          </strong>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-forest">{recommendation.nameFa}</h3>
          {recommendation.nameEn ? (
            <p className="mt-1 text-sm text-muted" dir="ltr">
              {recommendation.nameEn}
            </p>
          ) : null}
          {recommendation.scientificName ? (
            <p className="mt-1 text-xs text-muted" dir="ltr">
              {recommendation.scientificName}
            </p>
          ) : null}
        </div>

        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={recommendation.score}
          className="h-2 overflow-hidden rounded-full bg-cream"
          aria-label={"امتیاز تطابق " + recommendation.score}
        >
          <div
            className="h-full rounded-full bg-gold"
            style={{ width: recommendation.score + "%" }}
          />
        </div>

        {recommendation.reasons.length ? (
          <div>
            <p className="mb-2 text-xs font-bold text-forest">چرا پیشنهاد شده؟</p>
            <ul className="space-y-2">
              {recommendation.reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2 text-sm leading-6 text-muted">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {recommendation.verifiedFacts.length ? (
          <details className="rounded-2xl bg-paper p-4">
            <summary className="cursor-pointer text-xs font-bold text-forest">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              اطلاعات تأییدشده دانشنامه
            </summary>
            <ul className="space-y-1.5">
              {recommendation.verifiedFacts.map((fact) => (
                <li key={fact} className="text-xs leading-6 text-muted">
                  {fact}
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        {recommendation.evidenceLevels.length ? (
          <p className="text-xs leading-6 text-muted">
            سطح شواهد ثبت‌شده: {recommendation.evidenceLevels.join("، ")}
          </p>
        ) : null}

        {recommendation.safetyWarnings.length ? (
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-amber-950">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              نکته ایمنی تأییدشده
            </p>
            {recommendation.safetyWarnings.map((warning) => (
              <p key={warning} className="text-xs leading-6 text-amber-950">
                {warning}
              </p>
            ))}
          </div>
        ) : null}

        {recommendation.scoreBreakdown.length ? (
          <details className="rounded-2xl border border-line px-4 py-3">
            <summary className="cursor-pointer text-xs font-semibold text-forest">
              جزئیات محاسبه امتیاز
            </summary>
            <ul className="mt-3 space-y-2">
              {recommendation.scoreBreakdown.map((factor) => (
                <li
                  key={factor.label}
                  className="flex items-center justify-between gap-3 text-xs text-muted"
                >
                  <span>{factor.label}</span>
                  <span className="tabular-nums">
                    {factor.matchedCount.toLocaleString("fa-IR")} از{" "}
                    {factor.selectedCount.toLocaleString("fa-IR")} ·{" "}
                    {factor.points.toLocaleString("fa-IR")} امتیاز از وزن{" "}
                    {factor.weight.toLocaleString("fa-IR")}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-xs text-muted">{commerceLabel}</span>
          {recommendation.commerce.productHref ? (
            <a
              href={recommendation.commerce.productHref}
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest/90"
            >
              {recommendation.commerce.availability === "available"
                ? "مشاهده و خرید"
                : "مشاهده محصول"}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {recommendation.alternative && (
          <aside className="rounded-2xl bg-cream p-3 text-sm leading-6">
            <a className="font-bold text-forest underline" href={recommendation.alternative.href}>
              جایگزین موجود · {recommendation.alternative.nameFa}
            </a>
            <p>{recommendation.alternative.reasons[0]}</p>
            {recommendation.alternative.safetyWarnings.map((w) => (
              <p key={w} className="text-amber-950">
                {w}
              </p>
            ))}
          </aside>
        )}
        {recommendation.commerce.availability !== "available" ? (
          <p className="text-[11px] leading-5 text-muted">موجودی روی رتبهٔ این روغن اثر ندارد.</p>
        ) : null}
      </div>
    </article>
  );
}

function ResultPanel({
  result,
  selections,
  onEdit,
  onReset,
}: {
  result: OilGuideRecommendationResult;
  selections: string[];
  onEdit: () => void;
  onReset: () => void;
}) {
  if (result.status !== "ready" || result.state === "unavailable") {
    return (
      <div className="rounded-3xl border border-amber-300/70 bg-amber-50 p-6 text-sm leading-7 text-amber-950">
        منبع دانشنامه در دسترس نیست؛ برای جلوگیری از پیشنهاد بدون پشتوانه، نتیجه‌ای نمایش داده نشد.
        <button
          type="button"
          onClick={onEdit}
          className="mt-4 block font-semibold underline underline-offset-4"
        >
          بازگشت به پاسخ‌ها
        </button>
      </div>
    );
  }
  if (result.state === "invalid_answers") {
    return (
      <div className="rounded-3xl border border-line bg-white p-6 text-sm leading-7 text-muted">
        بعضی از انتخاب‌ها دیگر معتبر نیستند. لطفاً پاسخ‌ها را بررسی و دوباره انتخاب کنید.
        <button
          type="button"
          onClick={onEdit}
          className="mt-4 block font-semibold text-forest underline underline-offset-4"
        >
          ویرایش پاسخ‌ها
        </button>
      </div>
    );
  }
  if (result.state === "insufficient_approved_data") {
    return (
      <div className="rounded-3xl border border-amber-300/70 bg-amber-50 p-6">
        <h3 className="font-bold text-amber-950">هنوز اطلاعات کافی برای پیشنهاد نداریم</h3>
        <p className="mt-2 text-sm leading-7 text-amber-950">
          از {result.totalCanonicalOils.toLocaleString("fa-IR")} روغن موجود در مجموعه کاندیداها،
          فعلاً {result.eligibleOilCount.toLocaleString("fa-IR")} روغن شرایط و مجوز نمایش در نتیجه
          مشتری را دارند. تا تکمیل بررسی انسانی اطلاعات و ایمنی، پیشنهاد ناقص یا ساختگی نمایش داده
          نمی‌شود.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="mt-4 rounded-xl border border-amber-900/20 px-4 py-2 text-sm font-semibold text-amber-950"
        >
          ویرایش پاسخ‌ها
        </button>
      </div>
    );
  }
  if (result.state === "no_match") {
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <h3 className="font-bold text-forest">
          برای این انتخاب‌ها روغن مناسبی در فروشگاه پیدا نکردیم
        </h3>
        <p className="mt-2 text-sm leading-7 text-muted">
          انتخاب‌هایتان را مرور کنید یا یک موضوع دیگر را امتحان کنید.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="mt-4 rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-white"
        >
          ویرایش پاسخ‌ها
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-forest p-5 text-white md:p-6">
        <p className="text-xs font-bold text-gold">نتیجه راهنمای روغن شاهو</p>
        <h2 className="mt-2 text-2xl font-bold">
          {result.recommendations.length.toLocaleString("fa-IR")} پیشنهاد از روغن‌های شاهو
        </h2>
        <p className="mt-2 text-sm leading-7 text-white/75">
          امتیاز از ۱۰۰ نشان می‌دهد هر روغن چقدر با انتخاب‌های شما هماهنگ است. این عدد اثر درمانی را
          اندازه نمی‌گیرد.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-forest">انتخاب‌های شما</span>
        {selections.map((label) => (
          <span key={label} className="rounded-full bg-cream px-3 py-1 text-forest">
            {label}
          </span>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {result.recommendations.map((recommendation, index) => (
          <RecommendationCard
            key={recommendation.oilId}
            recommendation={recommendation}
            rank={index + 1}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-forest"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          ویرایش پاسخ‌ها
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-forest"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          شروع دوباره
        </button>
      </div>
    </div>
  );
}

export function OilGuideQuestionnaire({ initialData }: { initialData: InitialData }) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const flowStart = useRef<HTMLDivElement>(null);
  const previousView = useRef("category");
  const [texture, setTexture] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [pending, setPending] = useState(false);
  const [reviewingTopics, setReviewingTopics] = useState(false);
  const [result, setResult] = useState<OilGuideRecommendationResult | null>(null);
  const { totalCanonicalOils, eligibleOilCount } = initialData.data;
  const [textureOptions, setTextureOptions] = useState<string[]>([]);
  const selection = useMemo(
    () => selectOilGuideTopics(selectedCategories, selectedConcerns, selectedProblems),
    [selectedCategories, selectedConcerns, selectedProblems],
  );
  const selectedAreas = selection.areaSlugs;
  const activeCategory =
    selection.categories.find((c) => c.id === activeCategoryId) ?? selection.categories[0];
  // Public topic selection is independent of scientific approval. Ranking remains server-gated.
  const canRecommend =
    initialData.status === "ready" &&
    eligibleOilCount > 0 &&
    !selection.problems.some((p) => p.medicalContext && selectedProblems.includes(p.id)) &&
    selectedCategories.every((id) => initialData.data.categories.some((c) => c.id === id)) &&
    selectedConcerns.every((id) => initialData.data.concerns.some((c) => c.id === id));
  const steps: Step[] = [
    { key: "category", label: "نوع مراقبت" },
    { key: "concern", label: "نیاز و کاربرد" },
    ...(canRecommend && textureOptions.length ? [{ key: "texture" as const, label: "بافت" }] : []),
  ];
  const currentStep = steps[stepIndex]?.key ?? "category";
  const view = result ? "result" : reviewingTopics ? "summary" : currentStep;
  useLayoutEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    // The persistent Next button otherwise anchors mobile scroll below the new content.
    flowStart.current?.focus({ preventScroll: true });
    flowStart.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [view]);
  const labels = [
    ...selection.categories.map((c) => c.nameFa),
    ...selection.concerns.filter((c) => selectedConcerns.includes(c.id)).map((c) => c.nameFa),
    ...selection.problems.filter((p) => selectedProblems.includes(p.id)).map((p) => p.nameFa),
    ...(textureOptions.includes(texture) ? [texture] : []),
  ];

  function toggleCategory(id: string) {
    const next = toggleValue(selectedCategories, id);
    const kept = selectOilGuideTopics(next, selectedConcerns, selectedProblems);
    setSelectedCategories(next);
    setSelectedConcerns(kept.selectedConcernIds);
    setSelectedProblems(kept.selectedProblemIds);
    setTexture("");
  }
  function reset() {
    setSelectedCategories([]);
    setSelectedConcerns([]);
    setSelectedProblems([]);
    setTextureOptions([]);
    setTexture("");
    setStepIndex(0);
    setResult(null);
    setReviewingTopics(false);
    setActiveCategoryId("");
  }
  function editAnswers() {
    setResult(null);
    setReviewingTopics(false);
    setTextureOptions([]);
    setTexture("");
    setStepIndex(0);
  }
  async function submit() {
    if (pending || !selectedCategories.length) return;
    if (!canRecommend) {
      setReviewingTopics(true);
      return;
    }
    setPending(true);
    setResult(null);
    try {
      const response = await submitOilGuideAnswers({
        data: {
          areaSlugs: selectedAreas,
          categoryIds: selectedCategories,
          concernIds: selectedConcerns,
          problemIds: selectedProblems,
          inspectTexture: currentStep === "concern",
          texture: textureOptions.includes(texture) ? texture : "",
        },
      });
      if (response.followUp?.length) {
        setTextureOptions(response.followUp);
        setStepIndex(2);
      } else setResult(response);
    } catch {
      setResult({
        status: "unavailable",
        state: "unavailable",
        totalCanonicalOils,
        eligibleOilCount,
        recommendations: [],
      });
    } finally {
      setPending(false);
    }
  }
  function goNext() {
    if (!selectedCategories.length) return;
    if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
    else void submit();
  }

  return (
    <main dir="rtl" className="mx-auto max-w-3xl space-y-4 px-4 py-4 md:space-y-6 md:py-8">
      <section className="rounded-3xl bg-forest px-5 py-5 text-white md:px-8 md:py-7">
        <p className="text-xs font-bold text-gold">راهنمای انتخاب روغن شاهو</p>
        <h1 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">
          {result
            ? "انتخاب‌های نزدیک به نیاز شما"
            : reviewingTopics
              ? "خلاصهٔ راهنمای شما"
              : currentStep === "category"
                ? "برای کجا روغن می‌خواهید؟"
                : currentStep === "concern"
                  ? "چه نیازی دارید؟"
                  : "چه بافتی را بیشتر دوست دارید؟"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/85">
          {result
            ? "دلیل هر پیشنهاد و نکات ایمنی آن را ببینید."
            : currentStep === "texture" && !reviewingTopics
              ? "انتخاب بافت می‌تواند ترتیب پیشنهادها را تغییر دهد."
              : "هر چند مورد که می‌خواهید انتخاب کنید. می‌توانید برگردید و پاسخ‌ها را تغییر دهید."}
        </p>
      </section>
      <div
        ref={flowStart}
        tabIndex={-1}
        role="group"
        aria-label="انتخاب نیازهای مراقبت"
        className="scroll-mt-28 outline-none"
        style={{ overflowAnchor: "none" }}
      >
        {result ? (
          <ResultPanel
            result={result}
            selections={[...new Set(labels)]}
            onEdit={editAnswers}
            onReset={reset}
          />
        ) : reviewingTopics ? (
          <section
            className="rounded-3xl border border-line bg-white p-6"
            data-testid="oil-topic-summary"
          >
            <h2 className="text-xl font-bold text-forest">مرور انتخاب‌های شما</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {[...new Set(labels)].map((label) => (
                <span key={label} className="rounded-full bg-cream px-3 py-2 text-sm text-forest">
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm leading-7 text-muted">
              موضوعات موردنظرتان را می‌توانید مرور یا اصلاح کنید. در این بخش برای این انتخاب‌ها
              پیشنهاد روغن یا دستور مصرف ارائه نشده است.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={editAnswers}
                className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold text-forest"
              >
                ویرایش انتخاب‌ها
              </button>
              <button
                type="button"
                onClick={reset}
                className="min-h-11 rounded-xl bg-cream px-4 text-sm font-semibold text-forest"
              >
                شروع دوباره
              </button>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-line bg-white p-4 shadow-sm md:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-forest">
                {steps[stepIndex]?.label ?? steps[0].label}
              </h2>
              <span className="rounded-full bg-cream px-3 py-2 text-xs text-forest">
                مرحله {(stepIndex + 1).toLocaleString("fa-IR")}
              </span>
            </div>
            <fieldset disabled={pending} className="min-w-0">
              {currentStep === "category" ? (
                <>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    انتخاب چند دسته ممکن است.{" "}
                    {selectedCategories.length > 0
                      ? `${selectedCategories.length.toLocaleString("fa-IR")} دسته انتخاب شده`
                      : ""}
                  </p>
                  <div
                    className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3"
                    data-testid="oil-category-choices"
                  >
                    {oilGuideTaxonomy.categories.map((category) => (
                      <ChoiceButton
                        compact
                        key={category.id}
                        art={category.id}
                        selected={selectedCategories.includes(category.id)}
                        title={category.nameFa}
                        subtitle={`${oilGuideTaxonomy.problems.filter((p) => p.categoryId === category.id).length.toLocaleString("fa-IR")} موضوع`}
                        onClick={() => toggleCategory(category.id)}
                      />
                    ))}
                  </div>
                </>
              ) : currentStep === "concern" ? (
                <div className="mt-4 space-y-4" data-testid="oil-need-choices">
                  <p className="text-sm leading-7 text-muted">
                    هر دسته را باز کنید و نیازهایتان را انتخاب کنید؛ انتخاب‌های دسته‌های دیگر حفظ
                    می‌شوند.
                  </p>
                  <div
                    role="group"
                    aria-label="دسته‌های انتخاب‌شده"
                    className="flex flex-wrap gap-2"
                    data-testid="oil-category-switcher"
                  >
                    {selection.categories.map((category) => {
                      const count =
                        selection.problems.filter(
                          (p) => p.categoryId === category.id && selectedProblems.includes(p.id),
                        ).length +
                        selection.concerns.filter(
                          (c) => c.categoryId === category.id && selectedConcerns.includes(c.id),
                        ).length;
                      return (
                        <button
                          key={category.id}
                          type="button"
                          aria-pressed={activeCategory?.id === category.id}
                          aria-controls="oil-active-needs"
                          onClick={() => setActiveCategoryId(category.id)}
                          className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold ${activeCategory?.id === category.id ? "border-forest bg-forest text-white" : "border-line bg-paper text-forest"}`}
                        >
                          {category.nameFa}
                          {count > 0 ? ` · ${count.toLocaleString("fa-IR")}` : ""}
                        </button>
                      );
                    })}
                  </div>
                  {activeCategory ? (
                    <section
                      id="oil-active-needs"
                      key={activeCategory.id}
                      className="space-y-3"
                      aria-label={activeCategory.nameFa}
                    >
                      <h3 className="text-sm font-bold text-forest">
                        نیازهای {activeCategory.nameFa}
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {selection.problems
                          .filter((p) => p.categoryId === activeCategory.id)
                          .map((problem) => (
                            <ChoiceButton
                              compact
                              key={problem.id}
                              selected={selectedProblems.includes(problem.id)}
                              title={problem.nameFa}
                              subtitle={problem.medicalContext ? "نیازمند ارزیابی متخصص" : null}
                              onClick={() =>
                                setSelectedProblems((current) => toggleValue(current, problem.id))
                              }
                            />
                          ))}
                      </div>
                      <details className="rounded-xl bg-paper p-3">
                        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-forest">
                          کاربردهای کلی {activeCategory.nameFa}
                        </summary>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {selection.concerns
                            .filter((c) => c.categoryId === activeCategory.id)
                            .map((concern) => (
                              <ChoiceButton
                                compact
                                key={concern.id}
                                selected={selectedConcerns.includes(concern.id)}
                                title={concern.nameFa}
                                onClick={() =>
                                  setSelectedConcerns((current) => toggleValue(current, concern.id))
                                }
                              />
                            ))}
                        </div>
                      </details>
                    </section>
                  ) : null}
                  <p className="text-xs leading-6 text-muted" aria-live="polite">
                    {(selectedProblems.length + selectedConcerns.length).toLocaleString("fa-IR")}{" "}
                    موضوع انتخاب شده
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {textureOptions.map((option) => (
                    <ChoiceButton
                      key={option}
                      selected={texture === option}
                      title={option}
                      onClick={() => setTexture((current) => (current === option ? "" : option))}
                    />
                  ))}
                  <ChoiceButton
                    selected={!texture}
                    title="ترجیح خاصی ندارم"
                    onClick={() => setTexture("")}
                  />
                </div>
              )}
            </fieldset>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <button
                type="button"
                disabled={stepIndex === 0 || pending}
                onClick={() => {
                  setTextureOptions([]);
                  setTexture("");
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-forest disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                قبلی
              </button>
              <button
                type="button"
                disabled={pending || !selectedCategories.length}
                onClick={goNext}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white disabled:opacity-40"
              >
                {pending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                )}
                {pending
                  ? "در حال بررسی..."
                  : stepIndex < steps.length - 1
                    ? "ادامه"
                    : canRecommend
                      ? "بررسی پیشنهادها"
                      : "مرور انتخاب‌ها"}
              </button>
            </div>
          </section>
        )}
      </div>
      <p className="px-1 text-xs leading-6 text-muted">
        موضوعات این فهرست، تأیید اثر درمانی روغن نیستند؛ موضوعات پزشکی به ارزیابی متخصص نیاز دارند.
      </p>
      <section className="rounded-2xl border border-line bg-paper px-4 py-2">
        <SiteLink
          href="/oil-guide/search"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest"
        >
          جستجو در دانشنامه
          <ArrowLeft className="h-4 w-4" />
        </SiteLink>
      </section>
    </main>
  );
}
