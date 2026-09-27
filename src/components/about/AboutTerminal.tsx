import React from "react";
import { Button, Row, Tag } from "@once-ui-system/core";
import { about, person, social } from "@/resources";
import styles from "./AboutTerminal.module.scss";

// One running counter drives the CSS reveal/typewriter stagger. Each line or
// block gets the next index; the SCSS turns it into an animation-delay.
function makeStepper() {
  let i = 0;
  return () => i++;
}

const rankLine = "Top 5 · HackTheBox Tunisia · 70+ machines solved";

export function AboutTerminal() {
  const step = makeStepper();
  const revealStyle = () => ({ "--i": String(step()) }) as React.CSSProperties;
  const cmdStyle = (cmd: string) =>
    ({ "--i": String(step()), "--n": String(cmd.length) }) as React.CSSProperties;

  const lastLogin = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const langShort = (person.languages ?? [])
    .map((l) => l.slice(0, 2).toUpperCase())
    .join(" · ");

  const essentialSocial = social.filter((s) => s.essential && s.link);

  return (
    <div className={styles.terminal}>
      <div className="terminal-chrome-bar">
        <span className="terminal-chrome-label">
          <strong>▍</strong> Personnel record — session transcript
        </span>
        <span className="terminal-chrome-label">guest@m0rgxn: ~ — zsh</span>
      </div>

      <div className={styles.body}>
        {/* banner */}
        <div className={styles.reveal} style={revealStyle()}>
          <div className={styles.banner}>{person.name}</div>
        </div>

        {/* boot sequence */}
        <div className={styles.reveal} style={revealStyle()}>
          <span className={styles.accent}>[boot]</span> bringing up m0rgxn.sec …
        </div>
        <div className={styles.reveal} style={revealStyle()}>
          <span className={styles.ok}>[ ok ]</span> loaded recon + exploitation modules
        </div>
        <div className={styles.reveal} style={revealStyle()}>
          <span className={styles.ok}>[ ok ]</span> mounted /htb <span className={styles.dim}>rank: top 5 · Tunisia</span>
        </div>
        <div className={styles.reveal} style={revealStyle()}>
          <span className={styles.dim}>guest login: authenticated</span> — last login: {lastLogin}
        </div>

        <hr className={`${styles.rule} ${styles.reveal}`} style={revealStyle()} />

        {/* whoami */}
        <div className={styles.block} id={about.intro.title}>
          <div className={styles.promptLine}>
            <span className={styles.prompt}>guest@m0rgxn:~$</span>
            <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("whoami")}>
              whoami
            </span>
          </div>
          <div className={`${styles.output} ${styles.reveal}`} style={revealStyle()}>
            <div className={styles.idcard}>
              {about.avatar.display && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.avatar} src={person.avatar} alt={person.name} />
              )}
              <div>
                <div className={styles.kv}>
                  <span className={styles.key}>role</span>
                  <span className={styles.val}>{person.role}</span>
                </div>
                <div className={styles.kv}>
                  <span className={styles.key}>rank</span>
                  <span className={styles.val}>{rankLine}</span>
                </div>
                <div className={styles.kv}>
                  <span className={styles.key}>loc</span>
                  <span className={styles.val}>{person.location}</span>
                </div>
                {langShort && (
                  <div className={styles.kv}>
                    <span className={styles.key}>langs</span>
                    <span className={styles.val}>{langShort}</span>
                  </div>
                )}
                <div className={styles.kv}>
                  <span className={styles.key}>status</span>
                  <span className={styles.statusRow}>
                    <span className="status-dot" />
                    <span className="hud-tag" style={{ color: "var(--signal)" }}>
                      ACTIVE
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* cat profile.txt */}
        {about.intro.display && (
          <div className={styles.block}>
            <div className={styles.promptLine}>
              <span className={styles.prompt}>guest@m0rgxn:~$</span>
              <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("cat profile.txt")}>
                cat profile.txt
              </span>
            </div>
            <div className={`${styles.output} ${styles.quote} ${styles.reveal}`} style={revealStyle()}>
              {about.intro.description}
            </div>
          </div>
        )}

        {/* ls -la ~/education */}
        {about.studies.display && (
          <div className={styles.block} id={about.studies.title}>
            <div className={styles.promptLine}>
              <span className={styles.prompt}>guest@m0rgxn:~$</span>
              <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("ls -la ~/education")}>
                ls -la ~/education
              </span>
            </div>
            <div className={`${styles.output} ${styles.reveal}`} style={revealStyle()}>
              {about.studies.institutions.map((inst, idx) => (
                <div className={styles.fileRow} key={`${inst.name}-${idx}`}>
                  <div>
                    <span className={styles.perm}>drwxr-xr-x</span>
                    <span className={styles.fileName}>{inst.name}</span>
                  </div>
                  <div className={styles.fileDesc}>{inst.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ./skills --list */}
        {about.technical.display && (
          <div className={styles.block} id={about.technical.title}>
            <div className={styles.promptLine}>
              <span className={styles.prompt}>guest@m0rgxn:~$</span>
              <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("./skills --list")}>
                ./skills --list
              </span>
            </div>
            <div className={`${styles.output} ${styles.reveal}`} style={revealStyle()}>
              {about.technical.skills.map((skill, idx) => (
                <div className={styles.skill} key={`${skill.title}-${idx}`}>
                  <div>
                    <span className={styles.marker}>▸</span>
                    <span className={styles.skillTitle}>{skill.title}</span>
                  </div>
                  <div className={styles.skillDesc}>{skill.description}</div>
                  {skill.tags && skill.tags.length > 0 && (
                    <Row wrap gap="8" className={styles.tags}>
                      {skill.tags.map((tag, tagIdx) => (
                        <Tag
                          key={`${skill.title}-${tagIdx}`}
                          size="m"
                          prefixIcon={tag.icon}
                          className="dossier-tag"
                        >
                          {tag.name}
                        </Tag>
                      ))}
                    </Row>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ls contact/ */}
        {essentialSocial.length > 0 && (
          <div className={styles.block}>
            <div className={styles.promptLine}>
              <span className={styles.prompt}>guest@m0rgxn:~$</span>
              <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("ls contact/")}>
                ls contact/
              </span>
            </div>
            <div className={`${styles.output} ${styles.reveal}`} style={revealStyle()}>
              <Row wrap gap="8" className={styles.contact} data-border="rounded">
                {essentialSocial.map((item) => (
                  <Button
                    key={item.name}
                    href={item.link}
                    prefixIcon={item.icon}
                    label={item.name}
                    size="s"
                    weight="default"
                    variant="secondary"
                  />
                ))}
              </Row>
            </div>
          </div>
        )}

        {/* cat cv.pdf */}
        <div className={styles.block}>
          <div className={styles.promptLine}>
            <span className={styles.prompt}>guest@m0rgxn:~$</span>
            <span className={`${styles.cmd} ${styles.type}`} style={cmdStyle("cat cv.pdf")}>
              cat cv.pdf
            </span>
          </div>
          <div className={`${styles.output} ${styles.contact} ${styles.reveal}`} style={revealStyle()}>
            <Row data-border="rounded">
              <Button
                href="/files/marouan-ben-hmed-cv.pdf"
                prefixIcon="document"
                label="download cv.pdf"
                size="s"
                weight="default"
                variant="secondary"
              />
            </Row>
          </div>
        </div>

        {/* live prompt */}
        <div className={`${styles.promptLine} ${styles.endPrompt} ${styles.reveal}`} style={revealStyle()}>
          <span className={styles.prompt}>guest@m0rgxn:~$</span>
          <span className="cursor-blink" />
        </div>
        <div className={`${styles.eof} ${styles.reveal}`} style={revealStyle()}>
          [EOF]
        </div>
      </div>
    </div>
  );
}
