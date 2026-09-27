import { IconButton, SmartLink } from "@once-ui-system/core";
import { person, social } from "@/resources";
import styles from "./Footer.module.scss";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.eof}>
          End of file <span className={styles.slash}>—</span> {person.name}
        </p>
        <div className={styles.row}>
          <span className="dossier-label">
            © {currentYear} {person.name}
            {/* Usage of this template requires attribution. Please don't remove the link to Once UI unless you have a Pro license. */}
            {" / "}Built with <SmartLink href="https://once-ui.com/products/magic-portfolio">Once UI</SmartLink>
          </span>
          <div className={styles.social}>
            {social.map(
              (item) =>
                item.link && (
                  <IconButton
                    key={item.name}
                    href={item.link}
                    icon={item.icon}
                    tooltip={item.name}
                    size="s"
                    variant="ghost"
                  />
                ),
            )}
          </div>
        </div>
      </div>
      <div className={styles.mobileSpacer} />
    </footer>
  );
};
