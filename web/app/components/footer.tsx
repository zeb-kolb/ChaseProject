import Link from "next/link";
import styles from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
       View on{" "}
        <Link href="https://github.com/zeb-kolb/ChaseProject" target="_blank" rel="noopener noreferrer">
          GitHub
        </Link>
      </p>
    </footer>
  );
}
