"use client";
import SchoolGlanceBento from "./SchoolGlanceBento";

export default function SchoolGlanceThemes(props) {
  return (
    <>
      {["emerald", "midnight", "rose"].map((t) => (
        <SchoolGlanceBento key={t} theme={t} {...props} />
      ))}
    </>
  );
}