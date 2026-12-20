import { Link } from 'react-router-dom';
import { Heart, Mic, BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#E8CEB8]/80 bg-[#FCF3E6]/90 text-[#51372C]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-7">
            <Link to="/" className="inline-block">
              <span className="font-display text-2xl font-bold tracking-tight text-[#51372C]">
                Andaaz <span className="italic font-medium text-[#C66B45]">Se</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#765B4E]">
              Every family recipe has a story. Now it has a format. Turn spoken kitchen wisdom
              in English, Hindi, and Tamil into warm, structured heirloom recipes your family
              can cook for generations.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/record"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C66B45] px-4 py-2 text-xs font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
              >
                <Mic className="h-3.5 w-3.5" />
                Preserve a Recipe
              </Link>
              <Link
                to="/cookbook"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFF9F0] px-4 py-2 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#78866B]" />
                My Cookbook
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-5">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#78866B]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#765B4E]">
              <li>
                <Link to="/" className="transition hover:text-[#C66B45]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition hover:text-[#C66B45]">
                  Explore Recipes
                </Link>
              </li>
              <li>
                <Link to="/record" className="transition hover:text-[#C66B45]">
                  Record a Recipe
                </Link>
              </li>
              <li>
                <Link to="/cookbook" className="transition hover:text-[#C66B45]">
                  My Cookbook
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-end gap-3 border-t border-[#E8CEB8]/70 pt-6 text-xs text-[#765B4E] sm:flex-row">
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 fill-[#C66B45] text-[#C66B45]" /> for home kitchens
          </p>
        </div>
      </div>
    </footer>
  );
}
