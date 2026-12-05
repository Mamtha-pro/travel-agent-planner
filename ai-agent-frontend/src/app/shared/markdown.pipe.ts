import { Pipe, PipeTransform } from '@angular/core';
import { renderMarkdown } from './markdown';

/** Output is HTML-escaped by renderMarkdown and additionally sanitised by Angular's [innerHTML]. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return renderMarkdown(value ?? '');
  }
}
