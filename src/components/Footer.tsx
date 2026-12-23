import { home, person, social } from "@/resources";
import styles from "./Footer.module.scss";

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.blood}>
        <div className={styles.inner}>
          <p className={`pixel ${styles.signoff}`}>{home.signoff}</p>
          <ul className={`pixel ${styles.social}`}>
            {social
              .filter((item) => item.link)
              .map((item) => (
                <li key={item.name}>
                  <a href={item.link}>{item.name}</a>
                </li>
              ))}
          </ul>
          <p className={styles.small}>
            © {new Date().getFullYear()} {person.name}
            {/* Usage of this template requires attribution. Please don't remove the link to Once UI unless you have a Pro license. */}
            {" / "}Built with <a href="https://once-ui.com/products/magic-portfolio">Once UI</a>
          </p>
        </div>
      </div>
    </footer>
  );
};
