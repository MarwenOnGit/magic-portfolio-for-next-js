// scripts/convert-htb-notes.js
const fs = require('fs');
const path = require('path');

const notesDir = path.join(__dirname, 'HTB_Academy_Notes');
const outputDir = path.join(__dirname, 'src/app/work/projects');

// Map of note files to metadata
const notes = [
  {
    file: 'FUFF Cheat Sheet 2728a66c5dff80f19a79e4d797cc60ad.md',
    slug: 'htb-fuff-fuzzing',
    title: 'FUFF Fuzzing Techniques',
    summary: 'Web fuzzing cheat sheet covering directory, page, subdomain, and parameter fuzzing with FUFF'
  },
  {
    file: 'File Inclusion.md',
    slug: 'htb-file-inclusion',
    title: 'File Inclusion Vulnerabilities',
    summary: 'Comprehensive guide to understanding and exploiting local and remote file inclusion vulnerabilities'
  },
  {
    file: 'Linux Internals.md',
    slug: 'htb-linux-internals',
    title: 'Linux Internals & Process Management',
    summary: 'Deep dive into Linux kernel internals, services, and process management techniques'
  },
  {
    file: 'File Transfer/File Transfers.md',
    slug: 'htb-file-transfers',
    title: 'Secure File Transfer Methods',
    summary: 'Various methods for transferring files securely in penetration testing scenarios'
  },
  {
    file: 'CJCA/InfoSec.md',
    slug: 'htb-infosec-fundamentals',
    title: 'InfoSec Fundamentals',
    summary: 'Core cybersecurity concepts and information security principles'
  },
  {
    file: 'SSA/Server Side Attacks 2818a66c5dff8038a6a2ee8110618238.md',
    slug: 'htb-server-side-attacks',
    title: 'Server-Side Attack Techniques',
    summary: 'Exploration of server-side vulnerabilities and attack methodologies'
  },
  {
    file: 'Bash Scipting/BASH SCRIPTING 2667b372b22180d39d60fa57f74984f9.md',
    slug: 'htb-bash-scripting',
    title: 'Bash Scripting Mastery',
    summary: 'Advanced bash scripting techniques for security automation and penetration testing'
  }
];

// Function to convert markdown to MDX with frontmatter
function convertToMDX(markdownContent, metadata) {
  const today = new Date().toISOString().split('T')[0];
  const frontmatter = `---
title: "${metadata.title}"
publishedAt: "${today}"
summary: "${metadata.summary}"
images:
  - "/images/projects/project-01/cover-01.jpg"
---

`;

  return frontmatter + markdownContent;
}

// Process each note file
notes.forEach(note => {
  const inputPath = path.join(notesDir, note.file);
  const outputPath = path.join(outputDir, `${note.slug}.mdx`);

  try {
    if (fs.existsSync(inputPath)) {
      const content = fs.readFileSync(inputPath, 'utf-8');
      const mdxContent = convertToMDX(content, note);
      fs.writeFileSync(outputPath, mdxContent, 'utf-8');
      console.log(`✓ Created: ${note.slug}.mdx`);
    } else {
      console.log(`✗ Not found: ${note.file}`);
    }
  } catch (error) {
    console.error(`✗ Error processing ${note.file}:`, error.message);
  }
});

console.log('\n✓ Conversion complete!');
