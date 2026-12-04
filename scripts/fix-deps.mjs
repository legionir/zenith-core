import fs from 'fs';
import path from 'path';

const pkgs = fs.readdirSync('packages');
for (const p of pkgs) {
  const pkgJsonPath = path.join('packages', p, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    const raw = fs.readFileSync(pkgJsonPath, 'utf8');
    const pkg = JSON.parse(raw);
    let changed = false;
    if (pkg.dependencies) {
      for (const dep of Object.keys(pkg.dependencies)) {
        if (dep.startsWith('@zenith/')) {
          pkg.dependencies[dep] = '*';
          changed = true;
        }
      }
    }
    if (pkg.devDependencies) {
      for (const dep of Object.keys(pkg.devDependencies)) {
        if (dep.startsWith('@zenith/')) {
          pkg.devDependencies[dep] = '*';
          changed = true;
        }
      }
    }
    if (changed) {
      fs.writeFileSync(pkgJsonPath, JSON.stringify(pkg, null, 2));
      console.log(`Updated deps in ${pkg.name}`);
    }
  }
}
console.log('Done fixing internal dependencies.');
