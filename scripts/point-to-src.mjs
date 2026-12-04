import fs from 'fs';
import path from 'path';

const pkgs = fs.readdirSync('packages');
for (const p of pkgs) {
  const pkgJsonPath = path.join('packages', p, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    pkg.main = './src/index.ts';
    pkg.module = './src/index.ts';
    pkg.types = './src/index.ts';
    pkg.exports = {
      '.': './src/index.ts',
      './package.json': './package.json'
    };
    fs.writeFileSync(pkgJsonPath, JSON.stringify(pkg, null, 2));
  }
}
console.log('All packages pointed to src/index.ts');
