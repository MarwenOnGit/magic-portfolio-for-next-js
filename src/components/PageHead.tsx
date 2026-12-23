import styles from "./PageHead.module.scss";

export function PageHead({ title, intro }: { title: string; intro: string }) {
  return (
    <header className={styles.head}>
      <h1>{title}</h1>
      <p>{intro}</p>
    </header>
  );
}
