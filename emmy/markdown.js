/* Small, dependency-free Markdown renderer for Emmy's editable About and Blog pages. */
(() => {
  'use strict';
  const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
  const inline = value => {
    let text = escapeHTML(value);
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\.{0,2}\/[^)\s]+)\)/g,
      '<a href="$2">$1</a>');
    return text;
  };
  function render(markdown) {
    const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let paragraph = [], list = null, quote = [];
    const flushParagraph = () => { if (paragraph.length) { out.push('<p>'+paragraph.map(inline).join('<br>')+'</p>'); paragraph=[]; } };
    const flushList = () => { if (list) { out.push(`<${list}>${listItems.map(x=>'<li>'+inline(x)+'</li>').join('')}</${list}>`); list=null; listItems=[]; } };
    const flushQuote = () => { if (quote.length) { out.push('<blockquote>'+quote.map(x=>'<p>'+inline(x)+'</p>').join('')+'</blockquote>'); quote=[]; } };
    let listItems = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) { flushParagraph(); flushList(); flushQuote(); continue; }
      const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
      if (heading) { flushParagraph(); flushList(); flushQuote(); const level=heading[1].length; out.push(`<h${level}>${inline(heading[2])}</h${level}>`); continue; }
      if (/^---+$/.test(trimmed)) { flushParagraph(); flushList(); flushQuote(); out.push('<hr>'); continue; }
      if (/^>\s?/.test(trimmed)) { flushParagraph(); flushList(); quote.push(trimmed.replace(/^>\s?/,'')); continue; }
      const bullet = /^(?:[-*]|\d+\.)\s+(.+)$/.exec(trimmed);
      if (bullet) { flushParagraph(); flushQuote(); const type=/^\d+\./.test(trimmed)?'ol':'ul'; if(list && list!==type)flushList(); if(!list)list=type; listItems.push(bullet[1]); continue; }
      flushList(); flushQuote(); paragraph.push(trimmed);
    }
    flushParagraph(); flushList(); flushQuote();
    return out.join('\n');
  }
  window.EmmyMarkdown = { render };
})();