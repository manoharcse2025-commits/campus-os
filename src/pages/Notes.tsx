import { ArrowRight, BookMarked, Library as LibraryIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui/Card'

export default function Notes() {
  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Notes & PYQs"
        subtitle="Choose where you want to study from — your uploads or the shared campus library."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Link to="/app/resources" className="group block">
          <Card className="relative h-full overflow-hidden border-blue-100 transition group-hover:border-campus-blue/40 group-hover:shadow-soft dark:border-navy-600">
            <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-blue-400/15 blur-2xl transition group-hover:bg-blue-400/25" />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-gradient text-white shadow-soft">
              <BookMarked className="h-7 w-7" />
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold text-navy-900 dark:text-white">
              My Resources
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Upload, organise, and revise from your personal notes, PYQs, and study materials.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-campus-blue">
              Open My Resources
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Card>
        </Link>

        <Link to="/app/library" className="group block">
          <Card className="relative h-full overflow-hidden border-indigo-100 transition group-hover:border-campus-indigo/40 group-hover:shadow-soft dark:border-navy-600">
            <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-indigo-400/15 blur-2xl transition group-hover:bg-indigo-400/25" />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-soft">
              <LibraryIcon className="h-7 w-7" />
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold text-navy-900 dark:text-white">
              Common Library
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Browse curated notes and previous year questions by year, semester, branch, and subject.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-campus-indigo">
              Browse Library
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Card>
        </Link>
      </div>
    </div>
  )
}
