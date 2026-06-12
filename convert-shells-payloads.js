const fs = require('fs');
const path = require('path');

// Read the markdown file
const mdFilePath = path.join(__dirname, 'HTB_Academy_Notes/Shells & Payloads/Shells & Payloads.md');
const mdContent = fs.readFileSync(mdFilePath, 'utf-8');

// Remove the image reference at the beginning if it exists
const cleanContent = mdContent.replace(/^!?\[\[.*?\]\]\n\n/, '');

// Create the MDX frontmatter
const frontmatter = `---
title: "Shells & Payloads"
publishedAt: "2026-06-10"
summary: "Master shell types, reverse shells, bind shells, payload crafting with MSFvenom, and web shells for penetration testing"
images:
  - "/images/projects/htb-shells-payloads/logo.png"
tag: ["HTB Academy", "Shells", "Payloads", "Penetration Testing"]
team:
  - name: "m0rgxn"
    role: "Author"
    avatar: "/images/dexterlove.jpg"
---

`;

// Replace the Obsidian image syntax with markdown syntax
let transformedContent = cleanContent
  // Convert ![[filename|size]] to ![alt](path)
  .replace(/!\[\[(.*?)\|(.*?)\]\]/g, '![$1](/images/projects/htb-shells-payloads/$1)')
  // Convert ![[filename]] to ![alt](path)
  .replace(/!\[\[(.*?)\]\]/g, '![$1](/images/projects/htb-shells-payloads/$1)')
  // Convert [[link]] to [link](link)
  .replace(/\[\[(.*?)\]\]/g, '[$1]($1)')
  // Convert > [!failure] to blockquote format
  .replace(/> \[!failure\]/g, '> **Warning:**')
  .replace(/> \[!info\]/g, '> **Info:**');

// Combine frontmatter and content
const mdxContent = frontmatter + transformedContent;

// Write to the MDX file
const mdxFilePath = path.join(__dirname, 'src/app/work/projects/htb-shells-payloads.mdx');
fs.writeFileSync(mdxFilePath, mdxContent, 'utf-8');

console.log(`✓ Successfully converted Shells & Payloads.md to ${mdxFilePath}`);
