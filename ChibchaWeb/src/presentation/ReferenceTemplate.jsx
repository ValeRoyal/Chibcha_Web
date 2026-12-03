import { useId, useMemo } from 'react';

function splitSelectors(value) {
  const selectors = [];
  let start = 0;
  let depth = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '(' || value[index] === '[') depth += 1;
    else if (value[index] === ')' || value[index] === ']') depth -= 1;
    else if (value[index] === ',' && depth === 0) {
      selectors.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  selectors.push(value.slice(start).trim());
  return selectors.filter(Boolean);
}

function scopeSelector(selector, scope) {
  const rootToken = /(^|[\s>+~])(?:html|body|:root)(?=$|[\s>+~.#:[\]])/g;
  if (!rootToken.test(selector)) return `${scope} ${selector}`;
  rootToken.lastIndex = 0;
  return selector.replace(rootToken, (_match, prefix) => `${prefix}${scope}`)
    .replace(new RegExp(`${scope.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+${scope.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), scope);
}

function scopedStyleText(style, scope) {
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(style.textContent || '');
    const scopeRules = (rules, insideKeyframes = false) => {
      for (const rule of rules) {
        if (rule.type === 1 && !insideKeyframes) {
          rule.selectorText = splitSelectors(rule.selectorText).map((selector) => scopeSelector(selector, scope)).join(', ');
        } else if (rule.cssRules) {
          const isKeyframes = insideKeyframes || /keyframes/i.test(rule.cssText.slice(0, 80));
          scopeRules(rule.cssRules, isKeyframes);
        }
      }
    };
    scopeRules(sheet.cssRules);
    return [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
  } catch {
    return style.textContent || '';
  }
}

function makeMarkup(source, scope) {
  const document = new DOMParser().parseFromString(source, 'text/html');
  document.querySelectorAll('script, iframe, object, embed').forEach((node) => node.remove());
  document.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      if (/^on/i.test(attribute.name)) node.removeAttribute(attribute.name);
    });
  });
  const links = [...document.head.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.outerHTML).join('');
  const styles = [...document.head.querySelectorAll('style')].map((style) => `<style>${scopedStyleText(style, scope)}</style>`).join('');
  return `${links}${styles}${document.body.innerHTML}`;
}

export function ReferenceTemplate({ source, className = '', onClick, onSubmit, onChange, rootRef }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scope = `[data-template-scope="${id}"]`;
  const markup = useMemo(() => makeMarkup(source, scope), [source, scope]);
  return <div ref={rootRef} data-template-scope={id} className={`reference-template ${className}`}
    onClick={onClick} onSubmit={onSubmit} onChange={onChange}
    dangerouslySetInnerHTML={{ __html: markup }} />;
}
