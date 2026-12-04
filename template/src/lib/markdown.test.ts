import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  parseInlineMarkdown,
  parseMarkdownBlocks,
} from './markdown';

describe('markdown parser', () => {
  it('parses headings, tables, blockquotes, lists, and fenced code blocks', () => {
    const md = [
      '### 发布计划',
      '正文包含 **加粗** 与 `code` [1]。',
      '',
      '| 阶段 | 比例 |',
      '| --- | --- |',
      '| Canary | 5% |',
      '',
      '> 注意缓存命中率 [2]',
      '',
      '- 第一项',
      '- 第二项',
      '',
      '```bash',
      'npm run build',
      '```',
    ].join('\n');

    const blocks = parseMarkdownBlocks(md);
    expect(blocks.map((b) => b.type)).toEqual([
      'heading',
      'paragraph',
      'table',
      'blockquote',
      'list',
      'code',
    ]);
    const codeBlock = blocks.find((b) => b.type === 'code');
    expect(codeBlock?.type === 'code' && codeBlock.lang).toBe('bash');
  });

  it('parses inline bold, code, and citation indices', () => {
    const tokens = parseInlineMarkdown('执行 **灰度** `npm test` [2]');
    expect(tokens).toEqual([
      { type: 'text', value: '执行 ' },
      { type: 'bold', value: '灰度' },
      { type: 'text', value: ' ' },
      { type: 'code', value: 'npm test' },
      { type: 'text', value: ' ' },
      { type: 'citation', index: 2 },
    ]);
  });

  it('formats byte sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 MB');
  });
});
