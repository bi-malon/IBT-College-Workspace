import { Injectable } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import { readFileSync } from 'fs';
import { join } from 'path';
import { formatEtb } from './format-etb';

@Injectable()
export class TemplateService {
  private readonly dir = join(__dirname, 'templates');
  // HTML keeps Handlebars escaping ON (an apostrophe in a restaurant name must not break markup).
  private readonly html = Handlebars.create();
  // Plain text must NOT be HTML-escaped.
  private readonly text = Handlebars.create();

  constructor() {
    for (const env of [this.html, this.text]) env.registerHelper('formatEtb', (s: number) => formatEtb(s));
    this.html.registerPartial('header', this.read('partials/header.hbs'));
    this.html.registerPartial('footer', this.read('partials/footer.hbs'));
  }

  render(name: string, ctx: Record<string, unknown>): { html: string; text: string } {
    return {
      html: this.html.compile(this.read(`${name}.html.hbs`))(ctx),
      text: this.text.compile(this.read(`${name}.txt.hbs`), { noEscape: true })(ctx),
    };
  }

  private read(file: string) { return readFileSync(join(this.dir, file), 'utf8'); }
}
