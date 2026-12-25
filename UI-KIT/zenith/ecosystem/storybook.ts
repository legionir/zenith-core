export interface ZenStoryMetaInput {
  readonly tagName: string;
  readonly title: string;
  readonly args?: Record<string, unknown>;
}

export interface ZenStoryArgType {
  readonly control: 'text' | 'boolean' | 'number' | 'object';
}

export class ZenStorybookPlugin {
  static inferArgTypes(args: Record<string, unknown>): Record<string, ZenStoryArgType> {
    const argTypes: Record<string, ZenStoryArgType> = {};
    for (const [key, val] of Object.entries(args)) {
      if (typeof val === 'boolean') argTypes[key] = { control: 'boolean' };
      else if (typeof val === 'number') argTypes[key] = { control: 'number' };
      else if (typeof val === 'object' && val !== null) argTypes[key] = { control: 'object' };
      else argTypes[key] = { control: 'text' };
    }
    return argTypes;
  }

  static generateStory(meta: ZenStoryMetaInput): string {
    const args = meta.args ?? {};
    const argTypes = this.inferArgTypes(args);
    const attrLines = Object.entries(args)
      .filter(([, v]) => typeof v !== 'object')
      .map(([k, v]) => `${k}="${String(v)}"`)
      .join(' ');

    return [
      `export default {`,
      `  title: '${meta.title}',`,
      `  argTypes: ${JSON.stringify(argTypes, null, 2)},`,
      `};`,
      ``,
      `export const Default = {`,
      `  args: ${JSON.stringify(args, null, 2)},`,
      `  render: () => '<${meta.tagName}${attrLines ? ' ' + attrLines : ''}></${meta.tagName}>',`,
      `};`,
    ].join('\n');
  }

  static createDecorator(theme: 'light' | 'dark' = 'light', rtl = true): (storyHtml: string) => string {
    return (storyHtml: string) =>
      `<div dir="${rtl ? 'rtl' : 'ltr'}" data-theme="${theme}">${storyHtml}</div>`;
  }
}
