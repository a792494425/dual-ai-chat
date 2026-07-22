import { marked } from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
import { logError } from './logger';

export const renderMarkdown = (text: string): string => {
  if (!text) return '';

  const mathSegments: { id: string; html: string }[] = [];

  const storeMath = (tex: string, displayMode: boolean): string => {
    const id = `MATH_SEGMENT_${mathSegments.length}_${Math.random().toString(36).slice(2, 11)}`;
    let html = '';
    try {
      html = katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        output: 'html',
      });
    } catch (e) {
      logError("KaTeX render error:", e);
      html = `<span style="color: red;">${DOMPurify.sanitize(tex)}</span>`;
    }
    mathSegments.push({ id, html });
    return id;
  };

  let processedText = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => storeMath(tex, true));
  processedText = processedText.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => storeMath(tex, true));
  processedText = processedText.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => storeMath(tex, false));
  processedText = processedText.replace(/\$([^$\n]+?)\$/g, (match, tex) => {
    if (tex.trim().length === 0) return match;
    return storeMath(tex, false);
  });

  try {
    const rawHtml = marked.parse(processedText) as string;
    let cleanHtml = DOMPurify.sanitize(rawHtml);

    mathSegments.forEach(({ id, html }) => {
      cleanHtml = cleanHtml.replace(id, html);
    });

    return cleanHtml;
  } catch (e) {
    logError("Markdown parsing error:", e);
    return `<p><em>Markdown parsing error (内容解析出错)</em></p><pre>${DOMPurify.sanitize(text)}</pre>`;
  }
};
