"use client";

import {
  Search,
  Users,
  Wallet,
  BookOpen,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import { globalSearch } from "@/actions/searchActions";

type SearchStudentResult = {
  id: string;
  name: string;
  rollNumber: string;
  className: string;
  status: string;
  feeSummary: {
    balance: number;
    paidAmount: number;
    totalFee: number;
  };
  attendanceSummary: {
    present: number;
    absent: number;
    late: number;
    total: number;
  };
};

type SearchNoteResult = {
  id: string;
  title: string;
  subject: string | null;
  fileUrl: string | null;
};

type SearchFeeResult = {
  id: string;
  status: string;
  student: {
    id: string;
    name: string;
  };
};

type SearchResults = {
  students: SearchStudentResult[];
  notes: SearchNoteResult[];
  fees: SearchFeeResult[];
};

export default function GlobalSearch() {

  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");

  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [results, setResults] = useState<SearchResults>({
    students: [],
    notes: [],
    fees: [],
  });

  useEffect(() => {

    let cancelled = false;
    const timer = setTimeout(async () => {

      if (!query.trim()) {

        setResults({
          students: [],
          notes: [],
          fees: [],
        });
        setError("");
        setLoading(false);

        return;

      }

      setLoading(true);
      setError("");

      try {

        const data = await globalSearch(query);

        if (!cancelled) setResults(data);

      } catch {

        if (!cancelled) {
          setResults({
            students: [],
            notes: [],
            fees: [],
          });
          setError("Search is unavailable right now. Please try again.");
        }

      } finally {

        if (!cancelled) setLoading(false);

      }

    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };

  }, [query]);

  useEffect(() => {

    function handleKey(e: KeyboardEvent) {

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {

        e.preventDefault();

        setOpen(true);
        inputRef.current?.focus();

      }

      if (e.key === "Escape") {

        setOpen(false);

      }

    }

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKey
      );

  }, []);

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !searchRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  return (

    <div ref={searchRef} className="relative w-full max-w-[420px]">

      <Search
        size={18}
        className="
          absolute
          left-4
          top-1/2
          -translate-y-1/2
          text-slate-500
        "
      />

      <input
        ref={inputRef}
        id="global-search"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) =>
          setQuery(e.target.value)
        }
        aria-label="Search students, fees, and notes"
        autoComplete="off"
        placeholder="Search students, fees, notes..."
        className="
          app-global-search-input
          h-12
          w-full
          rounded-2xl
          border
          border-slate-700
          bg-slate-900
          pl-12
          pr-4
          sm:pr-24
          text-white
          placeholder:text-slate-500
          outline-none
          transition-all
          focus:border-blue-500
        "
      />

      <span
        className="
        hidden
        sm:inline-flex
          absolute
          right-3
          top-1/2
          -translate-y-1/2
          rounded-lg
          border
          border-slate-700
          bg-slate-800
          px-2
          py-1
          text-xs
          text-slate-400
        "
      >
        Ctrl K
      </span>

      {open && (

        <div
          id="global-search-results"
          role="region"
          aria-label="Search results"
          className="
            app-global-search-popover
            absolute
            mt-3
            w-full
            overflow-hidden
            rounded-2xl
            border
            border-slate-700
            bg-slate-900
            shadow-2xl
            z-50
          "
        >

          {loading && (

            <div className="p-4 text-slate-400">

              Searching...

            </div>

          )}

          {!loading && error && (
            <div role="alert" className="p-4 text-sm text-rose-400">
              {error}
            </div>
          )}

          {!loading && !error && (

            <>

              {results.students.length > 0 && (

                <>

                  <div className="px-4 py-2 text-xs text-slate-500">

                    STUDENTS

                  </div>

                  {results.students.map((student: SearchStudentResult) => (

                    <div
                      key={student.id}
                      className="
                        flex
                        w-full
                        flex-col
                        items-start
                        gap-3
                        border-b
                        border-slate-800
                        p-4
                        text-left
                        hover:bg-slate-800/70
                      "
                    >

                      <div
                        onClick={() => {
                          router.push(`/students?studentId=${student.id}&view=student`);
                          setOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-start justify-between gap-3"
                      >

                        <div className="flex items-center gap-3">

                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">

                            <Users size={18} />

                          </div>

                          <div>

                            <p className="font-semibold text-white">

                              {student.name}

                            </p>

                            <p className="text-xs text-slate-400">

                              {student.rollNumber} • {student.className}

                            </p>

                          </div>

                        </div>

                        <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">

                          {student.status}

                        </span>

                      </div>

                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            router.push(`/students?studentId=${student.id}&view=student`);
                            setOpen(false);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white hover:border-blue-500"
                        >
                          Student Data
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            router.push(`/fees?studentId=${student.id}`);
                            setOpen(false);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white hover:border-yellow-500"
                        >
                          Fees
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            router.push(`/attendance?studentId=${student.id}`);
                            setOpen(false);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white hover:border-cyan-500"
                        >
                          Attendance
                        </button>

                      </div>

                    </div>

                  ))}

                </>

              )}

              {results.notes.length > 0 && (

                <>

                  <div className="px-4 py-2 text-xs text-slate-500">

                    NOTES

                  </div>

                  {results.notes.map((note: SearchNoteResult) => (
                    <div
                      key={note.id}
                      className="
                        flex
                        items-center
                        gap-3
                        p-4
                        border-b
                        border-slate-800
                      "
                    >
                      <BookOpen
                        className="text-green-400"
                        size={18}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-white">{note.title}</p>
                        <p className="text-xs text-slate-400">
                          {note.subject || "Unassigned subject"}
                        </p>
                      </div>
                      {note.fileUrl ? (
                        <a
                          href={note.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpen(false)}
                          className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white hover:border-green-500"
                        >
                          Open file
                        </a>
                      ) : (
                        <span className="shrink-0 text-xs text-slate-500">
                          No file
                        </span>
                      )}
                    </div>
                  ))}

                </>

              )}

              {results.fees.length > 0 && (

                <>

                  <div className="px-4 py-2 text-xs text-slate-500">

                    FEES

                  </div>

                  {results.fees.map((fee: SearchFeeResult) => (

                    <button
                      key={fee.id}
                      onClick={() => {

                        router.push(`/fees?studentId=${fee.student.id}`);

                        setOpen(false);

                      }}
                      className="
                        flex
                        w-full
                        items-center
                        gap-3
                        p-4
                        hover:bg-slate-800
                      "
                    >

                      <Wallet
                        className="text-yellow-400"
                        size={18}
                      />

                      <div className="text-left">

                        <p className="text-white">

                          {fee.student.name}

                        </p>

                        <p className="text-xs text-slate-400">

                          {fee.status}

                        </p>

                      </div>

                    </button>

                  ))}

                </>

              )}

              {!results.students.length &&
               !results.notes.length &&
               !results.fees.length &&
               query.trim() && (

                <div className="p-5 text-slate-500">

                  No results found.

                </div>

              )}

            </>

          )}

        </div>

      )}

    </div>

  );

}