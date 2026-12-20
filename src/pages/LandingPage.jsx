import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Globe2,
  Heart,
  Loader2,
  Mic,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { HERO_IMAGE, STORY_IMAGE } from '../data/mockRecipes';
import RecipeCard from '../components/RecipeCard';

const HOW_IT_WORKS = [
  {
    number: '01',
    icon: Mic,
    title: "Record your loved one's recipe",
    description:
      'Hit record while Dadi, Paati, or Papa talks through a dish in English, Hindi, or Tamil—or upload a saved voice note.',
  },
  {
    number: '02',
    icon: Sparkles,
    title: 'Convert their words into instructions',
    description:
      'Everyday cues like "ek mutthi", "thoda ghee", and "jab tak khushboo aaye" become clear quantities, timings, and gentle steps.',
  },
  {
    number: '03',
    icon: BookOpen,
    title: 'Preserve the recipe forever',
    description:
      'Save it inside your personal digital family cookbook, cook hands-free in Cooking Mode, and share it with the next generation.',
  },
];

const ANDAAZ_EXAMPLES = [
  {
    lang: 'Hindi',
    speaker: 'Kamla Dadi',
    dish: 'Gajar Ka Halwa',
    spoken: '"Ek mutthi kaju badam, andaaz se cheeni, aur doodh sookhne tak dheemi aanch pe pakao."',
    structured: [
      { label: 'Cashews & almonds', value: '⅓ cup roughly chopped' },
      { label: 'Sugar', value: '¾ cup (adjust to taste)' },
      { label: 'Simmer duration', value: '30–35 min on medium-low heat' },
    ],
  },
  {
    lang: 'Tamil',
    speaker: 'Lakshmi Paati',
    dish: 'South Indian Sambar',
    spoken: '"Oru chinna elumichai alavu puli, kai pidi chinna vengayam, oru chittigai perungayam."',
    structured: [
      { label: 'Tamarind extract', value: '1½ cups thin extract' },
      { label: 'Pearl onions (shallots)', value: '12–15 peeled shallots' },
      { label: 'Asafoetida (hing)', value: '¼ tsp added to thaalippu' },
    ],
  },
  {
    lang: 'English',
    speaker: 'Meera Bua',
    dish: 'Paneer Butter Masala',
    spoken: '"A generous spoon of butter, a small handful of soaked kaju, and just a sprinkle of garam masala."',
    structured: [
      { label: 'Salted butter', value: '3 tbsp divided (start & finish)' },
      { label: 'Raw cashews', value: '¼ cup (18–20 nuts), soaked' },
      { label: 'Garam masala', value: '½ tsp added near the end' },
    ],
  },
];

export default function LandingPage() {
  const { recipes, isLoading, apiError, refreshRecipes } = useRecipes();
  const [activeExampleIdx, setActiveExampleIdx] = useState(0);
  const [heroImgError, setHeroImgError] = useState(false);
  const [storyImgError, setStoryImgError] = useState(false);

  const featuredRecipes = recipes.slice(0, 3);
  const example = ANDAAZ_EXAMPLES[activeExampleIdx];

  return (
    <div className="paper-surface">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Text */}
            <div className="lg:col-span-6 animate-fade-rise">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E8CEB8] bg-[#FCF3E6] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#51372C]">
                <span className="h-2 w-2 rounded-full bg-[#C66B45]" />
                English · हिन्दी · தமிழ் family kitchens
              </div>

              <h1 className="font-display mt-6 text-4xl font-bold leading-[1.12] text-[#51372C] sm:text-5xl lg:text-[3.5rem]">
                Every family recipe has a story.{' '}
                <span className="italic font-medium text-[#C66B45]">Now it has a format.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#765B4E] sm:text-lg">
                Andaaz Se listens to your grandparents and loved ones describe their signature
                dishes in their own words—turning warm, unmeasured kitchen stories into clear,
                beginner-friendly digital recipes you can keep forever.
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/record"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#C66B45] px-7 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-[0_12px_26px_-8px_rgba(198,107,69,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A95432]"
                >
                  <Mic className="h-4 w-4" />
                  Preserve a Recipe
                </Link>
                <Link
                  to="/cookbook"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9BC9F] bg-[#FFFDF9] px-7 py-3.5 text-sm font-semibold text-[#51372C] transition-all duration-200 hover:bg-[#F5E3D5]/70"
                >
                  <BookOpen className="h-4 w-4 text-[#78866B]" />
                  Explore Cookbook
                </Link>
              </div>

              {/* Subtle Proof Points */}
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#765B4E]">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4 text-[#C66B45]" />
                  Record or upload voice notes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-4 w-4 text-[#78866B]" />
                  Built for multilingual Indian cooking
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-[#C66B45]" />
                  Feels like your personal cookbook
                </span>
              </div>
            </div>

            {/* Hero Imagery */}
            <div className="relative lg:col-span-6 animate-fade-rise" style={{ animationDelay: '120ms' }}>
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Soft decorative backing card */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-4 -right-4 -z-10 h-full w-full rounded-[2rem] border border-[#E8CEB8] bg-[#F5E3D5]/75"
                />

                <div className="overflow-hidden rounded-[2rem] border border-[#E8CEB8] bg-[#F5E3D5] shadow-[0_24px_50px_-18px_rgba(81,55,44,0.25)]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {!heroImgError ? (
                      <img
                        src={HERO_IMAGE}
                        alt="Traditional home-cooked Indian vegetarian thali with curries, flatbreads, chutney, and dal"
                        onError={() => setHeroImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#C66B45] to-[#51372C] p-10 text-center text-[#FFF9F0]">
                        <div>
                          <p className="font-display text-3xl font-bold">Andaaz Se</p>
                          <p className="mt-2 text-sm opacity-90">
                            Heirloom Indian recipes, preserved by voice
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Floating Heirloom Voice Card */}
                <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9]/95 p-4 shadow-[0_16px_36px_-12px_rgba(81,55,44,0.22)] backdrop-blur-sm sm:left-6 sm:right-auto sm:w-80">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C66B45] text-[#FFF9F0]">
                        <Mic className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#51372C]">Kamla Dadi's Halwa</p>
                        <p className="text-[11px] text-[#78866B]">Recorded in Hindi · 04:18</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8EDE3] px-2.5 py-0.5 text-[10px] font-semibold text-[#5F6C54]">
                      <Clock className="h-3 w-3" />
                      Saved
                    </span>
                  </div>
                  <p className="mt-2.5 border-t border-[#F5E3D5] pt-2.5 text-xs italic text-[#765B4E]">
                    "Ek mutthi kaju badam…" → <span className="not-italic font-semibold text-[#51372C]">⅓ cup chopped nuts</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#E8CEB8]/70 bg-[#FCF3E6]/75 py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C66B45]">
              How it works
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#51372C] sm:text-4xl">
              From kitchen conversation to heirloom cookbook
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#765B4E] sm:text-base">
              No typing essays or interrupting the cook with measuring spoons. Just press record
              and let the story unfold.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="group relative rounded-3xl border border-[#E8CEB8]/80 bg-[#FFFDF9] p-7 shadow-[0_10px_28px_-14px_rgba(81,55,44,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(81,55,44,0.16)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#C66B45] transition-colors group-hover:bg-[#C66B45] group-hover:text-[#FFF9F0]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-bold text-[#E8CEB8]">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="font-display mt-6 text-xl font-bold text-[#51372C]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#765B4E]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive "Andaaz" Clarification Preview */}
      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[2rem] border border-[#E8CEB8] bg-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(81,55,44,0.16)]">
            <div className="grid lg:grid-cols-12">
              <div className="border-b border-[#E8CEB8]/80 bg-[#51372C] p-7 text-[#FFF9F0] sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DF8D6B]">
                  The magic of Andaaz Se
                </p>
                <h2 className="font-display mt-3 text-2xl font-bold leading-snug sm:text-3xl">
                  Translating "thoda sa" into confident cooking
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#F5E3D5]/85">
                  Most family recipes live in gestures, pinches, and intuition. Explore how
                  spoken Hindi, Tamil, and English cues turn into beginner-friendly kitchen
                  measurements.
                </p>

                <div className="mt-7 flex flex-wrap gap-2">
                  {ANDAAZ_EXAMPLES.map((item, idx) => (
                    <button
                      key={item.lang}
                      type="button"
                      onClick={() => setActiveExampleIdx(idx)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        idx === activeExampleIdx
                          ? 'bg-[#C66B45] text-[#FFF9F0]'
                          : 'bg-[#FFF9F0]/10 text-[#F5E3D5] hover:bg-[#FFF9F0]/20'
                      }`}
                    >
                      {item.lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-7 sm:p-10 lg:col-span-7">
                <div key={example.lang} className="animate-fade-rise">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#78866B]">
                      {example.speaker} · {example.dish}
                    </span>
                    <span className="rounded-full bg-[#F5E3D5] px-3 py-1 font-semibold text-[#51372C]">
                      {example.lang} recording
                    </span>
                  </div>

                  <blockquote className="font-display mt-4 rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-5 text-lg italic leading-relaxed text-[#51372C] sm:text-xl">
                    {example.spoken}
                  </blockquote>

                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C66B45]">
                    <ArrowRight className="h-4 w-4" />
                    Clarified recipe cues
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {example.structured.map((entry) => (
                      <div
                        key={entry.label}
                        className="rounded-2xl border border-[#D4DFCA] bg-[#F3F6EF] p-4"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6C54]">
                          {entry.label}
                        </p>
                        <p className="mt-1.5 text-sm font-bold text-[#51372C]">{entry.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Family Recipes */}
      <section className="py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C66B45]">
                From family kitchens
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold text-[#51372C] sm:text-4xl">
                Featured family recipes
              </h2>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C66B45] transition hover:text-[#A95432]"
            >
              Browse all recipes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E8CEB8] bg-[#FFFDF9] py-14 text-[#765B4E]">
                <Loader2 className="h-7 w-7 animate-spin text-[#C66B45]" />
                <p className="mt-3 text-sm font-medium">Loading saved family recipes…</p>
              </div>
            ) : apiError ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-[#E5B8AC] bg-[#FDF2EE] px-6 py-12 text-center text-[#8C3D20]">
                <p className="text-sm font-medium">{apiError}</p>
                <button
                  type="button"
                  onClick={() => refreshRecipes()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B8AC] bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#51372C] hover:bg-[#F5E3D5]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : featuredRecipes.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-[#DCC2AC] bg-[#FCF3E6]/70 px-6 py-12 text-center">
                <p className="font-display text-xl font-bold text-[#51372C]">
                  Your family cookbook is ready for its first recipe
                </p>
                <p className="mt-2 text-sm text-[#765B4E]">
                  Record or upload a voice note to save your first heirloom dish.
                </p>
                <Link
                  to="/record"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-2.5 text-sm font-semibold text-[#FFF9F0] hover:bg-[#A95432]"
                >
                  <Mic className="h-4 w-4" />
                  Preserve a Recipe
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredRecipes.map((recipe) => (
                  <RecipeCard key={recipe.recipeId || recipe.id} recipe={recipe} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Preserving Family Recipes Matters */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[2rem] border border-[#E8CEB8] bg-[#F5E3D5] shadow-[0_20px_42px_-16px_rgba(81,55,44,0.2)]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  {!storyImgError ? (
                    <img
                      src={STORY_IMAGE}
                      alt="Warm array of traditional Indian whole and ground spices in kitchen bowls"
                      onError={() => setStoryImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#78866B] to-[#51372C] p-8 text-[#FFF9F0]">
                      <Heart className="h-12 w-12" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#78866B]">
                Why it matters
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold leading-tight text-[#51372C] sm:text-4xl">
                Some heirlooms are not kept in lockers. They simmer on the stove.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#765B4E]">
                Every family has a dish that tastes impossible to recreate anywhere else—the
                exact moment mustard seeds crackle, the soft sigh of steam when a lid opens,
                the warmth of a voice saying <span className="italic text-[#51372C]">"beta, bas andaaz se daal dena."</span>
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#765B4E]">
                Too often, those unwritten recipes live only in memory. Andaaz Se preserves both
                the structured recipe and the original voice story behind it—so years from now,
                anyone in your family can cook it with confidence.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-4">
                  <p className="font-display text-xl font-bold text-[#C66B45]">Voice First</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#765B4E]">
                    Designed for elders who speak naturally rather than type out recipes.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-4">
                  <p className="font-display text-xl font-bold text-[#51372C]">Beginner Ready</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#765B4E]">
                    Clarifies vague Indian measurements with clear quantities & Cooking Mode.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-4">
                  <p className="font-display text-xl font-bold text-[#78866B]">Kept Together</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#765B4E]">
                    Storyteller credit, original transcript, and family tips live side by side.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-[#51372C] px-6 py-14 text-center text-[#FFF9F0] shadow-[0_24px_48px_-18px_rgba(81,55,44,0.38)] sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C66B45]/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#78866B]/25 blur-3xl"
            />

            <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-[#DF8D6B]">
              Start your family cookbook today
            </p>
            <h2 className="font-display relative mx-auto mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
              Capture the next recipe before it becomes "I wish I had asked."
            </h2>
            <div className="relative mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                to="/record"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C66B45] px-8 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-lg transition hover:bg-[#DF8D6B] hover:text-[#3A251D]"
              >
                <Mic className="h-4 w-4" />
                Preserve a Recipe
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F5E3D5]/35 bg-[#FFF9F0]/10 px-8 py-3.5 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#FFF9F0]/20"
              >
                Explore Recipes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
