"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import Typewriter from "./components/typewriter";

import { createClient } from "@/utils/supabase/client";

const placeholderOptions = ["chicken nuggets", "pizza", "leg of lamb"];

export default function Search() {
  const [term, setTerm] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [matchedItem, setMatchedItem] = useState<string | null>(null);
  const [placeholderText, setPlaceholderText] = useState(placeholderOptions[0]);

  async function searchData(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();

    const { data, error } = await supabase
      .from("occurrences")
      .select("starts_at, meal, station, location, items!inner(name)")
      .ilike("items.name", `%${term.trim()}%`)
      .gt("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(1);

    if (error) {
      console.error("Error fetching data:", error);
      setResult("An error occurred while searching. ");
      return;
    }

    if (data && data.length > 0) {
      const occurrence = data[0];
      const relatedItems = Array.isArray(occurrence.items)
        ? occurrence.items
        : [occurrence.items];
      const searchTerm = term.trim().toLocaleLowerCase();
      const matchedItem = relatedItems.find(
        (item) =>
          typeof item?.name === "string" &&
          item.name.toLocaleLowerCase().includes(searchTerm),
      )?.name;

      if (!matchedItem) {
        setResult("A serving was found, but its matched item name was not returned.");
        return;
      }
      setMatchedItem(matchedItem);

      const meal = occurrence.meal ?? "meal not specified";
      const today = new Date();
      let prefix = "";

      if (today.toDateString() === new Date(occurrence.starts_at).toDateString()) {
        prefix = "Today";
      } else {
        today.setDate(today.getDate() + 1);
        if (today.toDateString() === new Date(occurrence.starts_at).toDateString()) {
            prefix = "Tomorrow";
            }
      }


      if (prefix != "" ) {
        setResult(
          prefix +
          " at " +
          new Date(occurrence.starts_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }) 
        );
        setMatchedItem(`Matched "${matchedItem}"`);
      } else {
        const startsAt = new Date(occurrence.starts_at).toLocaleString(
          "en-US",
          {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          },
        );

        setResult(
          `Next occurrence: ${startsAt}`,
        );

        setMatchedItem(`Matched "${matchedItem}"`);
      }
    } else {
      setResult("No upcoming occurrences found.");
      setMatchedItem(null);
    }
  }

  // Select a placeholder and iterate through the options every 3 seconds.
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % placeholderOptions.length;
      setPlaceholderText(placeholderOptions[index]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <form onSubmit={searchData}>
      <h1>
        When will Chase serve{" "}
        <span className={styles.nowrap}>
          <Typewriter
            className={styles.input}
            type="text"
            text={placeholderText}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Food to search for"
          />

          <button
            type="submit"
            className={styles.go}
            aria-label="Search"
            disabled={!term.trim()}
          >
            <svg
              viewBox="0 0 24 24"
              width="55%"
              height="55%"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </span>
      </h1>

      <h2 aria-live="polite">{result}</h2>
      <p className={styles.p} aria-live="polite">
        {matchedItem}
      </p>
    </form>
  );
}
