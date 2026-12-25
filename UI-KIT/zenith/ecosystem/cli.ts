export interface ZenScaffoldArtifact {
  readonly path: string;
  readonly content: string;
}

export interface ZenScaffoldOutput {
  readonly tagName: string;
  readonly className: string;
  readonly files: readonly ZenScaffoldArtifact[];
}

function toPascalCase(kebab: string): string {
  return kebab
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('');
}

function normalizeTag(raw: string): string {
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean.startsWith('zen-') ? clean : `zen-${clean}`;
}

export class ZenCLI {
  static scaffoldComponent(rawName: string, category = 'custom'): ZenScaffoldOutput {
    const tagName = normalizeTag(rawName);
    const className = toPascalCase(tagName);
    const docClass = `${className}Doc`;

    const componentCode = [
      `import { ZenBaseElement } from './base-element';`,
      ``,
      `export class ${className} extends ZenBaseElement {`,
      `  connectedCallback(): void {`,
      `    if (typeof document === 'undefined') return;`,
      `    const box = document.createElement('div');`,
      `    box.textContent = '${tagName}';`,
      `    this.replaceChildren(box);`,
      `  }`,
      `}`,
    ].join('\n');

    const docCode = [
      `import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';`,
      ``,
      `@Component({`,
      `  selector: 'app-${tagName}-doc',`,
      `  standalone: true,`,
      `  schemas: [CUSTOM_ELEMENTS_SCHEMA],`,
      `  changeDetection: ChangeDetectionStrategy.OnPush,`,
      `  template: '<${tagName}></${tagName}>',`,
      `})`,
      `export class ${docClass} {}`,
    ].join('\n');

    const routeSnippet = `{ path: '${category}/${tagName}', loadComponent: () => import('./components/${category}/${tagName}').then(m => m.${docClass}) },`;

    return {
      tagName,
      className,
      files: [
        { path: `zenith/components/${tagName}.ts`, content: componentCode },
        { path: `src/app/components/${category}/${tagName}.ts`, content: docCode },
        { path: `src/app/app.routes.ts#snippet`, content: routeSnippet },
      ],
    };
  }

  static scaffoldPage(rawName: string, layout = 'default'): ZenScaffoldArtifact {
    const name = rawName.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const className = `${toPascalCase(name)}Page`;
    return {
      path: `src/app/pages/${name}.page.ts`,
      content: [
        `import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';`,
        ``,
        `@Component({`,
        `  selector: 'app-${name}-page',`,
        `  standalone: true,`,
        `  schemas: [CUSTOM_ELEMENTS_SCHEMA],`,
        `  changeDetection: ChangeDetectionStrategy.OnPush,`,
        `  template: '<zen-page layout="${layout}" title="${className}"></zen-page>',`,
        `})`,
        `export class ${className} {}`,
      ].join('\n'),
    };
  }

  static runCommand(argv: readonly string[]): ZenScaffoldOutput | ZenScaffoldArtifact {
    const [cmd, target, flag] = argv;
    if (cmd === 'generate:page' || cmd === 'g:page') {
      return this.scaffoldPage(target || 'dashboard', flag || 'default');
    }
    return this.scaffoldComponent(target || 'sample', flag || 'custom');
  }
}
