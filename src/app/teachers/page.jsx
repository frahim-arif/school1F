"use client";

import Link from "next/link";
import {
  GraduationCap,
  Users,
  BookOpen,
  Award,
  HeartHandshake,
  ArrowRight,
  Mail,
  Phone,
  School,
  Star,
} from "lucide-react";

const departments = [
  {
    icon: BookOpen,
    title: "Academic Excellence",
    description:
      "Our teaching approach focuses on building strong concepts and developing a genuine interest in learning.",
  },
  {
    icon: HeartHandshake,
    title: "Student Support",
    description:
      "We encourage a friendly and supportive environment where every student receives guidance and attention.",
  },
  {
    icon: Award,
    title: "Values & Character",
    description:
      "We aim to develop discipline, confidence, good manners and responsibility alongside academic knowledge.",
  },
];

const qualities = [
  "Student-focused teaching",
  "Concept-based learning",
  "Individual attention",
  "Discipline and moral values",
  "Continuous learning and improvement",
  "Positive classroom environment",
];

export default function TeachersPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
              <GraduationCap size={17} />
              Adarsha Markaz Academy
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Meet Our
              <span className="block text-emerald-300">
                Teaching Faculty
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/85 sm:text-lg">
              Behind every successful student is a dedicated teacher.
              At Adarsha Markaz Academy, we believe in inspiring young
              minds through knowledge, guidance, discipline and care.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#our-faculty"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50"
              >
                Explore Our Faculty
                <ArrowRight size={18} />
              </a>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Contact School
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Our Educators
          </p>

          <h2 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            Guiding Students Towards a Brighter Future
          </h2>

          <p className="mt-6 leading-8 text-slate-600">
            At Adarsha Markaz Academy, we understand that teachers play
            an important role in shaping the future of every child.
            Our educational environment encourages curiosity,
            creativity, confidence and lifelong learning.
          </p>

          <p className="mt-4 leading-8 text-slate-600">
            We strive to provide students with meaningful learning
            experiences and guidance that help them grow academically,
            socially and morally.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <School className="mb-3 text-emerald-700" size={27} />
              <h3 className="font-bold text-slate-900">Since 2014</h3>
              <p className="mt-1 text-sm text-slate-600">
                A journey of education
              </p>
            </div>

            <div className="rounded-2xl border border-teal-100 bg-teal-50 p-5">
              <Users className="mb-3 text-teal-700" size={27} />
              <h3 className="font-bold text-slate-900">Nursery to XII</h3>
              <p className="mt-1 text-sm text-slate-600">
                Learning at every stage
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-emerald-100 to-teal-100 blur-sm" />
          <div className="relative flex min-h-[340px] flex-col items-center justify-center rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-8 text-center shadow-xl sm:min-h-[420px]">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-800 text-white shadow-lg">
              <GraduationCap size={52} />
            </div>
            <h3 className="text-2xl font-extrabold text-emerald-950">
              Educating with Purpose
            </h3>
            <p className="mt-4 max-w-sm leading-7 text-slate-600">
              Knowledge builds understanding. Good guidance builds
              character. Together, they help shape a better tomorrow.
            </p>
            <div className="mt-7 flex gap-1 text-amber-500">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={19} fill="currentColor" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Faculty Section */}
      <section id="our-faculty" className="scroll-mt-20 bg-slate-50 px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
              Our Team
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Our Teaching Faculty
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Dedicated educators committed to helping every student
              discover their potential.
            </p>
          </div>

          <div className="mx-auto max-w-3xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
              <Users size={38} />
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              Meet Our Educators
            </h3>

            <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-600">
              We are preparing our faculty profiles. Individual teacher
              names, photographs, qualifications and subject details
              will be published here.
            </p>

            <p className="mt-5 text-sm font-medium text-emerald-700">
              Thank you for your interest in our teaching team.
            </p>
          </div>
        </div>
      </section>

      {/* Teaching Approach */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Our Commitment
          </p>
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            What Makes Our Teaching Special?
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {departments.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-800 group-hover:text-white">
                  <Icon size={28} />
                </div>

                <span className="text-xs font-bold tracking-widest text-emerald-700">
                  0{index + 1}
                </span>

                <h3 className="mt-2 text-xl font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Qualities */}
      <section className="bg-emerald-950 px-5 py-16 text-white sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">
              Our Teaching Philosophy
            </p>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              Building Knowledge, Confidence and Character
            </h2>
            <p className="mt-5 leading-8 text-emerald-50/80">
              We believe education is not only about textbooks and
              examinations. It is also about developing responsible,
              confident and compassionate individuals.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {qualities.map((quality) => (
              <div
                key={quality}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                  <Award size={16} />
                </div>
                <span className="text-sm font-medium text-emerald-50">
                  {quality}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-700 px-7 py-12 text-center text-white shadow-xl sm:px-12">
          <GraduationCap className="mx-auto mb-5" size={42} />

          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Become a Part of Our Learning Community
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-emerald-50/90">
            Want to know more about Adarsha Markaz Academy, our
            educational approach or admission process? Get in touch
            with us.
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
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}