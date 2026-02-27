const fs = require('fs');
const path = require('path');

// Configuration for Hercules conversion
const config = {
  input: path.join(__dirname, 'Hercules_Writeup/Hercules Writeup.md'),
  output: path.join(__dirname, 'src/app/blog/posts/hercules.mdx'),
  imageDir: path.join(__dirname, 'public/images/projects/hercules'),
  imagesSource: path.join(__dirname, 'Hercules_Writeup')
};

// Frontmatter for the MDX file
const frontmatter = `---
title: "Hercules Writeup"
summary: "HTB Hercules walkthrough covering advanced web exploitation, ADCS abuse, DACL, Kerberos RBCD, and shadow credentials."
publishedAt: "2026-02-27"
tag: "HackTheBox"
image: "/images/projects/hercules/Pasted%20image%2020260227000007.png"
subtitle: "Complex AD box with web, LDAP, and Kerberos attacks"
---
`;

async function convertMarkdownToMdx() {
  try {
    console.log('📝 Starting Hercules MD to MDX conversion...\n');

    // 1. Read the original markdown file
    console.log('📖 Reading Hercules Writeup.md...');
    let content = fs.readFileSync(config.input, 'utf-8');

    // 2. Fix Obsidian image syntax: ![[image.png]] -> ![alt](/images/projects/hercules/image.png)
    console.log('🖼️  Converting image references...');
    content = content.replace(/!\[\[(.*?)\]\]/g, (match, imageName) => {
      const encodedName = imageName.replace(/\s/g, '%20');
      return `![${imageName}](/images/projects/hercules/${encodedName})`;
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

    // 7. Copy image files to public/images/projects/hercules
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
    console.log(`  • ${imageFiles.length} image file(s) copied to public/images/projects/hercules`);
    console.log(`\n✨ Conversion complete!`);

  } catch (error) {
    console.error('❌ Error during conversion:', error);
    process.exit(1);
  }
}

// Run the conversion
convertMarkdownToMdx();
