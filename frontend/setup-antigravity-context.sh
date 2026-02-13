#!/bin/bash

echo "Setting up Antigravity context for Vuexy project..."

# Create directories
mkdir -p .agent/context
mkdir -p .antigravity

# Create skill manifest
cat > .agent/skills/vuexy-theme/skill.json << 'EOF'
{
  "name": "vuexy-theme",
  "version": "1.0.0",
  "description": "Vuexy design system knowledge",
  "keywords": ["vuexy", "design", "mui", "component", "theme"],
  "triggers": ["component", "page", "form", "style", "theme", "vuexy"]
}
EOF

# Create instructions file
echo "# Vuexy Theme Design System" > .agent/skills/vuexy-theme/instructions.md
echo "Copy your complete knowledge base here" >> .agent/skills/vuexy-theme/instructions.md

# Create workspace rules
cat > .antigravity/rules.md << 'EOF'
# Project: Vuexy Next.js Admin Template

## Context
This is a Vuexy-based admin dashboard using Next.js, MUI, and Tailwind.

## Critical Rules
1. Never modify @core, @layout, or @menu folders
2. Use MUI components exclusively
3. Apply theme variables, not hardcoded values
4. Implement responsive design for all components
5. Follow TypeScript best practices

## File Structure
- src/components/ - Custom reusable components
- src/views/ - Page-specific views
- src/@core/ - DO NOT MODIFY
- src/@layout/ - DO NOT MODIFY
- src/@menu/ - DO NOT MODIFY

## Design System Reference
Typography: https://demos.pixinvent.com/vuexy-nextjs-admin-template/documentation/docs/user-interface/typography
Colors: https://demos.pixinvent.com/vuexy-nextjs-admin-template/documentation/docs/user-interface/colors
Components: https://demos.pixinvent.com/vuexy-nextjs-admin-template/documentation/docs/user-interface/components
EOF

echo "✅ Setup complete! Open this project in Antigravity."
