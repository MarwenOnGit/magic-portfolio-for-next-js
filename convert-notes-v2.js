const fs = require('fs');
const path = require('path');

const notesConfig = [
  {
    input: 'HTB_Academy_Notes/FUFF Cheat Sheet 2728a66c5dff80f19a79e4d797cc60ad.md',
    output: 'src/app/work/projects/htb-fuff-fuzzing.mdx',
    title: 'FUFF Fuzzing Techniques',
    summary: 'Web fuzzing cheat sheet covering directory, page, subdomain, and parameter fuzzing with FUFF',
    coverImage: '/images/projects/htb-fuff-fuzzing/cover.jpg',
    imagesFolder: 'htb-fuff-fuzzing'
  },
  {
    input: 'HTB_Academy_Notes/File Inclusion.md',
    output: 'src/app/work/projects/htb-file-inclusion.mdx',
    title: 'File Inclusion Vulnerabilities',
    summary: 'Comprehensive guide to understanding and exploiting local and remote file inclusion vulnerabilities',
    coverImage: '/images/projects/htb-file-inclusion/cover.jpg',
    imagesFolder: 'htb-file-inclusion'
  },
  {
    input: 'HTB_Academy_Notes/File Transfer',
    output: 'src/app/work/projects/htb-file-transfers.mdx',
    title: 'Secure File Transfer Methods',
    summary: 'Various methods for transferring files securely in penetration testing scenarios',
    coverImage: '/images/projects/htb-file-transfers/cover.jpg',
    imagesFolder: 'htb-file-transfers'
  },
  {
    input: 'HTB_Academy_Notes/Linux Internals.md',
    output: 'src/app/work/projects/htb-linux-internals.mdx',
    title: 'Linux Internals & Process Management',
    summary: 'Deep dive into Linux kernel internals, services, and process management techniques',
    coverImage: '/images/projects/htb-linux-internals/cover.jpg',
    imagesFolder: 'htb-linux-internals'
  },
  {
    input: 'HTB_Academy_Notes/CJCA',
    output: 'src/app/work/projects/htb-infosec-fundamentals.mdx',
    title: 'InfoSec Fundamentals',
    summary: 'Core cybersecurity concepts and information security principles',
    coverImage: '/images/projects/htb-infosec-fundamentals/cover.jpg',
    imagesFolder: 'htb-infosec-fundamentals'
  },
  {
    input: 'HTB_Academy_Notes/Server Side Attacks',
    output: 'src/app/work/projects/htb-server-side-attacks.mdx',
    title: 'Server-Side Attack Techniques',
    summary: 'Exploration of server-side vulnerabilities and attack methodologies',
    coverImage: '/images/projects/htb-server-side-attacks/cover.jpg',
    imagesFolder: 'htb-server-side-attacks'
  },
  {
    input: 'HTB_Academy_Notes/Bash Scipting',
    output: 'src/app/work/projects/htb-bash-scripting.mdx',
    title: 'Bash Scripting Mastery',
    summary: 'Advanced bash scripting techniques for security automation and penetration testing',
    coverImage: '/images/projects/htb-bash-scripting/cover.jpg',
    imagesFolder: 'htb-bash-scripting'
  }
];

function readMarkdownFile(inputPath) {
  const fullPath = path.join(process.cwd(), inputPath);
  
  // Check if it's a file or directory
  if (fs.statSync(fullPath).isDirectory()) {
    // Look for .md files in the directory
    const files = fs.readdirSync(fullPath);
    const mdFile = files.find(f => f.endsWith('.md'));
    if (mdFile) {
      return fs.readFileSync(path.join(fullPath, mdFile), 'utf-8');
    }
    throw new Error(`No markdown file found in ${inputPath}`);
  } else {
    return fs.readFileSync(fullPath, 'utf-8');
  }
}

function processContent(content, imagesFolder) {
  // Replace local image references with correct public paths
  // Pattern: ![alt](image.png) or ![alt](path/image.png)
  content = content.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, imagePath) => {
    // Skip external URLs
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return match;
    }
    
    // Extract just the filename
    const filename = path.basename(imagePath);
    
    // Return with correct public path
    return `![${alt}](/images/projects/${imagesFolder}/${filename})`;
  });
  
  return content;
}

notesConfig.forEach(config => {
  try {
    console.log(`Processing: ${config.input}`);
    
    const content = readMarkdownFile(config.input);
    const processedContent = processContent(content, config.imagesFolder);
    
    const frontmatter = `---
title: "${config.title}"
publishedAt: "2026-01-26"
summary: "${config.summary}"
images:
  - "${config.coverImage}"
team:
  - name: "m0rgxn"
    linkedIn: "https://www.linkedin.com/in/dexter-morgan"
---

`;
    
    const mdxContent = frontmatter + processedContent;
    
    // Ensure output directory exists
    const outputDir = path.dirname(path.join(process.cwd(), config.output));
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    fs.writeFileSync(path.join(process.cwd(), config.output), mdxContent, 'utf-8');
    console.log(`✓ Created: ${config.output}`);
    
  } catch (error) {
    console.error(`✗ Error processing ${config.input}:`, error.message);
  }
});

console.log('\n✓ Conversion complete!');
