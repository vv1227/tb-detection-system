import json
import os

# Read the package.json
package_json_path = r'c:\Users\Vishnu Varthan SM\Desktop\Zippeddd\frontend\package.json'

with open(package_json_path, 'r') as f:
    package_data = json.load(f)

# Update lucide-react to a newer version that has Lung icon
package_data['dependencies']['lucide-react'] = '^0.468.0'

# Write back
with open(package_json_path, 'w') as f:
    json.dump(package_data, f, indent=2)

print("Updated lucide-react version to 0.468.0")
