import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';

export function CategoryGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {CATEGORIES.map((category, index) => (
        <Link
          key={category.slug}
          href={`/catalogo?categoria=${category.slug}`}
          className="group bg-white border border-slate-200 hover:border-[#104F91] rounded-sm p-4 flex sm:flex-col items-center sm:items-stretch justify-between gap-4 transition-all duration-200 hover:shadow-[0_6px_18px_rgba(8,38,77,0.06)]"
        >
          <div className="flex sm:flex-col items-center sm:items-stretch gap-3.5 flex-1 min-w-0">
            <div className="relative w-16 h-16 sm:w-full sm:aspect-[4/3] bg-[#F7F9FC] border border-slate-100 rounded-sm overflow-hidden shrink-0">
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 64px, (max-width: 1024px) 50vw, 20vw"
                className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                0{index + 1}
              </span>
              <h3 className="font-heading text-sm sm:text-base font-bold text-[#08264D] group-hover:text-[#104F91] leading-snug transition-colors">
                {category.name}
              </h3>
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed hidden sm:block">
                {category.description}
              </p>
            </div>
          </div>

          <div className="sm:pt-2 sm:border-t sm:border-slate-100 flex items-center justify-between text-xs font-semibold text-[#104F91] shrink-0">
            <span className="hidden sm:inline">Explorar línea</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}

