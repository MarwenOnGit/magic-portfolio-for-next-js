const fs = require('fs');
const path = require('path');

// Configuration for Overwatch conversion
const config = {
  input: path.join(__dirname, 'Overwatch/Overwatch.md'),
  output: path.join(__dirname, 'src/app/blog/posts/overwatch.mdx'),
  imageDir: path.join(__dirname, 'public/images/projects/overwatch'),
  imagesSource: path.join(__dirname, 'Overwatch')
};

// Frontmatter for the MDX file
const frontmatter = `---
title: "Overwatch Writeup"
summary: "HTB Overwatch walkthrough covering ADIDNS spoofing, MSSQL linked servers, and WCF command injection."
publishedAt: "2026-01-27"
tag: "HackTheBox"
image: "/images/projects/overwatch/image.png"
subtitle: "Unusual attack vector with ADIDNS spoofing"
---
`;

async function convertMarkdownToMdx() {
  try {
    console.log('📝 Starting Overwatch MD to MDX conversion...\n');

    // 1. Read the original markdown file
    console.log('📖 Reading Overwatch.md...');
    let content = fs.readFileSync(config.input, 'utf-8');

    // 2. Fix Obsidian image syntax: ![[image.png]] -> ![alt](/images/projects/overwatch/image.png)
    console.log('🖼️  Converting image references...');
    content = content.replace(/!\[\[(.*?)\]\]/g, (match, imageName) => {
      const encodedName = imageName.replace(/\s/g, '%20');
      return `![${imageName}](/images/projects/overwatch/${encodedName})`;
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

    // 7. Copy image files to public/images/projects/overwatch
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
    console.log(`  • ${imageFiles.length} image file(s) copied to public/images/projects/overwatch`);
    console.log(`\n✨ Next steps:`);
    console.log(`  1. Update src/resources/content.tsx to add Overwatch to your blog list`);
    console.log(`  2. Check the MDX file for any formatting issues`);
    console.log(`  3. Run your dev server to verify the output`);

  } catch (error) {
    console.error('❌ Error during conversion:', error);
    process.exit(1);
  }
}

// Run the conversion
convertMarkdownToMdx();
