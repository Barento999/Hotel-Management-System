import { isValidElement, Fragment } from 'react';

function sanitize(node) {
  if (node === null || node === undefined) return '';
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') return node;
  if (isValidElement(node)) {
    if (node.props && node.props.children) {
      const sanitized = sanitize(node.props.children);
      if (sanitized !== node.props.children) {
        return { ...node, props: { ...node.props, children: sanitized } };
      }
    }
    return node;
  }
  if (Array.isArray(node)) {
    return node.map(sanitize);
  }
  if (typeof node === 'object') {
    return node?.name || node?.full_name || node?.label || JSON.stringify(node);
  }
  return String(node);
}

export default function SafeCell({ children, fallback = '-' }) {
  return sanitize(children) || fallback;
}
