import { useState } from 'react';

function Node({ node }) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children?.length > 0;

  if (!hasChildren) return <li className="tree-leaf">{node.title}</li>;

  return (
    <li>
      <button
        type="button"
        className="tree-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={`caret ${open ? 'open' : ''}`} aria-hidden="true" />
        {node.title}
      </button>
      {open && (
        <ul>
          {node.children.map((child) => (
            <Node key={child.title} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function SyllabusTree({ nodes }) {
  if (!nodes?.length) return <p className="empty">No syllabus has been added for this exam yet.</p>;
  return (
    <ul className="tree">
      {nodes.map((node) => <Node key={node.title} node={node} />)}
    </ul>
  );
}
