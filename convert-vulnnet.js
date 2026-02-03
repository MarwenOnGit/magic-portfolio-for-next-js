const fs = require('fs');
const path = require('path');

// Configuration for VulnNet conversion
const config = {
  input: path.join(__dirname, 'VulnNet/VulnNet Writeup.md'),
  output: path.join(__dirname, 'src/app/blog/posts/vulnnet.mdx'),
  imageDir: path.join(__dirname, 'public/images/projects/vulnnet'),
  imagesSource: path.join(__dirname, 'VulnNet')
};

// Frontmatter for the MDX file
const frontmatter = `---
title: "VulnNet Writeup"
summary: "TryHackMe VulnNet Active Directory room walkthrough with enumeration and privilege escalation."
publishedAt: "2026-01-29"
tag: "TryHackMe"
image: "/images/projects/vulnnet/Pasted%20image%2020260203110344.png"
subtitle: "First TryHackMe Active Directory room"
---
`;

async function convertMarkdownToMdx() {
  try {
    console.log('📝 Starting VulnNet MD to MDX conversion...\n');

    // 1. Read the original markdown file
    console.log('📖 Reading VulnNet Writeup.md...');
    let content = fs.readFileSync(config.input, 'utf-8');

    // 2. Fix Obsidian image syntax: ![[image.png]] -> ![alt](/images/projects/vulnnet/image.png)
    console.log('🖼️  Converting image references...');
    content = content.replace(/!\[\[(.*?)\]\]/g, (match, imageName) => {
      const encodedName = imageName.replace(/\s/g, '%20');
      return `![${imageName}](/images/projects/vulnnet/${encodedName})`;
    });

    // 3. Remove leading/trailing whitespace
    content = content.trim();

    // 4. Combine frontmatter with content
    const mdxContent = frontmatter + content;

    // 5. Create output directory if it doesn't exist
    const outputDir = path.dirname(config.output);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log('✅ Created blog posts directory');
    }

    // 6. Create images directory if it doesn't exist
    if (!fs.existsSync(config.imageDir)) {
      fs.mkdirSync(config.imageDir, { recursive: true });
      console.log('✅ Created images directory');
    }

    // 7. Copy image files to public/images/projects/vulnnet
    console.log('📦 Copying image files...');
    const imageFiles = fs.readdirSync(config.imagesSource).filter(file => 
      /\.(png|jpg|jpeg|gif|webp)$/i.test(file)
    );

    imageFiles.forEach(file => {
      const src = path.join(config.imagesSource, file);
      const dest = path.join(config.imageDir, file);
      fs.copyFileSync(src, dest);
      console.log(`  ✓ Copied ${file}`);
    });

    // 8. Write the MDX file
    fs.writeFileSync(config.output, mdxContent, 'utf-8');
    console.log(`\n✅ Successfully created: ${config.output}`);

    // 9. Summary
    console.log('\n📊 Conversion Summary:');
    console.log(`  • Frontmatter added with metadata`);
    console.log(`  • Image references converted from Obsidian to standard Markdown`);
    console.log(`  • ${imageFiles.length} image file(s) copied to public/images/projects/vulnnet`);
    console.log(`\n✨ Conversion complete!`);

  } catch (error) {
    console.error('❌ Error during conversion:', error);
    process.exit(1);
  }
}

// Run the conversion
convertMarkdownToMdx();
