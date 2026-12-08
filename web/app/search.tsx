"use client";

import { useState } from "react";
import styles from "./page.module.css";

import { createClient } from "@/utils/supabase/client";

export default function Search() {
  const [term, setTerm] = useState("");
  const [result, setResult] = useState<string | null>(null);

  async function searchData(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient(); // Create a Supabase client instance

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
        const startsAt = new Date(occurrence.starts_at).toLocaleString();
        setResult(
          `Next occurrence: ${startsAt} at ${occurrence.location} (${occurrence.meal}, ${occurrence.station})`
        );
      } else { 
        setResult("No upcoming occurrences found.");
      }
    
  }

  return (
    <form onSubmit={searchData}>
      <h1>
        When will chase serve{" "}
        <span className={styles.nowrap}>
          <input
            className={styles.input}
            type="text"
            placeholder="chicken nuggets"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          ?
        </span>
      </h1>
      <button type="submit">Search</button>
      <p aria-live="polite">{result}</p>
    </form>
  );
}
