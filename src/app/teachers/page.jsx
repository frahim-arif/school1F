
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  BookOpen,
  Award,
  School,
  ArrowRight,
  UserRound,
  BriefcaseBusiness,
  RefreshCw,
  AlertCircle,
  Search,
  X,
} from "lucide-react";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://school1b.onrender.com/api"
).replace(/\/+$/, "");

const API_ORIGIN = API_BASE.replace(/\/api$/i, "");

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getPhotoUrl = (photo) => {
  if (!photo || typeof photo !== "string") return "";

  const value = photo.trim();

  if (!value) return "";

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${API_ORIGIN}${value}`;
  }

  return `${API_ORIGIN}/uploads/teachers/${value}`;
};

const getInitials = (name = "") => {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

const getRelationNames = (items) => {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (typeof item === "string") return item;
      return item?.name || "";
    })
    .filter(Boolean);
};

// ==========================================
// TEACHER CARD
// ==========================================

function TeacherCard({ teacher }) {
  const [imageError, setImageError] = useState(false);

  const name = teacher?.name || "Teacher";
  const photoUrl = getPhotoUrl(teacher?.photo);

  const classes = getRelationNames(teacher?.classIds);
  const subjects = getRelationNames(teacher?.subjectIds);

  const experience = Math.max(0, Number(teacher?.experience) || 0);

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl">

      {/* PHOTO */}
      <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100">

        {photoUrl && !imageError ? (
          <img
            src={photoUrl}
            alt={`${name} - Teaching Faculty`}
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-emerald-800 text-4xl font-bold text-white shadow-lg">
            {getInitials(name) || <UserRound size={42} />}
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
          Faculty Member
        </div>
      </div>

      {/* DETAILS */}
      <div className="p-6">

        <h3 className="text-xl font-bold text-slate-900">
          {name}
        </h3>

        <p className="mt-1 text-sm font-medium text-emerald-700">
          {teacher?.departmentId?.name || "Teaching Faculty"}
        </p>

        {teacher?.qualification && (
          <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
            <GraduationCap
              size={18}
              className="mt-0.5 shrink-0 text-emerald-700"
            />
            <span>{teacher.qualification}</span>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
          <BriefcaseBusiness
            size={17}
            className="shrink-0 text-emerald-700"
          />

          <span>
            {experience} {experience === 1 ? "Year" : "Years"} Experience
          </span>
        </div>

        {/* SUBJECTS */}
        {subjects.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">

            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Subjects
            </p>

            <div className="flex flex-wrap gap-2">
              {subjects.map((subject, index) => (
                <span
                  key={`${subject}-${index}`}
                  className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800"
                >
                  {subject}
                </span>
              ))}
            </div>

          </div>
        )}

        {/* CLASSES */}
        {classes.length > 0 && (
          <div className="mt-4">

            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Assigned Classes
            </p>

            <p className="text-sm leading-6 text-slate-600">
              {classes.join(", ")}
            </p>

          </div>
        )}

      </div>
    </article>
  );
}

// ==========================================
// LOADING CARD
// ==========================================

function TeacherSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className="h-64 bg-slate-200" />

      <div className="space-y-3 p-6">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-3/4 rounded bg-slate-100" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // ========================================
  // FETCH TEACHERS
  // ========================================

  const fetchTeachers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const apiUrl = `${API_BASE}/teachers`;

      const response = await fetch(apiUrl, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const contentType = response.headers.get("content-type") || "";
      const responseText = await response.text();

      if (!contentType.toLowerCase().includes("application/json")) {
        console.error("Non-JSON Teachers API Response:", responseText);

        throw new Error(
          `Server returned an invalid response. HTTP Status: ${response.status}`
        );
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned invalid JSON.");
      }

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Unable to load teachers. HTTP ${response.status}`
        );
      }

      setTeachers(
        Array.isArray(data.teachers) ? data.teachers : []
      );

    } catch (err) {
      console.error("Teachers API Error:", err);

      setError(
        err.message || "Something went wrong while loading teachers."
      );

      setTeachers([]);

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  // ========================================
  // SEARCH FILTER
  // ========================================

  const filteredTeachers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return teachers;

    return teachers.filter((teacher) => {
      const department = teacher?.departmentId?.name || "";

      const subjects = getRelationNames(
        teacher?.subjectIds
      ).join(" ");

      const classes = getRelationNames(
        teacher?.classIds
      ).join(" ");

      const searchableText = [
        teacher?.name,
        teacher?.qualification,
        department,
        subjects,
        classes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(searchText);
    });
  }, [teachers, search]);

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="min-h-screen bg-white text-slate-800">

      {/* HERO SECTION */}

      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800">

        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">

          <div className="max-w-3xl">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
              <GraduationCap size={18} />
              Adarsha Markaz Academy
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Meet Our
              <span className="block text-emerald-300">
                Teaching Faculty
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/85 sm:text-lg">
              Our teachers are dedicated to nurturing young minds,
              inspiring curiosity and guiding students towards a
              brighter and more successful future.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <a
                href="#faculty"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-900 shadow-lg transition hover:bg-emerald-50"
              >
                Meet Our Teachers
                <ArrowRight size={18} />
              </a>

              <Link
                href="/contact"
                className="rounded-xl border border-white/30 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Contact School
              </Link>

            </div>

          </div>
        </div>
      </section>

      {/* INTRODUCTION */}

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          <div>

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
              Our Educators
            </p>

            <h2 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              Guiding Students Towards Excellence
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              At Adarsha Markaz Academy, we believe that teachers
              play an important role in shaping the future of every
              student. Our teaching approach encourages knowledge,
              discipline, creativity and confidence.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              We strive to create a positive learning environment
              where every student gets the opportunity to grow
              academically and personally.
            </p>

          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
              <Users size={30} className="mb-4 text-emerald-800" />

              <p className="text-3xl font-extrabold text-emerald-950">
                {teachers.length}
              </p>

              <p className="mt-1 text-sm font-medium text-slate-600">
                Active Teachers
              </p>
            </div>

            <div className="rounded-2xl border border-teal-100 bg-teal-50 p-6">
              <School size={30} className="mb-4 text-teal-800" />

              <p className="text-3xl font-extrabold text-teal-950">
                2014
              </p>

              <p className="mt-1 text-sm font-medium text-slate-600">
                Established
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-slate-100 bg-slate-50 p-6">

              <div className="flex items-center gap-4">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-sm">
                  <BookOpen size={28} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Quality Education
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    Nursery to Class XII
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FACULTY SECTION */}

      <section
        id="faculty"
        className="scroll-mt-20 bg-slate-50 px-5 py-16 sm:px-8 lg:py-20"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
                Meet Our Team
              </p>

              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Our Teaching Faculty
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-slate-600">
                Meet the educators who help our students learn,
                grow and achieve their goals.
              </p>

            </div>

            {/* SEARCH */}

            <div className="relative w-full md:max-w-xs">

              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teachers..."
                aria-label="Search teachers"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}

            </div>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <TeacherSkeleton key={item} />
              ))}
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

              <AlertCircle
                className="mx-auto mb-3 text-red-600"
                size={35}
              />

              <h3 className="font-bold text-red-900">
                Unable to Load Teachers
              </h3>

              <p className="mt-2 text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchTeachers}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800"
              >
                <RefreshCw size={16} />
                Try Again
              </button>

            </div>
          )}

          {/* EMPTY / NO RESULTS */}

          {!loading && !error && filteredTeachers.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                {search ? <Search size={30} /> : <Users size={30} />}
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {search
                  ? "No Matching Teachers"
                  : "Teachers Coming Soon"}
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
                {search
                  ? "No teachers matched your search. Try another name, subject or department."
                  : "Our teaching faculty profiles will appear here once they are added to the school system."}
              </p>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-5 font-semibold text-emerald-700 hover:underline"
                >
                  Clear Search
                </button>
              )}

            </div>
          )}

          {/* TEACHER CARDS */}

          {!loading && !error && filteredTeachers.length > 0 && (
            <>

              <p className="mb-5 text-sm text-slate-500">
                Showing{" "}
                <strong className="text-slate-800">
                  {filteredTeachers.length}
                </strong>{" "}
                {filteredTeachers.length === 1 ? "teacher" : "teachers"}
              </p>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {filteredTeachers.map((teacher, index) => (
                  <TeacherCard
                    key={teacher._id || `${teacher.name}-${index}`}
                    teacher={teacher}
                  />
                ))}

              </div>

            </>
          )}

        </div>
      </section>

      {/* TEACHING PHILOSOPHY */}

      <section className="bg-emerald-950 px-5 py-16 text-white sm:px-8 lg:py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-3xl text-center">

            <Award
              size={42}
              className="mx-auto mb-5 text-emerald-300"
            />

            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Education Beyond the Classroom
            </h2>

            <p className="mt-5 leading-8 text-emerald-50/80">
              We believe education is not just about textbooks and
              examinations. It is also about developing good character,
              confidence, discipline and responsibility.
            </p>

          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}

      <section className="px-5 py-16 sm:px-8">

        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-700 px-7 py-12 text-center text-white shadow-xl sm:px-12">

          <GraduationCap
            className="mx-auto mb-5"
            size={42}
          />

          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Be a Part of Our Learning Community
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-emerald-50/90">
            Discover the learning opportunities at Adarsha Markaz
            Academy. We look forward to welcoming you.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">

            <Link
              href="/online-admission"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Apply for Admission
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/contact"
              className="rounded-xl border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Contact Us
            </Link>

          </div>

        </div>
      </section>

    </main>
  );
}
