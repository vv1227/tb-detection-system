#!/usr/bin/env python3
"""
Fix Lung icon imports and usage in JSX files.
Replace Lung with Activity (available in all lucide-react versions)
"""

import os
import re

# Base directory
BASE_DIR = r"c:\Users\Vishnu Varthan SM\Desktop\Zippeddd\frontend\src"

# Files to fix
files_to_fix = [
    os.path.join(BASE_DIR, "components", "Navbar.jsx"),
    os.path.join(BASE_DIR, "pages", "Login.jsx"),
    os.path.join(BASE_DIR, "layout", "DashboardLayout.jsx"),
]

def fix_file(filepath):
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return False
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace Lung in imports with Activity
    content = re.sub(r'\bLung\b', 'Activity', content)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Fixed: {filepath}")
    return True

# Run the fix
for f in files_to_fix:
    fix_file(f)

print("\nDone! Please restart the frontend server.")
