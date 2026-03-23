import os
import re

# Files to fix
files_to_fix = [
    'frontend/src/components/Navbar.jsx',
    'frontend/src/pages/Login.jsx',
    'frontend/src/layout/DashboardLayout.jsx'
]

for file_path in files_to_fix:
    full_path = os.path.join('c:/Users/Vishnu Varthan SM/Desktop/Zippeddd', file_path)
    if os.path.exists(full_path):
        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Remove Lung from imports
        content = re.sub(r",\s*Lung", "", content)
        content = re.sub(r"Lung,\s*", "", content)
        content = re.sub(r"Lung", "", content)
        
        # Remove Lung component usage
        content = re.sub(r"<Lung[^>]*>[^<]*</Lung>", "", content)
        
        with open(full_path, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print(f"Fixed: {file_path}")
    else:
        print(f"File not found: {file_path}")

print("Done!")
